"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { LevelBadge } from "@/components/ui";
import { Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

const LEVELS = ["", "A1", "A2", "B1", "B2", "C1", "C2"];

export default function AdminPromptsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [scenarios, setScenarios] = useState<any[]>([]);
  const [form, setForm] = useState<any>(null);

  function load() {
    api.admin.prompts.list().then(setItems).catch(() => {});
    api.admin.scenarios.list().then(setScenarios).catch(() => {});
  }
  useEffect(() => { load(); }, []);

  async function save() {
    if (!form?.name || !form?.scenario_prompt) return toast.error("الاسم والبرومبت مطلوبان");
    try {
      if (form.id) await api.admin.prompts.update(form.id, form);
      else await api.admin.prompts.create(form);
      toast.success("تم الحفظ");
      setForm(null);
      load();
    } catch (e: any) { toast.error(e.message); }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text-1)" }}>برومبتات النقاش</h1>
          <p className="text-sm" style={{ color: "var(--text-2)" }}>
            خصّص كيف يتحدث مينتور في كل سيناريو ومستوى — الأولوية: سيناريو+مستوى → سيناريو → مستوى → الافتراضي
          </p>
        </div>
        <button onClick={() => setForm({ name: "", scenario_slug: "", level: "", scenario_prompt: "", correction_prompt: "" })}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white" style={{ background: "var(--brand)" }}>
          <Plus size={16} /> برومبت جديد
        </button>
      </div>

      {items.length === 0 && (
        <div className="card p-8 text-center mb-4" style={{ color: "var(--text-2)" }}>
          لا توجد برومبتات مخصصة — يستخدم النظام البرومبتات الافتراضية المدمجة
        </div>
      )}

      <div className="space-y-2 mb-6">
        {items.map(p => (
          <div key={p.id} className="card p-4">
            <div className="flex items-center gap-2 mb-2">
              <p className="font-medium text-sm flex-1" style={{ color: "var(--text-1)" }}>{p.name}</p>
              {p.level && <LevelBadge level={p.level} />}
              {p.scenario_slug && <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--surface-3)", color: "var(--text-2)" }}>{p.scenario_slug}</span>}
              <button onClick={() => setForm(p)} className="text-xs px-2 py-1 rounded" style={{ color: "var(--brand)" }}>تعديل</button>
              <button onClick={async () => { await api.admin.prompts.delete(p.id); load(); }} className="text-red-500"><Trash2 size={14} /></button>
            </div>
            <p className="text-xs line-clamp-2" style={{ color: "var(--text-3)" }}>{p.scenario_prompt}</p>
          </div>
        ))}
      </div>

      {form && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.6)" }}>
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl p-6" style={{ background: "var(--surface-2)" }}>
            <h2 className="font-bold mb-4" style={{ color: "var(--text-1)" }}>{form.id ? "تعديل البرومبت" : "برومبت جديد"}</h2>
            <div className="space-y-3">
              <input placeholder="اسم البرومبت *" value={form.name} onChange={e => setForm((f: any) => ({ ...f, name: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl text-sm" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)" }} />
              <div className="grid grid-cols-2 gap-3">
                <select value={form.scenario_slug ?? ""} onChange={e => setForm((f: any) => ({ ...f, scenario_slug: e.target.value || null }))}
                  className="px-3 py-2 rounded-xl text-sm" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)" }}>
                  <option value="">كل السيناريوهات</option>
                  {scenarios.map(s => <option key={s.slug} value={s.slug}>{s.title_ar}</option>)}
                </select>
                <select value={form.level ?? ""} onChange={e => setForm((f: any) => ({ ...f, level: e.target.value || null }))}
                  className="px-3 py-2 rounded-xl text-sm" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)" }}>
                  {LEVELS.map(l => <option key={l} value={l}>{l || "كل المستويات"}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs mb-1 block" style={{ color: "var(--text-2)" }}>شخصية المعلم (اختياري — اتركه فارغاً للافتراضي)</label>
                <textarea value={form.base_persona ?? ""} rows={3} onChange={e => setForm((f: any) => ({ ...f, base_persona: e.target.value || null }))}
                  className="w-full px-3 py-2 rounded-xl text-sm resize-none" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)" }} />
              </div>
              <div>
                <label className="text-xs mb-1 block" style={{ color: "var(--text-2)" }}>برومبت السيناريو *</label>
                <textarea value={form.scenario_prompt} rows={6} onChange={e => setForm((f: any) => ({ ...f, scenario_prompt: e.target.value }))}
                  placeholder="صف دور المعلم، المفردات المطلوبة، أسلوب المحادثة..."
                  className="w-full px-3 py-2 rounded-xl text-sm resize-none" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)" }} />
              </div>
              <div>
                <label className="text-xs mb-1 block" style={{ color: "var(--text-2)" }}>برومبت التصحيح (اختياري)</label>
                <textarea value={form.correction_prompt ?? ""} rows={3} onChange={e => setForm((f: any) => ({ ...f, correction_prompt: e.target.value || null }))}
                  className="w-full px-3 py-2 rounded-xl text-sm resize-none" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)" }} />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={save} className="flex-1 py-2 rounded-xl text-sm text-white" style={{ background: "var(--brand)" }}>حفظ</button>
              <button onClick={() => setForm(null)} className="px-4 text-sm" style={{ color: "var(--text-2)" }}>إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
