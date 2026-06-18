import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { I18nProvider } from "@/lib/i18n";
import { Toaster } from "react-hot-toast";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "DeutschMentor — تعلم الألمانية بالذكاء الاصطناعي",
  description: "تطبيق تعلم اللغة الألمانية بالذكاء الاصطناعي للناطقين بالعربية",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html suppressHydrationWarning>
      <body suppressHydrationWarning>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <I18nProvider>
            {children}
            <Toaster position="top-center" toastOptions={{ style: { background: "var(--surface-2)", color: "var(--text-1)", border: "1px solid var(--border)" } }} />
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
