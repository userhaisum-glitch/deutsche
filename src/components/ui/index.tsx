"use client";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon, Globe } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

// ── ThemeToggle ───────────────────────────────────────────────────────
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const btnClass = cn(
    "p-2 rounded-lg hover:bg-[var(--surface-3)] transition-colors text-[var(--text-2)]",
    className,
  );

  if (!mounted) {
    return (
      <button className={btnClass} aria-label="toggle theme" type="button">
        <span className="inline-block w-[18px] h-[18px]" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className={btnClass}
      aria-label="toggle theme"
    >
      {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

// ── LangToggle ────────────────────────────────────────────────────────
export function LangToggle({ className }: { className?: string }) {
  const { locale, setLocale } = useI18n();
  const next: Record<string, any> = { ar: "de", de: "en", en: "ar" };
  return (
    <button
      onClick={() => setLocale(next[locale])}
      className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-[var(--surface-3)] transition-colors text-[var(--text-2)] text-sm font-medium", className)}
    >
      <Globe size={15} />
      {locale.toUpperCase()}
    </button>
  );
}

// ── Spinner ───────────────────────────────────────────────────────────
export function Spinner({ size = 20 }: { size?: number }) {
  return (
    <div
      role="status"
      aria-label="loading"
      className="animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--brand)] shrink-0"
      style={{ width: size, height: size }}
    />
  );
}

// ── ProgressBar ───────────────────────────────────────────────────────
export function ProgressBar({ value, max = 100, color = "bg-brand-500", className }: {
  value: number; max?: number; color?: string; className?: string;
}) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className={cn("h-2 rounded-full overflow-hidden bg-[var(--border)]", className)}>
      <div className={cn("h-full rounded-full transition-all duration-500", color)} style={{ width: `${pct}%` }} />
    </div>
  );
}

// ── Badge ─────────────────────────────────────────────────────────────
export function Badge({ children, variant = "default" }: { children: React.ReactNode; variant?: "default" | "premium" | "success" | "warning" }) {
  const cls = {
    default:  "bg-[var(--surface-3)] text-[var(--text-2)]",
    premium:  "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400",
    success:  "bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400",
    warning:  "bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400",
  };
  return <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full", cls[variant])}>{children}</span>;
}

// ── LevelBadge ────────────────────────────────────────────────────────
export function LevelBadge({ level }: { level: string }) {
  const colors: Record<string, string> = {
    A1: "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300",
    A2: "bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400",
    B1: "bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-400",
    B2: "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400",
    C1: "bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-400",
    C2: "bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400",
  };
  return <span className={cn("text-xs font-bold px-2.5 py-1 rounded-lg", colors[level] || colors.A1)}>{level}</span>;
}
