/** Voice utilities — STT fallback, TTS, German text extraction */

/** Extract German sentences from mixed Arabic/German AI response for TTS */
export function extractGermanForTTS(text: string): string {
  const germanParts: string[] = [];
  // Quoted German: "Hallo" or «Hallo»
  const quoted = text.match(/["«]([^"»]+)["»]/g);
  if (quoted) {
    quoted.forEach(q => {
      const inner = q.replace(/^["«]|["»]$/g, "").trim();
      if (/[a-zA-ZäöüßÄÖÜ]/.test(inner)) germanParts.push(inner);
    });
  }
  // Lines that are mostly German
  text.split("\n").forEach(line => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const latin = (trimmed.match(/[a-zA-ZäöüßÄÖÜ]/g) || []).length;
    const arabic = (trimmed.match(/[\u0600-\u06FF]/g) || []).length;
    if (latin > 3 && latin > arabic) germanParts.push(trimmed);
  });
  if (germanParts.length > 0) return germanParts.join(". ").slice(0, 500);
  // Fallback: first 200 chars
  return text.slice(0, 200);
}

/** Web Speech API STT (browser-native, works without OpenAI key) */
export function transcribeWithWebSpeech(lang = "de-DE"): Promise<string> {
  return new Promise((resolve, reject) => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      reject(new Error("المتصفح لا يدعم التعرف على الصوت"));
      return;
    }
    const rec = new SR();
    rec.lang = lang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e: any) => {
      const text = e.results[0]?.[0]?.transcript ?? "";
      resolve(text);
    };
    rec.onerror = (e: any) => reject(new Error(e.error || "فشل التعرف على الصوت"));
    rec.onend = () => {};
    rec.start();
    // Auto-stop after 15s
    setTimeout(() => { try { rec.stop(); } catch {} }, 15000);
  });
}

/** Speak text using browser TTS */
export function speakNative(text: string, lang = "de-DE", rate = 0.9): Promise<void> {
  return new Promise((resolve) => {
    if (!("speechSynthesis" in window)) { resolve(); return; }
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = lang;
    utt.rate = rate;
    utt.onend = () => resolve();
    utt.onerror = () => resolve();
    window.speechSynthesis.speak(utt);
  });
}

/** Play MP3 blob from ElevenLabs */
export function playAudioBlob(blob: Blob): Promise<void> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audio.onended = () => { URL.revokeObjectURL(url); resolve(); };
    audio.onerror = () => { URL.revokeObjectURL(url); resolve(); };
    audio.play().catch(() => resolve());
  });
}

export function stopSpeaking() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}
