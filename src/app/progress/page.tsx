"use client";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useAuthStore } from "@/lib/stores/auth";
import { api } from "@/lib/api";
import AppLayout from "@/components/layout/AppLayout";
import { ProgressBar, LevelBadge, Spinner } from "@/components/ui";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer } from "recharts";
import { Flame, Star, MessageSquare, BookOpen } from "lucide-react";

const LEVELS = ["A1","A2","B1","B2","C1","C2"];

export default function ProgressPage() {
  const { t } = useI18n();
  const { user } = useAuthStore();
  const [progress, setProgress] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.users.progress().then(setProgress).finally(() => setLoading(false)); }, []);

  const levelIdx = LEVELS.indexOf(user?.german_level ?? "A1");
  const levelPct = Math.round(((levelIdx + 1) / LEVELS.length) * 100);

  const radarData = [
    { skill: t("vocabulary"), value: progress?.vocabulary_count ? Math.min(100, progress.vocabulary_count / 5) : 0 },
    { skill: t("grammar"),    value: Math.round((progress?.grammar_score ?? 0) * 100) },
    { skill: t("speaking"),   value: Math.round((progress?.speaking_score ?? 0) * 100) },
    { skill: t("sessions"),   value: Math.min(100, (user?.total_sessions ?? 0) * 3) },
  ];

  const stats = [
    { icon: Flame,          label: t("streak"),   value: `${user?.streak_days ?? 0} ${t("days")}`,   color: "text-orange-500" },
    { icon: BookOpen,       label: t("sessions"),  value: user?.total_sessions ?? 0,                  color: "text-blue-500"   },
    { icon: MessageSquare,  label: t("messages"),  value: user?.total_messages ?? 0,                  color: "text-teal-500"   },
    { icon: Star,           label: t("vocabulary"),value: progress?.vocabulary_count ?? 0,             color: "text-amber-500"  },
  ];

  return (
    <AppLayout>
      <div className="px-5 py-6 max-w-2xl mx-auto">
        <h1 className="text-xl font-bold mb-6" style={{ color: "var(--text-1)" }}>{t("my_progress")}</h1>

        {/* Level card */}
        <div className="card p-5 mb-6">
          <div className="flex items-center justify-between mb-3">
            <p className="font-semibold" style={{ color: "var(--text-1)" }}>{t("level")}</p>
            {user && <LevelBadge level={user.german_level} />}
          </div>
          <ProgressBar value={levelPct} className="mb-3" />
          <div className="flex justify-between">
            {LEVELS.map((l, i) => (
              <span key={l} className="text-xs font-bold" style={{ color: i <= levelIdx ? "var(--brand)" : "var(--text-3)" }}>{l}</span>
            ))}
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          {stats.map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="card p-4">
              <Icon size={20} className={`mb-2 ${color}`} />
              <p className="text-xl font-bold" style={{ color: "var(--text-1)" }}>{value}</p>
              <p className="text-xs" style={{ color: "var(--text-2)" }}>{label}</p>
            </div>
          ))}
        </div>

        {/* Radar chart */}
        <div className="card p-5">
          <h2 className="font-semibold mb-4 text-sm" style={{ color: "var(--text-1)" }}>المهارات اللغوية</h2>
          {loading ? (
            <div className="flex justify-center py-8"><Spinner /></div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="var(--border-2)" />
                <PolarAngleAxis dataKey="skill" tick={{ fontSize: 12, fill: "var(--text-2)" }} />
                <Radar name="المهارات" dataKey="value" stroke="var(--brand)" fill="var(--brand)" fillOpacity={0.2} />
              </RadarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Weak areas */}
        {progress?.weak_areas?.length > 0 && (
          <div className="card p-4 mt-4">
            <p className="text-sm font-semibold mb-3" style={{ color: "var(--text-1)" }}>نقاط تحتاج تحسين</p>
            <div className="flex flex-wrap gap-2">
              {progress.weak_areas.map((a: string) => (
                <span key={a} className="text-xs px-3 py-1 rounded-full" style={{ background: "rgba(239,68,68,0.1)", color: "rgb(220,38,38)" }}>{a}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
