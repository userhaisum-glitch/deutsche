"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { LevelBadge } from "@/components/ui";
import { Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

export default function AdminScenariosPage() {
  const [items, setItems] = useState<any[]>([]);
  const [form, setForm] = useState<any>(null);

  function load() { api.admin.scenarios.list().then(setItems).catch(() => {}); }
  useEffect(() => { load(); }, []);

  async function save() {
    try {
      if (form.id) await api.admin.scenarios.update(form.id, form);
      else await api.admin.scenarios.create(form);
      toast.success("تم الحفظ");
      setForm(null);
      load();
    } catch (e: any) { toast.error(e.message); }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text-1)" }}>السيناريوهات</h1>
          <p className="text-sm" style={{ color: "var(--text-2)" }}>إدارة سيناريوهات المحادثة التفاعلية</p>
        </div>
        <button onClick={() => setForm({ slug: "", title_ar: "", title_de: "", description_ar: "", icon: "💬", min_level: "A1", order_index: 0, is_premium: false })}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white" style={{ background: "var(--brand)" }}>
          <Plus size={16} /> سيناريو جديد
        </button>
      </div>

      <div className="space-y-2">
        {items.map(s => (
          <div key={s.id} className="card p-4 flex items-center gap-3">
            <span className="text-2xl">{s.icon ?? "💬"}</span>
            <div className="flex-1">
              <p className="font-medium text-sm" style={{ color: "var(--text-1)" }}>{s.title_ar}</p>
              <div className="flex items-center gap-2 mt-1">
                <LevelBadge level={s.min_level} />
                <span className="text-xs" style={{ color: "var(--text-3)" }}>{s.slug}</span>
              </div>
            </div>
            <button onClick={() => setForm(s)} className="text-xs px-3 py-1 rounded-lg" style={{ background: "var(--surface-3)", color: "var(--text-2)" }}>تعديل</button>
            <button onClick={async () => { await api.admin.scenarios.delete(s.id); load(); }} className="text-red-500"><Trash2 size={16} /></button>
          </div>
        ))}
      </div>

      {form && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.6)" }}>
          <div className="w-full max-w-md rounded-2xl p-6 space-y-3" style={{ background: "var(--surface-2)" }}>
            <h2 className="font-bold" style={{ color: "var(--text-1)" }}>{form.id ? "تعديل" : "سيناريو جديد"}</h2>
            {[["slug","Slug"],["title_ar","العنوان AR"],["title_de","العنوان DE"],["description_ar","الوصف"],["icon","أيقونة"]].map(([k,l]) => (
              <input key={k} placeholder={l} value={form[k] ?? ""} onChange={e => setForm((f: any) => ({ ...f, [k]: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl text-sm" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)" }} />
            ))}
            <select value={form.min_level} onChange={e => setForm((f: any) => ({ ...f, min_level: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl text-sm" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)" }}>
              {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
            <div className="flex gap-3">
              <button onClick={save} className="flex-1 py-2 rounded-xl text-sm text-white" style={{ background: "var(--brand)" }}>حفظ</button>
              <button onClick={() => setForm(null)} className="px-4 text-sm" style={{ color: "var(--text-2)" }}>إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
