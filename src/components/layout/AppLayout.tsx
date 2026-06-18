"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Home, Map, MessageSquare, TrendingUp, User, BookOpen, Settings } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useAuthStore } from "@/lib/stores/auth";
import { ThemeToggle, LangToggle, LevelBadge } from "@/components/ui";

const NAV = [
  { href: "/home",     icon: Home,          key: "home"      },
  { href: "/learn",    icon: BookOpen,      key: "learn"     },
  { href: "/scenarios",icon: Map,           key: "scenarios" },
  { href: "/progress", icon: TrendingUp,    key: "progress"  },
  { href: "/profile",  icon: User,          key: "profile"   },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { t, dir } = useI18n();
  const { user, loadFromStorage } = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    loadFromStorage().then(() => {
      if (!useAuthStore.getState().user) router.push("/onboarding/login");
    });
  }, []);

  return (
    <div className="min-h-screen flex" dir={dir} style={{ background: "var(--surface)" }}>
      {/* Sidebar — desktop */}
      <aside className="hidden md:flex flex-col w-60 border-e py-6 px-3 sticky top-0 h-screen"
        style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}>
        {/* Logo */}
        <div className="px-3 mb-8">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">🇩🇪</span>
            <div>
              <p className="font-bold text-sm" style={{ color: "var(--text-1)" }}>DeutschMentor</p>
              {user && <LevelBadge level={user.german_level} />}
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1">
          {NAV.map(({ href, icon: Icon, key }) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <Link key={href} href={href}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
                style={{
                  background: active ? "var(--brand-light)" : "transparent",
                  color: active ? "var(--brand)" : "var(--text-2)",
                }}>
                <Icon size={18} />
                {t(key as any)}
              </Link>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="border-t pt-4 px-2 space-y-2" style={{ borderColor: "var(--border)" }}>
          {user?.role === "admin" && (
            <Link href="/admin" className="flex items-center gap-2 px-2 py-2 rounded-xl text-xs font-medium transition-all hover:bg-[var(--surface-3)]"
              style={{ color: "var(--text-2)" }}>
              <Settings size={14} /> لوحة الإدارة
            </Link>
          )}
          <div className="flex items-center justify-between">
            <LangToggle />
            <ThemeToggle />
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col min-h-screen">
        <div className="flex-1 pb-20 md:pb-0">{children}</div>

        {/* Bottom nav — mobile */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 flex border-t z-50"
          style={{ background: "var(--surface-2)", borderColor: "var(--border)" }}>
          {NAV.map(({ href, icon: Icon, key }) => {
            const active = pathname === href;
            return (
              <Link key={href} href={href} className="flex-1 flex flex-col items-center py-3 gap-0.5 transition-colors"
                style={{ color: active ? "var(--brand)" : "var(--text-3)" }}>
                <Icon size={20} />
                <span className="text-xs font-medium">{t(key as any)}</span>
              </Link>
            );
          })}
        </nav>
      </main>
    </div>
  );
}
