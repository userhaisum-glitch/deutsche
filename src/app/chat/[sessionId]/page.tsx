"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import { useAuthStore } from "@/lib/stores/auth";
import { api } from "@/lib/api";
import AppLayout from "@/components/layout/AppLayout";
import { Spinner } from "@/components/ui";
import { Send, Mic, MicOff, X, Volume2, Radio } from "lucide-react";
import toast from "react-hot-toast";
import {
  extractGermanForTTS, transcribeWithWebSpeech,
  speakNative, playAudioBlob, stopSpeaking,
} from "@/lib/audio/voice";

interface Msg { role: "user"|"assistant"|"system"; content: string; id?: number }

const SCENARIO_NAMES: Record<string,string> = {
  greetings:"التعارف", airport_travel:"المطار والسفر", renting_apartment:"استئجار منزل",
  bank:"البنك", supermarket:"السوبرماركت", doctor:"الطبيب",
  job_interview:"مقابلة العمل", university:"الجامعة", train_transport:"القطار", government:"الدوائر الحكومية",
};

export default function ChatPage() {
  const { t, dir } = useI18n();
  const { user } = useAuthStore();
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = Number(params.sessionId);
  const scenario = searchParams.get("scenario") ?? "";

  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [recording, setRecording] = useState(false);
  const [voiceMode, setVoiceMode] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const voiceModeRef = useRef(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { voiceModeRef.current = voiceMode; }, [voiceMode]);

  useEffect(() => {
    api.chat.history(sessionId).then(h => setMsgs(h.filter((m: Msg) => m.role !== "system"))).catch(() => {});
  }, [sessionId]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  const sendMessageRef = useRef<(text: string) => Promise<void>>();
  const startRecordingRef = useRef<() => Promise<void>>();

  const speakResponse = useCallback(async (text: string) => {
    const germanText = extractGermanForTTS(text);
    if (!germanText.trim()) return;
    setSpeaking(true);
    stopSpeaking();
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1"}/tts/synthesize`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("dm_token")}`,
        },
        body: JSON.stringify({ text: germanText }),
      });
      const ct = res.headers.get("content-type") || "";
      if (ct.includes("audio")) {
        const blob = await res.blob();
        await playAudioBlob(blob);
      } else {
        await speakNative(germanText);
      }
    } catch {
      await speakNative(germanText);
    } finally {
      setSpeaking(false);
    }
  }, []);

  const transcribeAudio = useCallback(async (blob: Blob): Promise<string> => {
    try {
      const { text } = await api.audio.transcribe(blob);
      if (text?.trim()) return text;
    } catch { /* fallback below */ }
    // Web Speech API fallback when Whisper unavailable
    try {
      return await transcribeWithWebSpeech("de-DE");
    } catch (e: any) {
      throw new Error(e.message || "فشل التعرف على الصوت");
    }
  }, []);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const rec = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      rec.ondataavailable = e => chunks.push(e.data);
      rec.onstop = async () => {
        stream.getTracks().forEach(t => t.stop());
        streamRef.current = null;
        setRecording(false);
        const blob = new Blob(chunks, { type: "audio/webm" });
        if (blob.size < 100) return;
        setTranscribing(true);
        try {
          const text = await transcribeAudio(blob);
          if (text?.trim()) await sendMessageRef.current?.(text);
        } catch (e: any) {
          toast.error(e.message || "فشل التعرف على الصوت");
        } finally {
          setTranscribing(false);
        }
      };
      rec.start();
      mediaRecRef.current = rec;
      setRecording(true);
    } catch {
      toast.error("تعذّر الوصول للميكروفون — تأكد من السماح بالوصول");
    }
  }, [transcribeAudio]);

  startRecordingRef.current = startRecording;

  const stopRecording = useCallback(() => {
    mediaRecRef.current?.stop();
    mediaRecRef.current = null;
  }, []);

  async function sendMessage(text: string) {
    if (!text.trim() || thinking) return;
    const userMsg: Msg = { role: "user", content: text };
    setMsgs(m => [...m, userMsg]);
    setInput("");
    setThinking(true);

    try {
      const res = await api.chat.stream(sessionId, text);
      if (!res.body) throw new Error("No stream");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let assistantContent = "";
      setMsgs(m => [...m, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        for (const line of chunk.split("\n")) {
          if (line.startsWith("data: ") && line !== "data: [DONE]") {
            assistantContent += line.slice(6);
            setMsgs(m => {
              const copy = [...m];
              copy[copy.length - 1] = { role: "assistant", content: assistantContent };
              return copy;
            });
          }
        }
      }

      await speakResponse(assistantContent);

      if (voiceModeRef.current) {
        setTimeout(() => startRecordingRef.current?.(), 600);
      }
    } catch (err: any) {
      toast.error(err.message || t("error_generic"));
    } finally {
      setThinking(false);
    }
  }

  sendMessageRef.current = sendMessage;

  function toggleRecord() {
    if (recording) stopRecording();
    else startRecording();
  }

  function toggleVoiceMode() {
    const next = !voiceMode;
    setVoiceMode(next);
    if (next) {
      toast.success("وضع المحادثة الصوتية مفعّل — تحدث بعد رد مينتور");
      if (!recording && !thinking && !speaking) startRecording();
    } else {
      stopSpeaking();
      if (recording) stopRecording();
    }
  }

  async function endSession() {
    stopSpeaking();
    if (recording) stopRecording();
    try { await api.sessions.end(sessionId); } catch {}
    router.push("/scenarios");
  }

  return (
    <AppLayout>
      <div className="flex flex-col h-[calc(100vh-0px)] md:h-screen max-w-2xl mx-auto" dir={dir}>
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b shrink-0"
          style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
            style={{ background: "var(--brand-light)" }}>🤖</div>
          <div className="flex-1">
            <p className="font-semibold text-sm" style={{ color: "var(--text-1)" }}>مينتور AI</p>
            <p className="text-xs" style={{ color: "var(--text-2)" }}>
              {SCENARIO_NAMES[scenario] ?? "محادثة حرة"}
              {voiceMode && " · 🎙️ وضع صوتي"}
            </p>
          </div>
          <button onClick={toggleVoiceMode} title="وضع المحادثة الصوتية"
            className="p-2 rounded-lg transition-colors"
            style={{
              background: voiceMode ? "rgba(34,197,94,0.15)" : "transparent",
              color: voiceMode ? "rgb(34,197,94)" : "var(--text-3)",
            }}>
            <Radio size={18} />
          </button>
          <button onClick={endSession} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors" style={{ color: "var(--text-3)" }}>
            <X size={18} />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {msgs.length === 0 && (
            <div className="text-center py-12">
              <div className="text-4xl mb-3">💬</div>
              <p className="text-sm mb-2" style={{ color: "var(--text-2)" }}>ابدأ المحادثة مع مينتور</p>
              <p className="text-xs" style={{ color: "var(--text-3)" }}>
                اضغط 🎙️ للتحدث أو فعّل وضع المحادثة الصوتية للنقاش التفاعلي
              </p>
            </div>
          )}
          {msgs.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-fade-in`}>
              {msg.role === "assistant" && (
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-sm me-2 shrink-0 mt-1"
                  style={{ background: "var(--brand-light)" }}>🤖</div>
              )}
              <div className="flex items-end gap-1 max-w-[78%]">
                <div className="px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap"
                  style={{
                    background: msg.role === "user" ? "var(--brand)" : "var(--surface-2)",
                    color: msg.role === "user" ? "#fff" : "var(--text-1)",
                    borderEndEndRadius: msg.role === "user" ? 4 : undefined,
                    borderStartStartRadius: msg.role === "assistant" ? 4 : undefined,
                  }}>
                  {msg.content || <Spinner size={14} />}
                </div>
                {msg.role === "assistant" && msg.content && (
                  <button onClick={() => speakResponse(msg.content)}
                    className="p-1.5 rounded-lg shrink-0 mb-1 transition-colors"
                    style={{ color: "var(--text-3)" }}>
                    <Volume2 size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
          {(thinking || transcribing) && (
            <div className="flex justify-start animate-fade-in">
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-sm me-2 mt-1"
                style={{ background: "var(--brand-light)" }}>🤖</div>
              <div className="px-4 py-3 rounded-2xl text-xs" style={{ background: "var(--surface-2)", color: "var(--text-2)" }}>
                {transcribing ? "🎤 جاري تحويل صوتك إلى نص..." : <Spinner size={16} />}
              </div>
            </div>
          )}
          {speaking && (
            <p className="text-center text-xs animate-pulse" style={{ color: "var(--brand)" }}>
              🔊 مينتور يتحدث...
            </p>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="px-4 py-3 border-t shrink-0" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
          <div className="flex items-end gap-2">
            <button onClick={toggleRecord} disabled={transcribing}
              className="p-3 rounded-xl transition-all shrink-0 disabled:opacity-40"
              style={{ background: recording ? "rgba(239,68,68,0.1)" : "var(--surface-2)", color: recording ? "rgb(239,68,68)" : "var(--text-2)" }}>
              {recording ? <MicOff size={18} /> : <Mic size={18} />}
            </button>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
              placeholder={recording ? t("listening") : voiceMode ? "وضع صوتي — تحدث بالميكروفون" : t("type_message")}
              rows={1}
              disabled={voiceMode && recording}
              className="flex-1 px-4 py-3 rounded-xl text-sm outline-none resize-none disabled:opacity-60"
              style={{ background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text-1)", maxHeight: 120 }}
            />
            <button onClick={() => sendMessage(input)} disabled={!input.trim() || thinking}
              className="p-3 rounded-xl transition-all shrink-0 disabled:opacity-40"
              style={{ background: "var(--brand)", color: "#fff" }}>
              <Send size={18} />
            </button>
          </div>
          {recording && (
            <p className="text-center text-xs mt-2 animate-pulse-slow" style={{ color: "rgb(239,68,68)" }}>
              🔴 {t("listening")} — اضغط الميكروفون للإرسال
            </p>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
