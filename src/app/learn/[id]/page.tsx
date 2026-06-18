"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import AppLayout from "@/components/layout/AppLayout";
import { LevelBadge, Spinner } from "@/components/ui";
import { ArrowRight, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";

export default function ContentDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [content, setContent] = useState<any>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    api.content.get(Number(id)).then(setContent).catch(() => toast.error("المحتوى غير موجود"));
  }, [id]);

  async function markDone() {
    await api.content.complete(Number(id));
    setDone(true);
    toast.success("تم تسجيل الإكمال!");
  }

  if (!content) return (
    <AppLayout><div className="flex justify-center py-20"><Spinner /></div></AppLayout>
  );

  const body = content.body ?? {};

  return (
    <AppLayout>
      <div className="px-5 py-6 max-w-2xl mx-auto">
        <button onClick={() => router.back()} className="flex items-center gap-1 text-sm mb-4" style={{ color: "var(--text-2)" }}>
          <ArrowRight size={16} /> رجوع
        </button>

        <div className="flex items-center gap-2 mb-2">
          <LevelBadge level={content.level} />
          <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--surface-3)", color: "var(--text-2)" }}>{content.type}</span>
        </div>
        <h1 className="text-2xl font-bold mb-1" style={{ color: "var(--text-1)" }}>{content.title_ar}</h1>
        {content.title_de && <p className="text-sm mb-3" style={{ color: "var(--text-3)" }}>{content.title_de}</p>}
        {content.description && <p className="text-sm mb-6" style={{ color: "var(--text-2)" }}>{content.description}</p>}

        {/* Lesson sections */}
        {body.sections?.map((sec: any, i: number) => (
          <div key={i} className="card p-5 mb-4">
            <h3 className="font-semibold mb-2" style={{ color: "var(--text-1)" }}>{sec.heading}</h3>
            {sec.text && <p className="text-sm mb-3" style={{ color: "var(--text-2)" }}>{sec.text}</p>}
            {sec.examples?.map((ex: any, j: number) => (
              <div key={j} className="flex items-start gap-3 py-2 border-b last:border-0" style={{ borderColor: "var(--border)" }}>
                <span className="font-medium text-sm" style={{ color: "var(--brand)" }}>{ex.de}</span>
                <span className="text-sm flex-1" style={{ color: "var(--text-2)" }}>{ex.ar}</span>
                {ex.pronunciation && <span className="text-xs" style={{ color: "var(--text-3)" }}>{ex.pronunciation}</span>}
              </div>
            ))}
          </div>
        ))}

        {/* Vocabulary words */}
        {body.words?.map((w: any, i: number) => (
          <div key={i} className="card p-4 mb-2 flex items-center gap-3">
            <span className="font-bold" style={{ color: "var(--brand)" }}>{w.de}</span>
            <span className="text-sm flex-1" style={{ color: "var(--text-1)" }}>{w.ar}</span>
            {w.pronunciation && <span className="text-xs" style={{ color: "var(--text-3)" }}>{w.pronunciation}</span>}
          </div>
        ))}

        {/* Exercise questions */}
        {body.questions?.map((q: any, i: number) => (
          <div key={i} className="card p-4 mb-3">
            <p className="font-medium text-sm mb-3" style={{ color: "var(--text-1)" }}>{i + 1}. {q.q}</p>
            <div className="space-y-2">
              {q.options?.map((opt: string, j: number) => (
                <div key={j} className="px-3 py-2 rounded-xl text-sm" style={{ background: "var(--surface-2)", color: "var(--text-2)" }}>
                  {String.fromCharCode(65 + j)}. {opt}
                </div>
              ))}
            </div>
          </div>
        ))}

        {body.tip && (
          <div className="rounded-xl p-4 mb-4 text-sm" style={{ background: "var(--brand-light)", color: "var(--brand)" }}>
            {body.tip}
          </div>
        )}

        <button onClick={markDone} disabled={done}
          className="w-full py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-60"
          style={{ background: done ? "var(--surface-3)" : "var(--brand)", color: done ? "var(--text-2)" : "#fff" }}>
          <CheckCircle size={18} />
          {done ? "تم الإكمال ✓" : "أكملت هذا الدرس"}
        </button>
      </div>
    </AppLayout>
  );
}
