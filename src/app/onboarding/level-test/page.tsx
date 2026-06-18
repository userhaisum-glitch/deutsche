"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import { useAuthStore } from "@/lib/stores/auth";
import { ProgressBar, LevelBadge } from "@/components/ui";
import { api } from "@/lib/api";
import toast from "react-hot-toast";

const QUESTIONS = [
  { id: 1, q: "كيف تقول 'صباح الخير' بالألمانية؟", options: ["Guten Morgen","Gute Nacht","Auf Wiedersehen","Danke schön"], correct: 0, level: "A1" },
  { id: 2, q: "ما معنى 'Wie heißen Sie?'", options: ["كيف حالك؟","ما اسمك؟","من أين أنت؟","كم عمرك؟"], correct: 1, level: "A1" },
  { id: 3, q: "أكمل الجملة: 'Ich ___ Student.'", options: ["ist","bist","bin","sind"], correct: 2, level: "A1" },
  { id: 4, q: "ما معنى 'Ich komme aus Saudi-Arabien'?", options: ["أنا أذهب إلى السعودية","أنا من السعودية","أنا أحب السعودية","أنا أعيش في السعودية"], correct: 1, level: "A2" },
  { id: 5, q: "ما الصحيح؟ 'Der Mann ___ Kaffee trinken.'", options: ["möchte","möchten","möchtest","möchtet"], correct: 0, level: "A2" },
  { id: 6, q: "ما معنى 'Könnten Sie das bitte wiederholen?'", options: ["هل يمكنك المساعدة؟","هل يمكنك تكرار ذلك؟","هل تفهم؟","هل أنت بخير؟"], correct: 1, level: "B1" },
  { id: 7, q: "أي جملة صحيحة نحوياً؟", options: ["Er hat das Buch gelesen","Er hat das Buch gelest","Er ist das Buch gelesen","Er hat das Buch las"], correct: 0, level: "B1" },
  { id: 8, q: "ما معنى 'obwohl' في الجملة؟", options: ["لأن","حتى","بالرغم من","عندما"], correct: 2, level: "B2" },
  { id: 9, q: "أكمل: 'Wenn ich Zeit ___, würde ich reisen.'", options: ["hätte","habe","hatte","gehabt"], correct: 0, level: "B2" },
  { id: 10, q: "ما المصطلح الصحيح: 'Die Regierung ___ neue Gesetze eingeführt.'", options: ["hat","ist","wird","hatte"], correct: 0, level: "C1" },
];

const LEVEL_MAP: Record<number, string> = { 0: "A1", 1: "A1", 2: "A1", 3: "A2", 4: "A2", 5: "B1", 6: "B1", 7: "B2", 8: "B2", 9: "C1", 10: "C2" };

export default function LevelTestPage() {
  const { t, dir } = useI18n();
  const { user, setUser } = useAuthStore();
  const router = useRouter();
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [done, setDone] = useState(false);

  const q = QUESTIONS[current];
  const score = answers.filter((a, i) => a === QUESTIONS[i].correct).length;
  const finalLevel = LEVEL_MAP[score];

  function choose(idx: number) { if (selected !== null) return; setSelected(idx); }

  async function next() {
    const newAnswers = [...answers, selected ?? -1];
    setAnswers(newAnswers);
    setSelected(null);
    if (current + 1 >= QUESTIONS.length) {
      setDone(true);
      try {
        const updated = await api.users.update({ german_level: LEVEL_MAP[newAnswers.filter((a, i) => a === QUESTIONS[i].correct).length] });
        setUser(updated);
      } catch { toast.error(t("error_generic")); }
    } else {
      setCurrent(c => c + 1);
    }
  }

  if (done) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4" dir={dir} style={{ background: "var(--surface)" }}>
        <div className="text-center max-w-sm animate-slide-up">
          <div className="text-6xl mb-6">🎉</div>
          <h1 className="text-2xl font-bold mb-2" style={{ color: "var(--text-1)" }}>{t("your_level")}</h1>
          <div className="flex justify-center mb-4"><LevelBadge level={finalLevel} /></div>
          <p className="mb-2" style={{ color: "var(--text-2)" }}>أجبت على {score} من {QUESTIONS.length} صحيحاً</p>
          <div className="card p-4 mb-6 text-sm" style={{ color: "var(--text-2)" }}>
            {finalLevel === "A1" && "مبتدئ — ستبدأ بأساسيات اللغة الألمانية."}
            {finalLevel === "A2" && "مستوى أساسي — تعرف بعض الكلمات والجمل البسيطة."}
            {finalLevel === "B1" && "مستوى متوسط — يمكنك التواصل في مواقف يومية."}
            {finalLevel === "B2" && "متوسط متقدم — تستطيع فهم النصوص المعقدة."}
            {["C1","C2"].includes(finalLevel) && "مستوى متقدم — لديك إتقان عالٍ باللغة الألمانية!"}
          </div>
          <button onClick={() => router.push("/home")} className="btn-brand w-full py-3.5 text-base">
            ابدأ التعلم →
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col" dir={dir} style={{ background: "var(--surface)" }}>
      {/* Header */}
      <div className="px-6 pt-8 pb-4">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-medium" style={{ color: "var(--text-2)" }}>
            {t("question")} {current + 1} {t("of")} {QUESTIONS.length}
          </span>
          <LevelBadge level={q.level} />
        </div>
        <ProgressBar value={current} max={QUESTIONS.length} />
      </div>

      {/* Question */}
      <div className="flex-1 flex flex-col px-6 py-4 max-w-lg mx-auto w-full">
        <div className="card p-6 mb-6 animate-fade-in">
          <p className="text-xl font-semibold leading-relaxed" style={{ color: "var(--text-1)" }}>{q.q}</p>
        </div>

        <div className="space-y-3">
          {q.options.map((opt, i) => {
            const isSelected = selected === i;
            const isCorrect = selected !== null && i === q.correct;
            const isWrong = isSelected && i !== q.correct;
            return (
              <button key={i} onClick={() => choose(i)}
                className="w-full text-start px-5 py-4 rounded-xl text-sm font-medium transition-all"
                style={{
                  background: isCorrect ? "rgba(16,185,129,0.12)" : isWrong ? "rgba(239,68,68,0.1)" : isSelected ? "var(--brand-light)" : "var(--surface-2)",
                  border: `1px solid ${isCorrect ? "rgb(16,185,129)" : isWrong ? "rgb(239,68,68)" : isSelected ? "var(--brand)" : "var(--border)"}`,
                  color: isCorrect ? "rgb(5,150,105)" : isWrong ? "rgb(220,38,38)" : "var(--text-1)",
                }}>
                <span className="me-3 font-bold" style={{ color: "var(--text-3)" }}>{String.fromCharCode(65 + i)}.</span>
                {opt}
              </button>
            );
          })}
        </div>

        {selected !== null && (
          <button onClick={next} className="btn-brand w-full py-3.5 mt-6 animate-slide-up">
            {current + 1 === QUESTIONS.length ? "عرض النتيجة 🎉" : "التالي →"}
          </button>
        )}
      </div>
    </main>
  );
}
