import type { Metadata } from "next";
import {
  Plus_Jakarta_Sans,
  IBM_Plex_Sans_Arabic,
  Amiri,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans-latin",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-sans-arabic",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
});

const amiri = Amiri({
  variable: "--font-serif-arabic",
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "bouhouth dz — منصة توليد البحوث الجامعية بالذكاء الاصطناعي",
  description:
    "منصة bouhouth dz لإنشاء البحوث الجامعية بالذكاء الاصطناعي مع مراجع من مصادر حقيقية، إضافة إلى السير الذاتية والعروض التقديمية والوثائق الإدارية، مع التصدير إلى Word وPowerPoint وPDF.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${ibmPlexArabic.variable} ${amiri.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[var(--bg-canvas)] text-[var(--ink-primary)] font-sans">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
