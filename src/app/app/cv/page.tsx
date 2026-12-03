"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Download, Plus, Printer, Sparkles, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CVPreview } from "@/components/CVPreview";
import { useApp } from "@/context/AppContext";
import { exportCVToDocx } from "@/lib/exporters";
import { uid } from "@/lib/generator";
import type { AppLocale, CVDocument } from "@/types/bouhout";

function createBlankCV(lang: AppLocale, name: string, email: string): CVDocument {
  const now = new Date().toISOString();
  return {
    id: uid("cv"),
    type: "cv",
    title: lang === "ar" ? `سيرة ذاتية${name ? ` — ${name}` : ""}` : `${name ? `${name} — ` : ""}CV`,
    language: lang,
    fullName: name,
    jobTitle: "",
    email,
    phone: "",
    location: "",
    website: "",
    summary: "",
    education: [{ id: uid("edu"), degree: "", institution: "", period: "", details: "" }],
    experience: [{ id: uid("exp"), role: "", company: "", period: "", bullets: [""] }],
    skills: [],
    languages: [
      { name: lang === "ar" ? "العربية" : "Arabic", level: lang === "ar" ? "اللغة الأم" : "Native" },
      { name: lang === "ar" ? "الفرنسية" : "French", level: lang === "ar" ? "ممتاز" : "Fluent" },
      { name: lang === "ar" ? "الإنجليزية" : "English", level: lang === "ar" ? "ممتاز" : "Fluent" },
    ],
    certifications: [],
    createdAt: now,
    updatedAt: now,
  };
}

function CVStudioInner() {
  const searchParams = useSearchParams();
  const idParam = searchParams.get("id");
  const { locale, t, documents, upsertDocument, settings } = useApp();

  const existing = documents.find(
    (d): d is CVDocument => d.type === "cv" && (idParam ? d.id === idParam : false)
  );

  const [cv, setCv] = useState<CVDocument>(() =>
    existing ?? createBlankCV(locale, settings.fullName, settings.email)
  );
  const [saved, setSaved] = useState(false);


  const updateCV = (patch: Partial<CVDocument>) => {
    const next = { ...cv, ...patch, title: `${(patch.fullName ?? cv.fullName).trim() ? `${(patch.fullName ?? cv.fullName).trim()} — ` : ""}CV` };
    setCv(next);
  };

  const handleSave = () => {
    upsertDocument(cv);
    setSaved(true);
    setTimeout(() => setSaved(false), 1600);
  };

  return (
    <AppShell breadcrumb={t.nav.cvs}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-5">
        {/* Top Action Bar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold">{t.nav.cvs}</h1>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
              {locale === "ar"
                ? "صمّم سيرتك الذاتية مجاناً مع معاينة فورية وتصدير Word وPDF."
                : "Build a clean, ATS-ready CV free with instant Word & PDF export."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCv(createBlankCV(locale, settings.fullName, settings.email))}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium hover:border-[var(--border-strong)]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{locale === "ar" ? "سيرة جديدة" : "New CV"}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium hover:border-[var(--border-strong)]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={() => exportCVToDocx(cv)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium hover:border-[var(--border-strong)]"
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

        {/* Split Editor + Live A4 Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Form Column */}
          <div className="no-print lg:col-span-6 space-y-4">
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">
                  {locale === "ar" ? "المعلومات الشخصية" : "Personal Details"}
                </span>
                <div className="flex gap-1 text-xs">
                  {(["ar", "en", "fr"] as const).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => updateCV({ language: l })}
                      className={`rounded-full px-3 py-1.5 border ${
                        cv.language === l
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
                  value={cv.fullName}
                  onChange={(e) => updateCV({ fullName: e.target.value })}
                  placeholder="Full Name"
                  className="h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
                />
                <input
                  type="text"
                  value={cv.jobTitle}
                  onChange={(e) => updateCV({ jobTitle: e.target.value })}
                  placeholder="Job Title"
                  className="h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
                />
                <input
                  type="email"
                  value={cv.email}
                  onChange={(e) => updateCV({ email: e.target.value })}
                  placeholder="Email"
                  className="h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
                />
                <input
                  type="text"
                  value={cv.phone}
                  onChange={(e) => updateCV({ phone: e.target.value })}
                  placeholder="Phone"
                  className="h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
                />
                <input
                  type="text"
                  value={cv.location}
                  onChange={(e) => updateCV({ location: e.target.value })}
                  placeholder="City, Country"
                  className="h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
                />
                <input
                  type="text"
                  value={cv.website}
                  onChange={(e) => updateCV({ website: e.target.value })}
                  placeholder="Portfolio / LinkedIn"
                  className="h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
                />
              </div>

              <textarea
                value={cv.summary}
                onChange={(e) => updateCV({ summary: e.target.value })}
                rows={3}
                placeholder="Professional Summary"
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-sm"
              />
            </div>

            {/* Education */}
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">
                  {locale === "ar" ? "التكوين الأكاديمي" : "Education"}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateCV({
                      education: [
                        ...cv.education,
                        { id: uid("edu"), degree: "", institution: "", period: "", details: "" },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 -mr-1 text-xs font-medium text-[var(--brand-primary)] transition-colors hover:bg-[var(--brand-soft)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{locale === "ar" ? "إضافة" : "Add"}</span>
                </button>
              </div>
              {cv.education.map((edu, idx) => (
                <div
                  key={edu.id}
                  className="rounded-xl border border-[var(--border-hairline)] p-3 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={edu.degree}
                      onChange={(e) =>
                        updateCV({
                          education: cv.education.map((item, i) =>
                            i === idx ? { ...item, degree: e.target.value } : item
                          ),
                        })
                      }
                      placeholder="Degree"
                      className="h-8 flex-1 rounded-lg border border-[var(--border-hairline)] px-2.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateCV({
                          education: cv.education.filter((_, i) => i !== idx),
                        })
                      }
                      aria-label={t.dashboard.delete}
                      title={t.dashboard.delete}
                      className="p-1.5 text-[var(--ink-muted)] hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={edu.institution}
                      onChange={(e) =>
                        updateCV({
                          education: cv.education.map((item, i) =>
                            i === idx ? { ...item, institution: e.target.value } : item
                          ),
                        })
                      }
                      placeholder="University"
                      className="h-8 rounded-lg border border-[var(--border-hairline)] px-2.5 text-xs"
                    />
                    <input
                      type="text"
                      value={edu.period}
                      onChange={(e) =>
                        updateCV({
                          education: cv.education.map((item, i) =>
                            i === idx ? { ...item, period: e.target.value } : item
                          ),
                        })
                      }
                      placeholder="2023 – 2026"
                      className="h-8 rounded-lg border border-[var(--border-hairline)] px-2.5 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Experience */}
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">
                  {locale === "ar" ? "الخبرات المهنية" : "Experience"}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateCV({
                      experience: [
                        ...cv.experience,
                        { id: uid("exp"), role: "", company: "", period: "", bullets: [""] },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 -mr-1 text-xs font-medium text-[var(--brand-primary)] transition-colors hover:bg-[var(--brand-soft)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{locale === "ar" ? "إضافة" : "Add"}</span>
                </button>
              </div>
              {cv.experience.map((exp, idx) => (
                <div
                  key={exp.id}
                  className="rounded-xl border border-[var(--border-hairline)] p-3 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={exp.role}
                      onChange={(e) =>
                        updateCV({
                          experience: cv.experience.map((item, i) =>
                            i === idx ? { ...item, role: e.target.value } : item
                          ),
                        })
                      }
                      placeholder="Role"
                      className="h-8 flex-1 rounded-lg border border-[var(--border-hairline)] px-2.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateCV({
                          experience: cv.experience.filter((_, i) => i !== idx),
                        })
                      }
                      aria-label={t.dashboard.delete}
                      title={t.dashboard.delete}
                      className="p-1.5 text-[var(--ink-muted)] hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) =>
                        updateCV({
                          experience: cv.experience.map((item, i) =>
                            i === idx ? { ...item, company: e.target.value } : item
                          ),
                        })
                      }
                      placeholder="Company"
                      className="h-8 rounded-lg border border-[var(--border-hairline)] px-2.5 text-xs"
                    />
                    <input
                      type="text"
                      value={exp.period}
                      onChange={(e) =>
                        updateCV({
                          experience: cv.experience.map((item, i) =>
                            i === idx ? { ...item, period: e.target.value } : item
                          ),
                        })
                      }
                      placeholder="Jan 2025 – Present"
                      className="h-8 rounded-lg border border-[var(--border-hairline)] px-2.5 text-xs"
                    />
                  </div>
                  <textarea
                    value={exp.bullets.join("\n")}
                    onChange={(e) =>
                      updateCV({
                        experience: cv.experience.map((item, i) =>
                          i === idx ? { ...item, bullets: e.target.value.split("\n") } : item
                        ),
                      })
                    }
                    rows={2}
                    placeholder="Key achievements (one per line)"
                    className="w-full rounded-lg border border-[var(--border-hairline)] p-2 text-xs"
                  />
                </div>
              ))}
            </div>

            {/* Skills */}
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-2">
              <label htmlFor="cv-skills" className="text-xs font-semibold">
                {locale === "ar" ? "المهارات (مفصولة بفاصلة)" : "Skills (comma-separated)"}
              </label>
              <input
                id="cv-skills"
                type="text"
                value={cv.skills.join(", ")}
                onChange={(e) =>
                  updateCV({
                    skills: e.target.value.split(",").map((s) => s.trim()),
                  })
                }
                className="h-9 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
            </div>
          </div>

          {/* Live A4 CV Preview */}
          <div className="lg:col-span-6 lg:sticky lg:top-20">
            <CVPreview cv={cv} />
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function CVPageKeyed() {
  const idParam = useSearchParams().get("id");
  return <CVStudioInner key={idParam ?? "new"} />;
}

export default function CVPage() {
  return (
    <Suspense fallback={null}>
      <CVPageKeyed />
    </Suspense>
  );
}
