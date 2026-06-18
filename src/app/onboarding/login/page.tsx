"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { useAuthStore } from "@/lib/stores/auth";
import { ThemeToggle, LangToggle, Spinner } from "@/components/ui";
import toast from "react-hot-toast";

export default function LoginPage() {
  const { t, dir } = useI18n();
  const { login, loading } = useAuthStore();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await login(email, password);
      router.push("/home");
    } catch (err: any) {
      toast.error(err.message || t("error_login"));
    }
  }

  return (
    <main className="min-h-screen flex flex-col" dir={dir} style={{ background: "var(--surface)" }}>
      <div className="flex justify-between items-center px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl">🇩🇪</span>
          <span className="font-bold" style={{ color: "var(--text-1)" }}>DeutschMentor</span>
        </Link>
        <div className="flex gap-1"><LangToggle /><ThemeToggle /></div>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 text-3xl" style={{ background: "var(--brand-light)" }}>👋</div>
            <h1 className="text-2xl font-bold mb-1" style={{ color: "var(--text-1)" }}>{t("welcome")} مجدداً!</h1>
            <p className="text-sm" style={{ color: "var(--text-2)" }}>سجّل دخولك وواصل تعلمك</p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--text-2)" }}>{t("email")}</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand-400"
                style={{ background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text-1)" }}
                placeholder="you@example.com" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--text-2)" }}>{t("password")}</label>
              <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand-400"
                style={{ background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text-1)" }}
                placeholder="••••••••" />
            </div>
            <button type="submit" disabled={loading} className="btn-brand w-full text-base py-3.5 flex items-center justify-center gap-2 mt-2">
              {loading ? <Spinner size={18} /> : t("login")}
            </button>
          </form>

          <p className="text-center text-sm mt-6" style={{ color: "var(--text-2)" }}>
            ليس لديك حساب؟{" "}
            <Link href="/onboarding/register" style={{ color: "var(--brand)" }} className="font-medium hover:underline">{t("register")}</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
