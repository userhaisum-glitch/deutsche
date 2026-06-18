"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import AppLayout from "@/components/layout/AppLayout";
import { LevelBadge, Spinner } from "@/components/ui";
import { ArrowRight, BookOpen, MessageSquare, ClipboardList } from "lucide-react";

const STEP_ICONS: Record<string, any> = {
  content: BookOpen, scenario: MessageSquare, exercise: ClipboardList,
};

export default function PathwayDetailPage() {
  const { slug } = useParams();
  const router = useRouter();
  const [pathway, setPathway] = useState<any>(null);

  useEffect(() => {
    api.pathways.get(slug as string).then(setPathway).catch(() => router.push("/learn"));
  }, [slug]);

  if (!pathway) return (
    <AppLayout><div className="flex justify-center py-20"><Spinner /></div></AppLayout>
  );

  return (
    <AppLayout>
      <div className="px-5 py-6 max-w-2xl mx-auto">
        <button onClick={() => router.back()} className="flex items-center gap-1 text-sm mb-4" style={{ color: "var(--text-2)" }}>
          <ArrowRight size={16} /> رجوع
        </button>

        <div className="flex items-center gap-2 mb-2">
          <LevelBadge level={pathway.level} />
        </div>
        <h1 className="text-2xl font-bold mb-1" style={{ color: "var(--text-1)" }}>{pathway.title_ar}</h1>
        {pathway.description_ar && <p className="text-sm mb-6" style={{ color: "var(--text-2)" }}>{pathway.description_ar}</p>}

        <div className="space-y-3">
          {(pathway.steps ?? []).map((step: any, i: number) => {
            const Icon = STEP_ICONS[step.step_type] ?? BookOpen;
            const href = step.content_id
              ? `/learn/${step.content_id}`
              : step.scenario_slug
              ? `/scenarios`
              : "#";

            return (
              <Link key={step.id} href={href} className="card p-4 flex items-center gap-4 hover:border-brand-400 transition-colors">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
                  style={{ background: "var(--brand-light)", color: "var(--brand)" }}>
                  {i + 1}
                </div>
                <Icon size={20} style={{ color: "var(--text-3)" }} />
                <div className="flex-1">
                  <p className="font-medium text-sm" style={{ color: "var(--text-1)" }}>{step.title_ar}</p>
                  {step.description && <p className="text-xs" style={{ color: "var(--text-3)" }}>{step.description}</p>}
                </div>
                <span style={{ color: "var(--brand)" }}>→</span>
              </Link>
            );
          })}
        </div>

        {(pathway.steps ?? []).length === 0 && (
          <div className="card p-8 text-center" style={{ color: "var(--text-2)" }}>
            هذا المسار فارغ — أضف خطوات من لوحة الإدارة
          </div>
        )}
      </div>
    </AppLayout>
  );
}
