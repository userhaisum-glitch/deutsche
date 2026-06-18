"use client";
import { useRouter } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import { ThemeToggle, LangToggle } from "@/components/ui";
import { Sparkles } from "lucide-react";

const SCENARIOS_PREVIEW = ["✈️","🏠","🏦","🛒","🏥","💼","🎓","🚆","🏛️","👋"];

export default function WelcomePage() {
  const { t, dir } = useI18n();
  const router = useRouter();

  return (
    <main className="min-h-screen flex flex-col" dir={dir} style={{ background: "var(--surface)" }}>
      {/* Top bar */}
      <div className="flex justify-between items-center px-6 py-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🇩🇪</span>
          <span className="font-bold text-lg" style={{ color: "var(--text-1)" }}>DeutschMentor</span>
        </div>
        <div className="flex items-center gap-1">
          <LangToggle />
          <ThemeToggle />
        </div>
      </div>

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
        {/* Floating emoji icons */}
        <div className="flex gap-3 mb-10 flex-wrap justify-center max-w-xs">
          {SCENARIOS_PREVIEW.map((e, i) => (
            <div key={i} className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl animate-fade-in card shadow-sm" style={{ animationDelay: `${i * 60}ms` }}>
              {e}
            </div>
          ))}
        </div>

        {/* Headline */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium mb-5 animate-fade-in"
          style={{ background: "var(--brand-light)", color: "var(--brand)" }}>
          <Sparkles size={14} />
          {t("tagline")}
        </div>

        <h1 className="text-4xl md:text-5xl font-bold mb-4 leading-tight animate-slide-up" style={{ color: "var(--text-1)" }}>
          {t("welcome")} إلى<br />
          <span style={{ color: "var(--brand)" }}>DeutschMentor</span>
        </h1>

        <p className="text-lg max-w-md mb-10 animate-slide-up" style={{ color: "var(--text-2)", animationDelay: "80ms" }}>
          تعلّم الألمانية مع معلم ذكاء اصطناعي يتحدث العربية — محادثات حقيقية، تصحيح فوري، 10 سيناريوهات من الحياة اليومية.
        </p>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row gap-3 animate-slide-up" style={{ animationDelay: "150ms" }}>
          <button onClick={() => router.push("/onboarding/register")} className="btn-brand text-base px-8 py-3.5">
            {t("start")} 🚀
          </button>
          <button onClick={() => router.push("/onboarding/login")} className="btn-outline text-base px-8 py-3.5">
            {t("login")}
          </button>
        </div>

        {/* Level row */}
        <div className="flex items-center gap-2 mt-10 flex-wrap justify-center animate-fade-in" style={{ animationDelay: "300ms" }}>
          {["A1","A2","B1","B2","C1","C2"].map(l => (
            <span key={l} className="text-xs font-bold px-3 py-1.5 rounded-lg card" style={{ color: "var(--text-2)" }}>{l}</span>
          ))}
        </div>
      </div>
    </main>
  );
}
