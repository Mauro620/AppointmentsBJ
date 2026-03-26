import type { Metadata } from "next";
import { Nunito, Red_Hat_Display } from "next/font/google";

import { BottomNavigation } from "@/src/components/ui/BottomNavigation";
import "./globals.css";

const display = Red_Hat_Display({
  variable: "--font-display",
  subsets: ["latin"],
});

const body = Nunito({
  variable: "--font-body",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KIBO Appointments",
  description: "Sistema de gestion de citas de entrega",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-screen bg-slate-100 font-[var(--font-body)] text-slate-900 antialiased">
        <div className="pb-28 md:pb-32">{children}</div>
        <BottomNavigation />
      </body>
    </html>
  );
}
