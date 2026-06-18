"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { useAuthStore } from "@/lib/stores/auth";
import { api } from "@/lib/api";
import AppLayout from "@/components/layout/AppLayout";
import { LevelBadge, ProgressBar } from "@/components/ui";
import { Flame, BookOpen, MessageSquare, Zap } from "lucide-react";

const SCENARIO_ICONS: Record<string, string> = {
  greetings: "👋", airport_travel: "✈️", renting_apartment: "🏠",
  bank: "🏦", supermarket: "🛒", doctor: "🏥",
  job_interview: "💼", university: "🎓", train_transport: "🚆", government: "🏛️",
};

export default function HomePage() {
  const { t } = useI18n();
  const { user } = useAuthStore();
  const [scenarios, setScenarios] = useState<any[]>([]);
  const [progress, setProgress] = useState<any>(null);

  useEffect(() => {
    api.scenarios.list().then(setScenarios).catch(() => {});
    api.users.progress().then(setProgress).catch(() => {});
  }, []);

  const stats = [
    { icon: Flame, label: t("streak"), value: `${user?.streak_days ?? 0} ${t("days")}`, color: "text-orange-500" },
    { icon: BookOpen, label: t("sessions"), value: user?.total_sessions ?? 0, color: "text-blue-500" },
    { icon: MessageSquare, label: t("messages"), value: user?.total_messages ?? 0, color: "text-teal-500" },
  ];

  return (
    <AppLayout>
      <div className="px-5 py-6 max-w-2xl mx-auto">
        {/* Greeting */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1" style={{ color: "var(--text-1)" }}>
            مرحباً، {user?.full_name?.split(" ")[0] ?? "طالب"} 👋
          </h1>
          <div className="flex items-center gap-2">
            <p style={{ color: "var(--text-2)" }} className="text-sm">مستواك الحالي:</p>
            {user && <LevelBadge level={user.german_level} />}
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {stats.map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="card p-4 text-center">
              <Icon size={22} className={`mx-auto mb-1.5 ${color}`} />
              <p className="text-lg font-bold" style={{ color: "var(--text-1)" }}>{value}</p>
              <p className="text-xs" style={{ color: "var(--text-2)" }}>{label}</p>
            </div>
          ))}
        </div>

        {/* Progress bar */}
        {progress && (
          <div className="card p-4 mb-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium" style={{ color: "var(--text-1)" }}>{t("daily_goal")}</span>
              <span className="text-xs" style={{ color: "var(--text-2)" }}>{user?.total_sessions ?? 0} / 3 جلسات</span>
            </div>
            <ProgressBar value={Math.min(user?.total_sessions ?? 0, 3)} max={3} />
          </div>
        )}

        {/* Quick start CTA */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <Link href="/learn" className="rounded-2xl p-4 flex flex-col gap-1"
            style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}>
            <BookOpen size={22} style={{ color: "var(--brand)" }} />
            <p className="font-bold text-sm" style={{ color: "var(--text-1)" }}>الدروس والمسارات</p>
            <p className="text-xs" style={{ color: "var(--text-2)" }}>تعلّم حسب مستواك</p>
          </Link>
          <Link href="/scenarios" className="rounded-2xl p-4 flex flex-col gap-1"
            style={{ background: "linear-gradient(135deg, var(--brand) 0%, #9B85F5 100%)" }}>
            <Zap size={22} className="text-white" />
            <p className="font-bold text-sm text-white">محادثة مع مينتور</p>
            <p className="text-xs text-white/80">سيناريوهات تفاعلية</p>
          </Link>
        </div>

        {/* Old CTA removed */}

        {/* Recent scenarios */}
        <h2 className="text-base font-semibold mb-3" style={{ color: "var(--text-1)" }}>{t("scenarios_title")}</h2>
        <div className="grid grid-cols-2 gap-3">
          {scenarios.slice(0, 6).map(s => (
            <Link key={s.slug} href={`/scenarios`}
              className="card p-4 flex items-center gap-3 hover:border-brand-400 transition-colors">
              <span className="text-2xl">{SCENARIO_ICONS[s.slug] ?? "📚"}</span>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: "var(--text-1)" }}>{s.title_ar}</p>
                <p className="text-xs" style={{ color: "var(--text-2)" }}>{s.min_level}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
