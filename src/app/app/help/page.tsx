"use client";

import React from "react";
import Link from "next/link";
import { BookOpen, FileCheck2, Presentation, Sparkles, UserCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useApp } from "@/context/AppContext";

export default function HelpPage() {
  const { locale, t } = useApp();
  const isAr = locale === "ar";

  const cards = [
    {
      icon: BookOpen,
      href: "/app/research/new",
      title: isAr ? "1. البحوث الجامعية (Word وPDF)" : "1. Research Papers (Word & PDF)",
      body: isAr
        ? "اختر العنوان واللغة (العربية/الإنجليزية/الفرنسية) والجامعة الجزائرية أو ارفع شعارك المخصص، ثم راجع الخطة المكونة من مقدمة ومباحث ومطالب وخاتمة ومراجع APA أو تقليدية وصدّر فوراً."
        : "Pick your topic, language (AR/EN/FR), and Algerian university crest, customize the structured outline, edit sections, and export to .docx or print-ready PDF.",
    },
    {
      icon: UserCheck,
      href: "/app/cv",
      title: isAr ? "2. السيرة الذاتية الاحترافية" : "2. ATS-Friendly CV Builder",
      body: isAr
        ? "املأ المعلومات الشخصية والتكوين والخبرة والمهارات مع معاينة A4 فورية وتنزيل ملف Word أو PDF."
        : "Build a crisp, clean CV with real-time A4 preview and instant Word (.docx) or PDF download.",
    },
    {
      icon: Presentation,
      href: "/app/presentations",
      title: isAr ? "3. العروض التقديمية (PowerPoint .pptx)" : "3. Presentations (.pptx)",
      body: isAr
        ? "حوّل أي بحث أنشأته إلى عرض شرائح بضغطة زر أو صمم عرضاً جديداً وشغّله بملء الشاشة أو نزّله بصيغة .pptx."
        : "Convert any saved research paper into structured slides in one click, present fullscreen, or export a real .pptx PowerPoint file.",
    },
    {
      icon: FileCheck2,
      href: "/app/admin-docs",
      title: isAr ? "4. الوثائق الإدارية" : "4. Administrative Documents",
      body: isAr
        ? "قوالب جاهزة للطلب الخطي، طلب الشهادة المدرسية، طلب التربص الميداني، العطلة الأكاديمية والرسالة التحفيزية."
        : "Ready templates for internship requests, formal letters, enrollment certificates, and motivation letters.",
    },
  ];

  return (
    <AppShell breadcrumb={t.nav.help}>
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--free-badge-border)] bg-[var(--free-badge-bg)] px-3 py-1 text-xs font-medium text-[var(--free-badge-ink)]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t.freeBadge}</span>
          </div>
          <h1 className="text-2xl font-semibold">
            {isAr ? "دليل استخدام منصة bouhouth dz" : "bouhouth dz Guide"}
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            {isAr
              ? "كل الأدوات تعمل مجاناً بالكامل في متصفحك مع حفظ محلي ونسخ احتياطي JSON وتصدير مباشر لصيغ Word وPowerPoint وPDF."
              : "All tools run 100% free in your browser with local storage, JSON backups, and native Word/PowerPoint/PDF exports."}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <Link
                key={c.href}
                href={c.href}
                className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-2.5 hover:border-[var(--border-strong)] transition-colors"
              >
                <div className="h-8 w-8 rounded-lg bg-[var(--brand-soft)] text-[var(--brand-primary)] flex items-center justify-center">
                  <Icon className="h-4 w-4" />
                </div>
                <h2 className="text-sm font-semibold">{c.title}</h2>
                <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                  {c.body}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
