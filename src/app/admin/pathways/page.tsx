"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { LevelBadge } from "@/components/ui";
import { Plus, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import toast from "react-hot-toast";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const STEP_TYPES = [
  { value: "content", label: "درس/محتوى" },
  { value: "scenario", label: "محادثة" },
  { value: "exercise", label: "اختبار" },
];

export default function AdminPathwaysPage() {
  const [pathways, setPathways] = useState<any[]>([]);
  const [contents, setContents] = useState<any[]>([]);
  const [scenarios, setScenarios] = useState<any[]>([]);
  const [form, setForm] = useState<any>(null);
  const [stepForm, setStepForm] = useState<any>(null);
  const [expanded, setExpanded] = useState<number | null>(null);

  function load() {
    api.admin.pathways.list().then(setPathways).catch(() => {});
    api.admin.content.list().then(setContents).catch(() => {});
    api.admin.scenarios.list().then(setScenarios).catch(() => {});
  }

  useEffect(() => { load(); }, []);

  async function savePathway() {
    if (!form?.title_ar || !form?.slug) return toast.error("العنوان والـ slug مطلوبان");
    try {
      if (form.id) await api.admin.pathways.update(form.id, form);
      else await api.admin.pathways.create(form);
      toast.success("تم الحفظ");
      setForm(null);
      load();
    } catch (e: any) { toast.error(e.message); }
  }

  async function saveStep() {
    if (!stepForm?.pathway_id || !stepForm?.title_ar) return;
    try {
      await api.admin.pathways.addStep(stepForm.pathway_id, stepForm);
      toast.success("تمت إضافة الخطوة");
      setStepForm(null);
      load();
    } catch (e: any) { toast.error(e.message); }
  }

  async function removePathway(id: number) {
    if (!confirm("حذف المسار؟")) return;
    await api.admin.pathways.delete(id);
    load();
  }

  async function removeStep(stepId: number) {
    await api.admin.pathways.deleteStep(stepId);
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text-1)" }}>المسارات التعليمية</h1>
          <p className="text-sm" style={{ color: "var(--text-2)" }}>أنشئ مساراً كاملاً لكل مستوى (A1 → C2)</p>
        </div>
        <button onClick={() => setForm({ slug: "", title_ar: "", title_de: "", description_ar: "", level: "A1", order_index: 0 })}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white" style={{ background: "var(--brand)" }}>
          <Plus size={16} /> مسار جديد
        </button>
      </div>

      {pathways.length === 0 && (
        <div className="card p-8 text-center" style={{ color: "var(--text-2)" }}>
          لا توجد مسارات — أنشئ مسار A1 للبدء
        </div>
      )}

      <div className="space-y-3">
        {pathways.map(p => (
          <div key={p.id} className="card overflow-hidden">
            <div className="p-4 flex items-center gap-3 cursor-pointer" onClick={() => setExpanded(expanded === p.id ? null : p.id)}>
              <LevelBadge level={p.level} />
              <div className="flex-1">
                <p className="font-medium" style={{ color: "var(--text-1)" }}>{p.title_ar}</p>
                <p className="text-xs" style={{ color: "var(--text-3)" }}>{p.steps?.length ?? 0} خطوة · {p.slug}</p>
              </div>
              <button onClick={e => { e.stopPropagation(); removePathway(p.id); }} className="p-2 text-red-500"><Trash2 size={16} /></button>
              {expanded === p.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </div>

            {expanded === p.id && (
              <div className="border-t px-4 py-3" style={{ borderColor: "var(--border)" }}>
                {(p.steps ?? []).map((s: any, i: number) => (
                  <div key={s.id} className="flex items-center gap-3 py-2 text-sm">
                    <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                      style={{ background: "var(--brand-light)", color: "var(--brand)" }}>{i + 1}</span>
                    <span style={{ color: "var(--text-2)" }}>{STEP_TYPES.find(t => t.value === s.step_type)?.label}</span>
                    <span className="flex-1" style={{ color: "var(--text-1)" }}>{s.title_ar}</span>
                    <button onClick={() => removeStep(s.id)} className="text-red-400"><Trash2 size={14} /></button>
                  </div>
                ))}
                <button onClick={() => setStepForm({ pathway_id: p.id, step_type: "content", title_ar: "", order_index: (p.steps?.length ?? 0) + 1 })}
                  className="mt-2 text-xs flex items-center gap-1" style={{ color: "var(--brand)" }}>
                  <Plus size={14} /> إضافة خطوة
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Pathway form */}
      {form && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.6)" }}>
          <div className="w-full max-w-md rounded-2xl p-6" style={{ background: "var(--surface-2)" }}>
            <h2 className="font-bold mb-4" style={{ color: "var(--text-1)" }}>مسار تعليمي جديد</h2>
            <div className="space-y-3">
              <input placeholder="slug (مثال: a1-basics)" value={form.slug} onChange={e => setForm((f: any) => ({ ...f, slug: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl text-sm" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)" }} />
              <input placeholder="العنوان بالعربية *" value={form.title_ar} onChange={e => setForm((f: any) => ({ ...f, title_ar: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl text-sm" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)" }} />
              <select value={form.level} onChange={e => setForm((f: any) => ({ ...f, level: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl text-sm" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)" }}>
                {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
              <textarea placeholder="الوصف" value={form.description_ar ?? ""} rows={3} onChange={e => setForm((f: any) => ({ ...f, description_ar: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl text-sm resize-none" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)" }} />
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={savePathway} className="flex-1 py-2 rounded-xl text-sm text-white" style={{ background: "var(--brand)" }}>حفظ</button>
              <button onClick={() => setForm(null)} className="px-4 py-2 text-sm" style={{ color: "var(--text-2)" }}>إلغاء</button>
            </div>
          </div>
        </div>
      )}

      {/* Step form */}
      {stepForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.6)" }}>
          <div className="w-full max-w-md rounded-2xl p-6" style={{ background: "var(--surface-2)" }}>
            <h2 className="font-bold mb-4" style={{ color: "var(--text-1)" }}>إضافة خطوة للمسار</h2>
            <div className="space-y-3">
              <select value={stepForm.step_type} onChange={e => setStepForm((f: any) => ({ ...f, step_type: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl text-sm" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)" }}>
                {STEP_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
              <input placeholder="عنوان الخطوة *" value={stepForm.title_ar} onChange={e => setStepForm((f: any) => ({ ...f, title_ar: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl text-sm" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)" }} />
              {(stepForm.step_type === "content" || stepForm.step_type === "exercise") && (
                <select value={stepForm.content_id ?? ""} onChange={e => setStepForm((f: any) => ({ ...f, content_id: Number(e.target.value) || null }))}
                  className="w-full px-3 py-2 rounded-xl text-sm" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)" }}>
                  <option value="">— اختر محتوى —</option>
                  {contents.map(c => <option key={c.id} value={c.id}>{c.level} · {c.title_ar}</option>)}
                </select>
              )}
              {stepForm.step_type === "scenario" && (
                <select value={stepForm.scenario_id ?? ""} onChange={e => setStepForm((f: any) => ({ ...f, scenario_id: Number(e.target.value) || null }))}
                  className="w-full px-3 py-2 rounded-xl text-sm" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)" }}>
                  <option value="">— اختر سيناريو —</option>
                  {scenarios.map(s => <option key={s.id} value={s.id}>{s.title_ar}</option>)}
                </select>
              )}
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={saveStep} className="flex-1 py-2 rounded-xl text-sm text-white" style={{ background: "var(--brand)" }}>إضافة</button>
              <button onClick={() => setStepForm(null)} className="px-4 py-2 text-sm" style={{ color: "var(--text-2)" }}>إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
