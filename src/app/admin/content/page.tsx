"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { LevelBadge } from "@/components/ui";
import { Plus, Trash2, Edit2 } from "lucide-react";
import toast from "react-hot-toast";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const TYPES = [
  { value: "lesson", label: "درس" },
  { value: "vocabulary", label: "مفردات" },
  { value: "story", label: "قصة" },
  { value: "exercise", label: "تمرين/اختبار" },
  { value: "interview", label: "مقابلة" },
  { value: "grammar", label: "قواعد" },
];

const EMPTY = {
  type: "lesson", level: "A1", title_ar: "", title_de: "", description: "",
  body: '{"sections":[{"heading":"","text":"","examples":[]}]}',
  order_index: 0, is_premium: false,
};

export default function AdminContentPage() {
  const [items, setItems] = useState<any[]>([]);
  const [filter, setFilter] = useState({ level: "", type: "" });
  const [form, setForm] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  function load() {
    api.admin.content.list({
      level: filter.level || undefined,
      type: filter.type || undefined,
    }).then(setItems).catch(() => toast.error("فشل تحميل المحتوى"));
  }

  useEffect(() => { load(); }, [filter]);

  async function save() {
    if (!form) return;
    setLoading(true);
    try {
      let body: any;
      try { body = JSON.parse(form.body); } catch { toast.error("JSON غير صالح في body"); return; }
      const data = { ...form, body };
      if (form.id) await api.admin.content.update(form.id, data);
      else await api.admin.content.create(data);
      toast.success("تم الحفظ");
      setForm(null);
      load();
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  }

  async function remove(id: number) {
    if (!confirm("حذف هذا المحتوى؟")) return;
    await api.admin.content.delete(id);
    toast.success("تم الحذف");
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text-1)" }}>الدروس والمحتوى</h1>
          <p className="text-sm" style={{ color: "var(--text-2)" }}>أضف دروساً، مفردات، تمارين واختبارات لكل مستوى</p>
        </div>
        <button onClick={() => setForm({ ...EMPTY })} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white"
          style={{ background: "var(--brand)" }}>
          <Plus size={16} /> إضافة محتوى
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-4">
        <select value={filter.level} onChange={e => setFilter(f => ({ ...f, level: e.target.value }))}
          className="px-3 py-2 rounded-xl text-sm" style={{ background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text-1)" }}>
          <option value="">كل المستويات</option>
          {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
        <select value={filter.type} onChange={e => setFilter(f => ({ ...f, type: e.target.value }))}
          className="px-3 py-2 rounded-xl text-sm" style={{ background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text-1)" }}>
          <option value="">كل الأنواع</option>
          {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
      </div>

      {/* List */}
      <div className="space-y-2 mb-6">
        {items.length === 0 && (
          <div className="card p-8 text-center" style={{ color: "var(--text-2)" }}>
            لا يوجد محتوى بعد — ابدأ بإضافة درس A1
          </div>
        )}
        {items.map(item => (
          <div key={item.id} className="card p-4 flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <LevelBadge level={item.level} />
                <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--surface-3)", color: "var(--text-2)" }}>
                  {TYPES.find(t => t.value === item.type)?.label ?? item.type}
                </span>
                {item.is_premium && <span className="text-xs text-amber-500">Premium</span>}
              </div>
              <p className="font-medium text-sm truncate" style={{ color: "var(--text-1)" }}>{item.title_ar}</p>
              {item.title_de && <p className="text-xs truncate" style={{ color: "var(--text-3)" }}>{item.title_de}</p>}
            </div>
            <button onClick={() => setForm({ ...item, body: JSON.stringify(item.body, null, 2) })}
              className="p-2 rounded-lg" style={{ color: "var(--text-2)" }}><Edit2 size={16} /></button>
            <button onClick={() => remove(item.id)} className="p-2 rounded-lg text-red-500"><Trash2 size={16} /></button>
          </div>
        ))}
      </div>

      {/* Form modal */}
      {form && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.6)" }}>
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl p-6" style={{ background: "var(--surface-2)" }}>
            <h2 className="font-bold text-lg mb-4" style={{ color: "var(--text-1)" }}>
              {form.id ? "تعديل المحتوى" : "إضافة محتوى جديد"}
            </h2>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs mb-1 block" style={{ color: "var(--text-2)" }}>النوع</label>
                  <select value={form.type} onChange={e => setForm((f: any) => ({ ...f, type: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl text-sm" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)" }}>
                    {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs mb-1 block" style={{ color: "var(--text-2)" }}>المستوى</label>
                  <select value={form.level} onChange={e => setForm((f: any) => ({ ...f, level: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl text-sm" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)" }}>
                    {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
              </div>
              <input placeholder="العنوان بالعربية *" value={form.title_ar}
                onChange={e => setForm((f: any) => ({ ...f, title_ar: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl text-sm" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)" }} />
              <input placeholder="العنوان بالألمانية" value={form.title_de ?? ""}
                onChange={e => setForm((f: any) => ({ ...f, title_de: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl text-sm" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)" }} />
              <textarea placeholder="الوصف" value={form.description ?? ""} rows={2}
                onChange={e => setForm((f: any) => ({ ...f, description: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl text-sm resize-none" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)" }} />
              <div>
                <label className="text-xs mb-1 block" style={{ color: "var(--text-2)" }}>المحتوى (JSON)</label>
                <textarea value={form.body} rows={8} onChange={e => setForm((f: any) => ({ ...f, body: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl text-xs font-mono resize-none" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)" }} />
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-sm" style={{ color: "var(--text-2)" }}>
                  <input type="checkbox" checked={form.is_premium} onChange={e => setForm((f: any) => ({ ...f, is_premium: e.target.checked }))} />
                  Premium
                </label>
                <input type="number" placeholder="الترتيب" value={form.order_index}
                  onChange={e => setForm((f: any) => ({ ...f, order_index: Number(e.target.value) }))}
                  className="w-24 px-3 py-2 rounded-xl text-sm" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-1)" }} />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={save} disabled={loading || !form.title_ar}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white disabled:opacity-40"
                style={{ background: "var(--brand)" }}>
                {loading ? "جاري الحفظ..." : "حفظ"}
              </button>
              <button onClick={() => setForm(null)} className="px-4 py-2.5 rounded-xl text-sm" style={{ color: "var(--text-2)" }}>إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
