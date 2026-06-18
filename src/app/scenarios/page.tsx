"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import { useAuthStore } from "@/lib/stores/auth";
import { api } from "@/lib/api";
import AppLayout from "@/components/layout/AppLayout";
import { LevelBadge, Badge, Spinner } from "@/components/ui";
import { Lock } from "lucide-react";
import toast from "react-hot-toast";

const ICONS: Record<string, string> = {
  greetings: "👋", airport_travel: "✈️", renting_apartment: "🏠",
  bank: "🏦", supermarket: "🛒", doctor: "🏥",
  job_interview: "💼", university: "🎓", train_transport: "🚆", government: "🏛️",
};

export default function ScenariosPage() {
  const { t } = useI18n();
  const { user } = useAuthStore();
  const router = useRouter();
  const [scenarios, setScenarios] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState<string | null>(null);

  useEffect(() => { api.scenarios.list().then(setScenarios).finally(() => setLoading(false)); }, []);

  async function startSession(slug: string, isPremium: boolean) {
    if (isPremium && user?.plan === "free") { toast.error(t("premium_required")); return; }
    setStarting(slug);
    try {
      const session = await api.sessions.start(slug);
      router.push(`/chat/${session.id}?scenario=${slug}`);
    } catch (err: any) {
      toast.error(err.message || t("error_generic"));
    } finally {
      setStarting(null);
    }
  }

  return (
    <AppLayout>
      <div className="px-5 py-6 max-w-2xl mx-auto">
        <h1 className="text-xl font-bold mb-1" style={{ color: "var(--text-1)" }}>{t("scenarios_title")}</h1>
        <p className="text-sm mb-6" style={{ color: "var(--text-2)" }}>{t("scenarios_desc")}</p>

        {loading ? (
          <div className="flex justify-center py-16"><Spinner size={28} /></div>
        ) : (
          <div className="space-y-3">
            {scenarios.map(s => {
              const locked = s.is_premium && user?.plan === "free";
              const isStarting = starting === s.slug;
              return (
                <div key={s.slug}
                  className="card p-4 flex items-center gap-4 cursor-pointer hover:border-brand-400 transition-all"
                  onClick={() => !isStarting && startSession(s.slug, s.is_premium)}
                  style={{ opacity: locked ? 0.75 : 1 }}>
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
                    style={{ background: "var(--surface-3)" }}>
                    {ICONS[s.slug] ?? "📚"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="font-medium" style={{ color: "var(--text-1)" }}>{s.title_ar}</p>
                      {s.is_premium && <Badge variant="premium">Premium</Badge>}
                    </div>
                    <p className="text-xs" style={{ color: "var(--text-2)" }}>{s.title_de}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <LevelBadge level={s.min_level} />
                    {locked && <Lock size={15} style={{ color: "var(--text-3)" }} />}
                    {isStarting && <Spinner size={16} />}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
