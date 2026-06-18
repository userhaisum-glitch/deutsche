"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthStore } from "@/lib/stores/auth";
import {
  LayoutDashboard, BookOpen, Map, MessageSquare, FileText, Users, ArrowLeft,
} from "lucide-react";

const NAV = [
  { href: "/admin", icon: LayoutDashboard, label: "نظرة عامة" },
  { href: "/admin/content", icon: BookOpen, label: "الدروس والمحتوى" },
  { href: "/admin/pathways", icon: Map, label: "المسارات التعليمية" },
  { href: "/admin/scenarios", icon: MessageSquare, label: "السيناريوهات" },
  { href: "/admin/prompts", icon: FileText, label: "برومبتات النقاش" },
  { href: "/admin/users", icon: Users, label: "المستخدمون" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loadFromStorage } = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    loadFromStorage().then(() => {
      const u = useAuthStore.getState().user;
      if (!u) router.push("/onboarding/login");
      else if (u.role !== "admin") router.push("/home");
    });
  }, []);

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--surface)" }}>
        <p style={{ color: "var(--text-2)" }}>جاري التحقق...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex" dir="rtl" style={{ background: "var(--surface)" }}>
      <aside className="w-56 border-e shrink-0 py-6 px-3 sticky top-0 h-screen"
        style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}>
        <div className="px-3 mb-6">
          <p className="font-bold text-sm" style={{ color: "var(--text-1)" }}>🛠️ لوحة الإدارة</p>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-3)" }}>DeutschMentor Admin</p>
        </div>
        <nav className="space-y-1">
          {NAV.map(({ href, icon: Icon, label }) => {
            const active = pathname === href || (href !== "/admin" && pathname.startsWith(href));
            return (
              <Link key={href} href={href}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-all"
                style={{
                  background: active ? "var(--brand-light)" : "transparent",
                  color: active ? "var(--brand)" : "var(--text-2)",
                }}>
                <Icon size={16} /> {label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-6 px-3">
          <Link href="/home" className="flex items-center gap-2 text-xs" style={{ color: "var(--text-3)" }}>
            <ArrowLeft size={14} /> العودة للتطبيق
          </Link>
        </div>
      </aside>
      <main className="flex-1 p-6 overflow-auto">{children}</main>
    </div>
  );
}
