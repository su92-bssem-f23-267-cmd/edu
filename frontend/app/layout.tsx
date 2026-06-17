import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import AppShell from "../components/layout/app-shell";
import QueryProvider from "../components/layout/query-provider";
import ThemeProvider from "../components/layout/theme-provider";
import { Toaster } from "sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "EduPulse | Premium Tuition & School Institute Management System",
  description: "Experience the next-generation School & Tuition Institute Management SaaS. Streamline scheduling, user roles, exams, grading, and parent communications in one elegant interface.",
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
  },
  openGraph: {
    title: "EduPulse | Premium Tuition & School Institute Management System",
    description: "Experience the next-generation School & Tuition Institute Management SaaS.",
    url: "https://edupulse-institute.com",
    siteName: "EduPulse",
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased font-scale-100`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 antialiased selection:bg-blue-500/30">
        <QueryProvider>
          <ThemeProvider>
            <AppShell>
              {children}
            </AppShell>
            <Toaster position="top-right" richColors theme="system" />
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
