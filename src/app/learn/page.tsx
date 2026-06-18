"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { useAuthStore } from "@/lib/stores/auth";
import { api } from "@/lib/api";
import AppLayout from "@/components/layout/AppLayout";
import { LevelBadge } from "@/components/ui";
import { BookOpen, Map } from "lucide-react";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const TYPE_LABELS: Record<string, string> = {
  lesson: "درس", vocabulary: "مفردات", story: "قصة",
  exercise: "تمرين", interview: "مقابلة", grammar: "قواعد",
};

export default function LearnPage() {
  const { t } = useI18n();
  const { user } = useAuthStore();
  const [level, setLevel] = useState(user?.german_level ?? "A1");
  const [contents, setContents] = useState<any[]>([]);
  const [pathways, setPathways] = useState<any[]>([]);

  useEffect(() => {
    api.content.list({ level }).then(setContents).catch(() => {});
    api.pathways.list(level).then(setPathways).catch(() => {});
  }, [level]);

  return (
    <AppLayout>
      <div className="px-5 py-6 max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-1" style={{ color: "var(--text-1)" }}>التعلّم</h1>
        <p className="text-sm mb-5" style={{ color: "var(--text-2)" }}>الدروس والمسارات التعليمية حسب مستواك</p>

        {/* Level tabs */}
        <div className="flex gap-2 overflow-x-auto mb-6 pb-1">
          {LEVELS.map(l => (
            <button key={l} onClick={() => setLevel(l)}
              className="px-4 py-2 rounded-xl text-sm font-medium shrink-0 transition-all"
              style={{
                background: level === l ? "var(--brand)" : "var(--surface-2)",
                color: level === l ? "#fff" : "var(--text-2)",
              }}>
              {l}
            </button>
          ))}
        </div>

        {/* Pathways */}
        {pathways.length > 0 && (
          <>
            <h2 className="text-base font-semibold mb-3 flex items-center gap-2" style={{ color: "var(--text-1)" }}>
              <Map size={18} /> المسارات التعليمية
            </h2>
            <div className="space-y-3 mb-6">
              {pathways.map(p => (
                <Link key={p.slug} href={`/pathways/${p.slug}`} className="card p-4 flex items-center gap-3 hover:border-brand-400 transition-colors">
                  <LevelBadge level={p.level} />
                  <div className="flex-1">
                    <p className="font-medium text-sm" style={{ color: "var(--text-1)" }}>{p.title_ar}</p>
                    <p className="text-xs" style={{ color: "var(--text-2)" }}>{p.steps?.length ?? 0} خطوة</p>
                  </div>
                  <span style={{ color: "var(--brand)" }}>→</span>
                </Link>
              ))}
            </div>
          </>
        )}

        {/* Content list */}
        <h2 className="text-base font-semibold mb-3 flex items-center gap-2" style={{ color: "var(--text-1)" }}>
          <BookOpen size={18} /> المحتوى — {level}
        </h2>
        {contents.length === 0 ? (
          <div className="card p-8 text-center" style={{ color: "var(--text-2)" }}>
            <p className="mb-2">لا يوجد محتوى لهذا المستوى بعد</p>
            <p className="text-xs" style={{ color: "var(--text-3)" }}>يمكن للأدمن إضافة دروس من لوحة الإدارة</p>
          </div>
        ) : (
          <div className="space-y-2">
            {contents.map(c => (
              <Link key={c.id} href={`/learn/${c.id}`} className="card p-4 flex items-center gap-3 hover:border-brand-400 transition-colors">
                <span className="text-xs px-2 py-0.5 rounded-full shrink-0" style={{ background: "var(--brand-light)", color: "var(--brand)" }}>
                  {TYPE_LABELS[c.type] ?? c.type}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate" style={{ color: "var(--text-1)" }}>{c.title_ar}</p>
                  {c.title_de && <p className="text-xs truncate" style={{ color: "var(--text-3)" }}>{c.title_de}</p>}
                </div>
                {c.is_premium && <span className="text-xs text-amber-500 shrink-0">Premium</span>}
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
