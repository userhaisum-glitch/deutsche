"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Users, MessageSquare, DollarSign, TrendingUp } from "lucide-react";

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    api.admin.stats().then(setStats).catch(() => {});
  }, []);

  const cards = stats ? [
    { icon: Users, label: "المستخدمون", value: stats.total_users, color: "text-blue-500" },
    { icon: MessageSquare, label: "الجلسات", value: stats.total_sessions, color: "text-teal-500" },
    { icon: DollarSign, label: "الإيرادات", value: `$${stats.total_revenue}`, color: "text-green-500" },
    { icon: TrendingUp, label: "معدل التحويل", value: `${stats.conversion_rate}%`, color: "text-purple-500" },
  ] : [];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2" style={{ color: "var(--text-1)" }}>نظرة عامة</h1>
      <p className="text-sm mb-6" style={{ color: "var(--text-2)" }}>
        إدارة الدروس والمسارات وبرومبتات النقاش من القائمة الجانبية
      </p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="card p-5">
            <Icon size={22} className={`mb-2 ${color}`} />
            <p className="text-2xl font-bold" style={{ color: "var(--text-1)" }}>{value}</p>
            <p className="text-xs" style={{ color: "var(--text-2)" }}>{label}</p>
          </div>
        ))}
      </div>

      <div className="card p-6">
        <h2 className="font-semibold mb-3" style={{ color: "var(--text-1)" }}>🚀 البدء السريع</h2>
        <ol className="space-y-2 text-sm list-decimal list-inside" style={{ color: "var(--text-2)" }}>
          <li>أنشئ <strong>مساراً تعليمياً</strong> لكل مستوى (A1, A2...) من قسم المسارات</li>
          <li>أضف <strong>دروساً وتمارين</strong> من قسم المحتوى واربطها بالمسار</li>
          <li>خصّص <strong>برومبتات النقاش</strong> لكل سيناريو ومستوى</li>
          <li>أضف <strong>سيناريوهات</strong> محادثة جديدة حسب الحاجة</li>
        </ol>
      </div>
    </div>
  );
}
