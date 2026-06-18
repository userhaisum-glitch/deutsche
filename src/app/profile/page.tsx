"use client";
import { useRouter } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import { useAuthStore } from "@/lib/stores/auth";
import AppLayout from "@/components/layout/AppLayout";
import { LevelBadge, Badge, ThemeToggle, LangToggle } from "@/components/ui";
import { LogOut, ChevronLeft, ChevronRight, Crown, Settings } from "lucide-react";

export default function ProfilePage() {
  const { t, dir } = useI18n();
  const { user, logout } = useAuthStore();
  const router = useRouter();

  function doLogout() { logout(); router.push("/"); }

  const ChevronIcon = dir === "rtl" ? ChevronLeft : ChevronRight;

  const rows = [
    { label: "البريد الإلكتروني", value: user?.email },
    { label: t("level"), value: user ? <LevelBadge level={user.german_level} /> : "-" },
    { label: t("subscription"), value: user?.plan === "premium" ? <Badge variant="premium">Premium</Badge> : <Badge>{t("free_plan")}</Badge> },
  ];

  return (
    <AppLayout>
      <div className="px-5 py-6 max-w-2xl mx-auto">
        {/* Avatar */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-20 h-20 rounded-3xl flex items-center justify-center text-4xl mb-3"
            style={{ background: "var(--brand-light)" }}>
            {user?.full_name?.[0]?.toUpperCase() ?? "🧑"}
          </div>
          <h1 className="text-xl font-bold" style={{ color: "var(--text-1)" }}>{user?.full_name || "طالب"}</h1>
          <p className="text-sm" style={{ color: "var(--text-2)" }}>{user?.email}</p>
        </div>

        {/* Info rows */}
        <div className="card divide-y mb-4" style={{ borderColor: "var(--border)" }}>
          {rows.map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between px-4 py-3.5">
              <span className="text-sm" style={{ color: "var(--text-2)" }}>{label}</span>
              <span className="text-sm font-medium" style={{ color: "var(--text-1)" }}>{value}</span>
            </div>
          ))}
        </div>

        {/* Appearance */}
        <div className="card divide-y mb-4" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center justify-between px-4 py-3.5">
            <span className="text-sm" style={{ color: "var(--text-2)" }}>{t("theme")}</span>
            <ThemeToggle />
          </div>
          <div className="flex items-center justify-between px-4 py-3.5">
            <span className="text-sm" style={{ color: "var(--text-2)" }}>{t("language")}</span>
            <LangToggle />
          </div>
        </div>

        {/* Upgrade CTA */}
        {user?.plan === "free" && (
          <div className="rounded-2xl p-5 mb-4 flex items-center gap-4"
            style={{ background: "linear-gradient(135deg, #F59E0B 0%, #F97316 100%)" }}>
            <Crown size={28} className="text-white shrink-0" />
            <div>
              <p className="font-bold text-white">ترقية إلى Premium</p>
              <p className="text-white/80 text-sm">جلسات غير محدودة + صوت عالي الجودة</p>
            </div>
            <ChevronIcon size={20} className="text-white ms-auto" />
          </div>
        )}

        {/* Logout */}
        <button onClick={doLogout}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-medium transition-colors"
          style={{ background: "rgba(239,68,68,0.08)", color: "rgb(220,38,38)", border: "1px solid rgba(239,68,68,0.15)" }}>
          <LogOut size={16} />
          {t("logout")}
        </button>
      </div>
    </AppLayout>
  );
}
