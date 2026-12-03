"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Download, Printer } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useApp } from "@/context/AppContext";
import { exportAdminToDocx } from "@/lib/exporters";
import { createAdminTemplate, uid } from "@/lib/generator";
import type { AdminDocument, AdminTemplateKey } from "@/types/bouhout";

const TEMPLATE_LIST: { key: AdminTemplateKey; ar: string; en: string; fr: string }[] = [
  { key: "handwritten-request", ar: "طلب خطي عام", en: "Formal Request Letter", fr: "Demande manuscrite" },
  { key: "enrollment-certificate", ar: "طلب شهادة مدرسية", en: "Enrollment Certificate", fr: "Certificat de scolarité" },
  { key: "internship-request", ar: "طلب تربص ميداني", en: "Internship Request", fr: "Demande de stage" },
  { key: "internship-report-cover", ar: "إيداع تقرير تربص", en: "Internship Report Deposit", fr: "Dépôt rapport de stage" },
  { key: "academic-leave", ar: "طلب عطلة أكاديمية", en: "Academic Leave Request", fr: "Congé académique" },
  { key: "motivation-letter", ar: "رسالة تحفيزية", en: "Motivation Letter", fr: "Lettre de motivation" },
];

function AdminDocsInner() {
  const searchParams = useSearchParams();
  const idParam = searchParams.get("id");
  const { locale, t, documents, upsertDocument, settings } = useApp();

  const [doc, setDoc] = useState<AdminDocument>(() => {
    const existing = documents.find(
      (d): d is AdminDocument => d.type === "admin" && d.id === idParam
    );
    if (existing) return existing;
    const now = new Date().toISOString();
    return {
      id: uid("admin"),
      ...createAdminTemplate("internship-request", locale, settings.fullName),
      createdAt: now,
      updatedAt: now,
    };
  });
  const [saved, setSaved] = useState(false);

  const applyTemplate = (key: AdminTemplateKey) => {
    const now = new Date().toISOString();
    setDoc({
      id: doc.id,
      ...createAdminTemplate(key, doc.language, doc.senderName),
      createdAt: doc.createdAt,
      updatedAt: now,
    });
  };

  const handleSave = () => {
    upsertDocument(doc);
    setSaved(true);
    setTimeout(() => setSaved(false), 1600);
  };

  const isRtl = doc.language === "ar";

  return (
    <AppShell breadcrumb={t.nav.adminDocs}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-5">
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold">{t.nav.adminDocs}</h1>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
              {locale === "ar"
                ? "نماذج وثائق ورسائل جامعية وإدارية جزائرية جاهزة للتعديل والتصدير مجاناً."
                : "Ready-to-use Algerian academic & administrative letter templates with Word and PDF export."}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={() => exportAdminToDocx(doc)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Word (.docx)</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-primary)] text-white px-4 py-1.5 text-xs font-semibold"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{saved ? t.editor.saved : t.editor.saveFinish}</span>
            </button>
          </div>
        </div>

        {/* Template Picker */}
        <div className="no-print flex flex-wrap gap-2">
          {TEMPLATE_LIST.map((tpl) => (
            <button
              key={tpl.key}
              type="button"
              onClick={() => applyTemplate(tpl.key)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                doc.templateKey === tpl.key
                  ? "border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
              }`}
            >
              {tpl[locale]}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Form */}
          <div className="no-print lg:col-span-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
            <div className="flex justify-between items-center pb-1">
              <span className="text-xs font-semibold">
                {locale === "ar" ? "بيانات الوثيقة" : "Letter Fields"}
              </span>
              <div className="flex gap-1 text-xs">
                {(["ar", "en", "fr"] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() =>
                      setDoc({
                        ...doc,
                        ...createAdminTemplate(doc.templateKey, l, doc.senderName),
                      })
                    }
                    className={`rounded-full px-3 py-1.5 border ${
                      doc.language === l
                        ? "border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)] font-semibold"
                        : "border-[var(--border-hairline)]"
                    }`}
                  >
                    {l.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={doc.senderName}
                onChange={(e) => setDoc({ ...doc, senderName: e.target.value })}
                placeholder="Sender Name"
                className="h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
              <input
                type="text"
                value={doc.senderIdNumber}
                onChange={(e) => setDoc({ ...doc, senderIdNumber: e.target.value })}
                placeholder="Registration ID"
                className="h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-mono-code"
              />
              <input
                type="text"
                value={doc.senderRole}
                onChange={(e) => setDoc({ ...doc, senderRole: e.target.value })}
                placeholder="Level / Role"
                className="h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
              <input
                type="text"
                value={doc.city}
                onChange={(e) => setDoc({ ...doc, city: e.target.value })}
                placeholder="City"
                className="h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
              <input
                type="text"
                value={doc.recipientTitle}
                onChange={(e) => setDoc({ ...doc, recipientTitle: e.target.value })}
                placeholder="Recipient"
                className="h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
              <input
                type="text"
                value={doc.institution}
                onChange={(e) => setDoc({ ...doc, institution: e.target.value })}
                placeholder="University / Company"
                className="h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
            </div>

            <input
              type="text"
              value={doc.subject}
              onChange={(e) => setDoc({ ...doc, subject: e.target.value })}
              placeholder="Subject"
              className="h-9 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-medium"
            />

            <textarea
              aria-label={locale === "ar" ? "نص الوثيقة" : "Document body"}
              value={doc.bodyParagraphs.join("\n\n")}
              onChange={(e) =>
                setDoc({ ...doc, bodyParagraphs: e.target.value.split(/\n{2,}/) })
              }
              rows={8}
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed"
            />

            <input
              type="text"
              value={doc.attachments.join("، ")}
              onChange={(e) =>
                setDoc({
                  ...doc,
                  attachments: e.target.value.split(/[،,]/).map((s) => s.trim()),
                })
              }
              placeholder="Attachments (comma-separated)"
              className="h-9 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs"
            />
          </div>

          {/* A4 Letter Preview */}
          <div className="lg:col-span-7">
            <div
              dir={isRtl ? "rtl" : "ltr"}
              className="aspect-[210/297] w-full bg-white text-[#16171C] rounded-[10px] border border-[rgba(22,23,28,0.1)] a4-shadow p-10 sm:p-14 flex flex-col justify-between font-academic print-only-container"
            >
              <div className="space-y-6">
                <div className="flex items-start justify-between gap-4 text-sm">
                  <div>
                    <p className="font-bold">{doc.senderName}</p>
                    <p className="text-[#525560]">{doc.senderRole}</p>
                    <p className="text-xs font-mono-code text-[#71717A]">
                      {doc.senderIdNumber}
                    </p>
                  </div>
                  <div className="text-end text-sm text-[#525560]">
                    <p>
                      {doc.city}، {doc.dateStr}
                    </p>
                  </div>
                </div>

                <div className="text-center py-3 border-y border-[#E2E4E9]">
                  <p className="font-bold text-base">
                    {isRtl ? "إلى: " : "To: "}
                    {doc.recipientTitle}
                  </p>
                  <p className="text-sm text-[#525560]">{doc.institution}</p>
                </div>

                <p className="font-bold text-base">
                  <span className="underline underline-offset-4">
                    {isRtl ? "الموضوع:" : doc.language === "fr" ? "Objet :" : "Subject:"}
                  </span>{" "}
                  {doc.subject}
                </p>

                <div className="space-y-4 text-[15.5px] leading-[1.95] text-justify text-[#27272A]">
                  {doc.bodyParagraphs.filter(Boolean).map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>

                {doc.attachments.filter(Boolean).length > 0 && (
                  <div className="pt-2 text-xs text-[#525560]">
                    <p className="font-bold text-[#16171C] mb-1">
                      {isRtl ? "المرفقات:" : doc.language === "fr" ? "Pièces jointes :" : "Attachments:"}
                    </p>
                    <ul className="list-disc ps-5 space-y-0.5">
                      {doc.attachments.filter(Boolean).map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="pt-8 text-end">
                <p className="font-bold text-sm">
                  {isRtl ? "إمضاء المعني:" : doc.language === "fr" ? "Signature :" : "Signature:"}
                </p>
                <p className="text-xs text-[#71717A] mt-4">{doc.senderName}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function AdminDocsPageKeyed() {
  const idParam = useSearchParams().get("id");
  return <AdminDocsInner key={idParam ?? "new"} />;
}

export default function AdminDocsPage() {
  return (
    <Suspense fallback={null}>
      <AdminDocsPageKeyed />
    </Suspense>
  );
}
