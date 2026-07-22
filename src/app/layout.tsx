import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AppShell } from "@/components/app/app-shell";
import { ToastProvider } from "@/components/app/toast-provider";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Job Mailer",
  description: "Send and track professional job application emails."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ToastProvider>
          <AppShell>{children}</AppShell>
        </ToastProvider>
      </body>
    </html>
  );
}
