"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { useAuthStore } from "@/lib/stores/auth";
import { ThemeToggle, LangToggle, Spinner } from "@/components/ui";
import { Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";

export default function RegisterPage() {
  const { t, dir } = useI18n();
  const { register, loading } = useAuthStore();
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [show, setShow] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await register(form.email, form.password, form.name);
      router.push("/onboarding/level-test");
    } catch (err: any) {
      toast.error(err.message || t("error_generic"));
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
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 text-3xl" style={{ background: "var(--brand-light)" }}>🇩🇪</div>
            <h1 className="text-2xl font-bold mb-1" style={{ color: "var(--text-1)" }}>{t("register")}</h1>
            <p className="text-sm" style={{ color: "var(--text-2)" }}>ابدأ رحلتك مع الألمانية اليوم</p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--text-2)" }}>{t("full_name")}</label>
              <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl text-sm transition-all outline-none focus:ring-2 focus:ring-brand-400"
                style={{ background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text-1)" }}
                placeholder="محمد عبدالله" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--text-2)" }}>{t("email")}</label>
              <input type="email" required value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl text-sm transition-all outline-none focus:ring-2 focus:ring-brand-400"
                style={{ background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text-1)" }}
                placeholder="you@example.com" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--text-2)" }}>{t("password")}</label>
              <div className="relative">
                <input type={show ? "text" : "password"} required value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl text-sm transition-all outline-none focus:ring-2 focus:ring-brand-400 pe-12"
                  style={{ background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text-1)" }}
                  placeholder="••••••••" />
                <button type="button" onClick={() => setShow(s => !s)} className="absolute top-1/2 -translate-y-1/2 end-3 p-1" style={{ color: "var(--text-3)" }}>
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-brand w-full text-base py-3.5 flex items-center justify-center gap-2 mt-2">
              {loading ? <Spinner size={18} /> : t("continue")}
            </button>
          </form>

          <p className="text-center text-sm mt-6" style={{ color: "var(--text-2)" }}>
            لديك حساب؟{" "}
            <Link href="/onboarding/login" style={{ color: "var(--brand)" }} className="font-medium hover:underline">{t("login")}</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
