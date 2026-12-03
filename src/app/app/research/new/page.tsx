"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ResearchCoverPage } from "@/components/ResearchCoverPage";
import { useApp } from "@/context/AppContext";
import { ALGERIAN_UNIVERSITIES } from "@/data/universities";
import {
  AiError,
  aiPlan,
  aiSection,
  describeAiError,
  mergeReferences,
  runPool,
  webSourcesToReferences,
} from "@/lib/ai-client";
import { generateResearchPlan, uid } from "@/lib/generator";
import type {
  AppLocale,
  CitationStyle,
  ResearchDepth,
  ResearchDocument,
  ResearchSection,
} from "@/types/bouhout";

export default function NewResearchPage() {
  const router = useRouter();
  const { locale, t, settings, upsertDocument } = useApp();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPlanning, setIsPlanning] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [genError, setGenError] = useState<string | null>(null);
  const [titleError, setTitleError] = useState(false);
  const planToken = useRef(0);
  const lastPlanKey = useRef("");

  const [title, setTitle] = useState("");
  const [field, setField] = useState("");
  const [language, setLanguage] = useState<AppLocale>(locale);
  const [depth, setDepth] = useState<ResearchDepth>("standard");
  const [citationStyle, setCitationStyle] = useState<CitationStyle>("apa");

  const [universityId, setUniversityId] = useState(settings.defaultUniversityId || "tipaza");
  const [customUniversity, setCustomUniversity] = useState("");
  const [customLogoDataUrl, setCustomLogoDataUrl] = useState<string | undefined>(undefined);
  const [faculty, setFaculty] = useState(settings.defaultFaculty || "");
  const [department, setDepartment] = useState("");
  const [course, setCourse] = useState("");
  const [supervisor, setSupervisor] = useState("");
  const [students, setStudents] = useState<string[]>([settings.fullName || ""]);
  const [academicYear, setAcademicYear] = useState(settings.defaultAcademicYear);
  const [ministryHeader, setMinistryHeader] = useState(true);

  const [sections, setSections] = useState<ResearchSection[]>(() =>
    generateResearchPlan({
      title: "",
      field: "",
      language: locale,
      depth: "standard",
    })
  );

  const planKeyOf = (l: AppLocale, d: ResearchDepth, ti: string, f: string) =>
    `${l}|${d}|${ti.trim()}|${f.trim()}`;

  const regenerateOutline = async (
    nextLang = language,
    nextDepth = depth,
    nextTitle = title,
    nextField = field
  ) => {
    const cleanTitle = nextTitle.trim();
    const token = ++planToken.current;
    setGenError(null);
    lastPlanKey.current = planKeyOf(nextLang, nextDepth, nextTitle, nextField);

    if (cleanTitle.length < 4) {
      setSections(
        generateResearchPlan({ title: cleanTitle, field: nextField, language: nextLang, depth: nextDepth })
      );
      return;
    }

    setIsPlanning(true);
    try {
      const items = await aiPlan({
        title: cleanTitle,
        field: nextField.trim(),
        language: nextLang,
        depth: nextDepth,
      });
      if (token !== planToken.current) return;
      setSections(
        items.map((item) => ({
          id: uid("sec"),
          title: item.title,
          level: item.level,
          kind: item.kind,
          targetPages: item.level === 2 ? 2 : 1,
          content: "",
        }))
      );
    } catch (err) {
      if (token !== planToken.current) return;
      setSections(
        generateResearchPlan({ title: cleanTitle, field: nextField, language: nextLang, depth: nextDepth })
      );
      setGenError(
        `${describeAiError(err, locale)} ${
          locale === "ar"
            ? "تم وضع خطة جاهزة مؤقتاً، ويمكنك تعديلها أو إعادة المحاولة."
            : locale === "fr"
              ? "Un plan provisoire a été inséré ; modifiez-le ou réessayez."
              : "A provisional outline was inserted; edit it or retry."
        }`
      );
    } finally {
      if (token === planToken.current) setIsPlanning(false);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCustomLogoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleNext = () => {
    if (isPlanning) return;
    if (step === 1 && title.trim().length < 4) {
      setTitleError(true);
      return;
    }
    if (step === 2) {
      // Only rebuild the outline when the inputs changed, so manual edits are never lost.
      if (planKeyOf(language, depth, title, field) !== lastPlanKey.current) {
        void regenerateOutline(language, depth, title, field);
      }
    }
    setStep((st) => (st < 4 ? ((st + 1) as 1 | 2 | 3 | 4) : st));
  };

  const handleApproveAndGenerate = async () => {
    if (isGenerating || isPlanning) return;
    const cleanTitle = title.trim();
    if (cleanTitle.length < 4) {
      setTitleError(true);
      setStep(1);
      return;
    }

    setIsGenerating(true);
    setGenError(null);
    setProgress({ done: 0, total: sections.length });

    const outline = sections.map((s) => s.title);
    let fatal: unknown = null;

    const results = await runPool(
      sections,
      3,
      async (sec) => {
        if (fatal) return null;
        try {
          return await aiSection({
            title: cleanTitle,
            field: field.trim(),
            course: course.trim(),
            language,
            depth,
            citationStyle,
            section: { title: sec.title, kind: sec.kind, level: sec.level },
            outline,
          });
        } catch (err) {
          if (err instanceof AiError && ["no_key", "rate_limited", "blocked"].includes(err.code)) {
            fatal = err;
          }
          return null;
        }
      },
      (done, total) => setProgress({ done, total })
    );

    const okCount = results.filter(Boolean).length;
    if (okCount === 0) {
      setGenError(describeAiError(fatal ?? new AiError("failed", "upstream_busy"), locale));
      setIsGenerating(false);
      return;
    }

    const populatedSections: ResearchSection[] = sections.map((sec, i) => ({
      ...sec,
      content: results[i]?.content ?? "",
    }));

    let refs = mergeReferences(
      [],
      results.flatMap((r) => r?.references ?? []),
      language
    );
    if (refs.length < 4) {
      refs = mergeReferences(
        refs,
        webSourcesToReferences(
          results.flatMap((r) => r?.webSources ?? []),
          language
        ),
        language
      );
    }

    const now = new Date().toISOString();
    const newDoc: ResearchDocument = {
      id: uid("paper"),
      type: "research",
      title: cleanTitle,
      field: field.trim(),
      language,
      depth,
      citationStyle,
      universityId,
      customUniversity,
      customLogoDataUrl,
      faculty,
      department,
      course,
      supervisor,
      students: students.map((st) => st.trim()).filter(Boolean),
      academicYear,
      ministryHeader,
      status: "completed",
      sections: populatedSections,
      references: refs,
      createdAt: now,
      updatedAt: now,
    };

    upsertDocument(newDoc);
    setIsGenerating(false);
    router.push(`/app/research/${newDoc.id}`);
  };

  const steps = [
    { num: 1 as const, label: t.wizard.step1 },
    { num: 2 as const, label: t.wizard.step2 },
    { num: 3 as const, label: t.wizard.step3 },
    { num: 4 as const, label: t.wizard.step4 },
  ];

  const coverPreviewData = {
    title,
    language,
    universityId,
    customUniversity,
    customLogoDataUrl,
    faculty,
    department,
    course,
    supervisor,
    students,
    academicYear,
    ministryHeader,
  };

  return (
    <AppShell breadcrumb={t.wizard.pageTitle}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Header & Stepper */}
        <div className="space-y-5">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{t.wizard.pageTitle}</h1>
            <p className="text-sm text-[var(--ink-secondary)] mt-1">
              {t.wizard.pageSubtitle}
            </p>
          </div>

          <div className="flex items-center justify-between max-w-2xl mx-auto">
            {steps.map((st, idx) => {
              const active = step === st.num;
              const done = step > st.num;
              return (
                <React.Fragment key={st.num}>
                  <button
                    type="button"
                    onClick={() => {
                      if (st.num < step && !isGenerating) setStep(st.num);
                    }}
                    className="flex flex-col items-center gap-1.5 group"
                  >
                    <span
                      className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold border transition-colors ${
                        active
                          ? "bg-[var(--brand-primary)] text-white border-transparent"
                          : done
                            ? "bg-[var(--ink-primary)] text-[var(--bg-canvas)] border-transparent"
                            : "bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-strong)]"
                      }`}
                    >
                      {done ? <Check className="h-3.5 w-3.5" /> : st.num}
                    </span>
                    <span
                      className={`text-xs ${
                        active
                          ? "font-semibold text-[var(--ink-primary)]"
                          : "text-[var(--ink-muted)]"
                      }`}
                    >
                      {st.label}
                    </span>
                  </button>
                  {idx < steps.length - 1 && (
                    <div className="flex-1 h-[1px] bg-[var(--border-hairline)] mx-3 -mt-5" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {genError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-300/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-xs text-red-700 dark:text-red-300"
          >
            <AlertTriangle className="h-4 w-4 shrink-0 mt-px" />
            <span>{genError}</span>
          </div>
        )}

        {/* Step 1-3 Split Layout with Sticky Cover Preview | Step 4 Dual-Page Spread */}
        {step < 4 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Form Column */}
            <div className="lg:col-span-8 space-y-5">
              <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
                {step === 1 && (
                  <>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[var(--ink-primary)]">
                        {t.wizard.researchTitle}
                      </label>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => {
                          setTitle(e.target.value);
                          if (titleError) setTitleError(false);
                        }}
                        placeholder={t.wizard.researchTitlePlaceholder}
                        aria-invalid={titleError}
                        className={`h-11 w-full rounded-xl border bg-[var(--bg-canvas)] px-3.5 text-sm focus:outline-none focus:border-[var(--brand-primary)] ${
                          titleError ? "border-red-500" : "border-[var(--border-strong)]"
                        }`}
                      />
                      {titleError && (
                        <p className="text-xs text-red-600">
                          {locale === "ar"
                            ? "اكتب عنوان البحث أولاً (4 أحرف على الأقل)."
                            : locale === "fr"
                              ? "Saisissez d'abord le titre (4 caractères minimum)."
                              : "Enter the research title first (at least 4 characters)."}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[var(--ink-primary)]">
                        {t.wizard.fieldLabel}
                      </label>
                      <input
                        type="text"
                        value={field}
                        onChange={(e) => setField(e.target.value)}
                        placeholder={t.wizard.fieldPlaceholder}
                        className="h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 text-sm focus:outline-none focus:border-[var(--brand-primary)]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                      {/* Output Language */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-[var(--ink-primary)]">
                          {t.wizard.outputLang}
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {(
                            [
                              { id: "ar", label: "العربية", sub: "Arabic" },
                              { id: "en", label: "English", sub: "English" },
                              { id: "fr", label: "Français", sub: "French" },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setLanguage(opt.id)}
                              className={`rounded-xl border p-2.5 text-center transition-colors ${
                                language === opt.id
                                  ? "border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)]"
                                  : "border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
                              }`}
                            >
                              <div className="text-xs font-semibold">{opt.label}</div>
                              <div className="text-[10px] text-[var(--ink-muted)]">{opt.sub}</div>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Research Type */}
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-[var(--ink-primary)]">
                          {t.wizard.researchType}
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {(
                            [
                              {
                                id: "standard",
                                title: t.wizard.standardTitle,
                                desc: t.wizard.standardDesc,
                              },
                              {
                                id: "indepth",
                                title: t.wizard.indepthTitle,
                                desc: t.wizard.indepthDesc,
                              },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setDepth(opt.id)}
                              className={`rounded-xl border p-2.5 text-start transition-colors ${
                                depth === opt.id
                                  ? "border-[var(--brand-primary)] bg-[var(--brand-soft)]"
                                  : "border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold">{opt.title}</span>
                                <span className="text-[10px] font-semibold text-[var(--free-badge-ink)]">
                                  0 DZD
                                </span>
                              </div>
                              <div className="text-[10px] text-[var(--ink-muted)] mt-0.5">
                                {opt.desc}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Citation Style */}
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-[var(--ink-primary)]">
                        {t.wizard.citationStyle}
                      </label>
                      <div className="grid grid-cols-2 gap-2 max-w-md">
                        {(
                          [
                            { id: "apa", label: t.wizard.apaStyle },
                            { id: "traditional", label: t.wizard.tradStyle },
                          ] as const
                        ).map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setCitationStyle(c.id)}
                            className={`rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                              citationStyle === c.id
                                ? "border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)]"
                                : "border-[var(--border-hairline)]"
                            }`}
                          >
                            {c.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {step === 2 && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5 sm:col-span-2">
                        <label className="text-xs font-medium">{t.wizard.university}</label>
                        <select
                          value={universityId}
                          onChange={(e) => setUniversityId(e.target.value)}
                          className="h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm focus:outline-none focus:border-[var(--brand-primary)]"
                        >
                          {ALGERIAN_UNIVERSITIES.map((u) => (
                            <option key={u.id} value={u.id}>
                              {u[language]}
                            </option>
                          ))}
                        </select>
                      </div>

                      {universityId === "custom" && (
                        <div className="space-y-1.5 sm:col-span-2">
                          <label className="text-xs font-medium">
                            {t.wizard.customUniversity}
                          </label>
                          <input
                            type="text"
                            value={customUniversity}
                            onChange={(e) => setCustomUniversity(e.target.value)}
                            className="h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
                          />
                        </div>
                      )}

                      <div className="space-y-1.5">
                        <label className="text-xs font-medium">{t.wizard.faculty}</label>
                        <input
                          type="text"
                          value={faculty}
                          onChange={(e) => setFaculty(e.target.value)}
                          className="h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-medium">{t.wizard.department}</label>
                        <input
                          type="text"
                          value={department}
                          onChange={(e) => setDepartment(e.target.value)}
                          className="h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-medium">{t.wizard.course}</label>
                        <input
                          type="text"
                          value={course}
                          onChange={(e) => setCourse(e.target.value)}
                          className="h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-medium">{t.wizard.supervisor}</label>
                        <input
                          type="text"
                          value={supervisor}
                          onChange={(e) => setSupervisor(e.target.value)}
                          className="h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-medium">{t.wizard.academicYear}</label>
                        <input
                          type="text"
                          value={academicYear}
                          onChange={(e) => setAcademicYear(e.target.value)}
                          className="h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-mono-code"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-medium">
                          {locale === "ar" ? "شعار مخصص (اختياري)" : "Custom logo (optional)"}
                        </label>
                        <label className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] px-3 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
                          <Upload className="h-3.5 w-3.5" />
                          <span>{locale === "ar" ? "رفع صورة الشعار" : "Upload logo"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleLogoUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    {/* Students list */}
                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-medium">{t.wizard.students}</label>
                        <button
                          type="button"
                          onClick={() => setStudents((s) => [...s, ""])}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--brand-primary)]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>{t.wizard.addStudent}</span>
                        </button>
                      </div>
                      <div className="space-y-2">
                        {students.map((st, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <input
                              type="text"
                              value={st}
                              onChange={(e) =>
                                setStudents((prev) =>
                                  prev.map((item, i) => (i === idx ? e.target.value : item))
                                )
                              }
                              className="h-9 flex-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
                            />
                            {students.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setStudents((prev) => prev.filter((_, i) => i !== idx))
                                }
                                className="p-2 text-[var(--ink-muted)] hover:text-red-500"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    <label className="flex items-center gap-2 text-xs text-[var(--ink-secondary)] pt-2">
                      <input
                        type="checkbox"
                        checked={ministryHeader}
                        onChange={(e) => setMinistryHeader(e.target.checked)}
                        className="rounded border-[var(--border-strong)]"
                      />
                      <span>{t.wizard.ministryHeader}</span>
                    </label>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-[var(--ink-secondary)]">
                        {locale === "ar"
                          ? "عدّل المباحث والمطالب بحرية أو أعد توليد الخطة تلقائياً."
                          : "Edit chapters and subsections freely or auto-generate a structured outline."}
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void regenerateOutline()}
                          disabled={isPlanning}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-medium hover:border-[var(--border-strong)] disabled:opacity-50"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          <span>{t.wizard.autoGeneratePlan}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setSections((prev) => [
                              ...prev,
                              {
                                id: uid("sec"),
                                title:
                                  language === "ar"
                                    ? "مطلب إضافي جديد"
                                    : "New subsection",
                                kind: "sub",
                                level: 2,
                                targetPages: 2,
                                content: "",
                              },
                            ])
                          }
                          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-soft)] text-[var(--brand-primary)] px-3 py-1.5 text-xs font-medium"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>{t.wizard.addSection}</span>
                        </button>
                      </div>
                    </div>

                    {isPlanning && (
                      <div className="flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3 text-xs text-[var(--ink-secondary)]">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>
                          {locale === "ar"
                            ? "الذكاء الاصطناعي يصمّم خطة بحثك..."
                            : locale === "fr"
                              ? "L'IA conçoit le plan de votre recherche..."
                              : "The AI is designing your research outline..."}
                        </span>
                      </div>
                    )}
                    <div className={`space-y-2 ${isPlanning ? "opacity-40 pointer-events-none" : ""}`}>
                      {sections.map((sec, idx) => (
                        <div
                          key={sec.id}
                          className={`flex items-center gap-2 ${
                            sec.level === 2 ? "ps-6" : ""
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setSections((prev) =>
                                prev.map((s) =>
                                  s.id === sec.id
                                    ? {
                                        ...s,
                                        level: s.level === 1 ? 2 : 1,
                                        kind: s.level === 1 ? "sub" : "chapter",
                                      }
                                    : s
                                )
                              )
                            }
                            className="h-8 w-12 shrink-0 rounded-lg border border-[var(--border-hairline)] text-[11px] font-mono-code text-[var(--ink-secondary)]"
                            title="Toggle Chapter / Subsection"
                          >
                            {sec.level === 1 ? "H2" : "H3"}
                          </button>
                          <input
                            type="text"
                            value={sec.title}
                            onChange={(e) =>
                              setSections((prev) =>
                                prev.map((s) =>
                                  s.id === sec.id ? { ...s, title: e.target.value } : s
                                )
                              )
                            }
                            className={`h-9 flex-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm ${
                              sec.level === 1 ? "font-semibold" : ""
                            }`}
                          />
                          {sections.length > 2 && (
                            <button
                              type="button"
                              onClick={() =>
                                setSections((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="p-2 text-[var(--ink-muted)] hover:text-red-500"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Action Bar matching create-research.jpg */}
              <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-[var(--free-badge-ink)]">
                    <Sparkles className="h-4 w-4" />
                    <span>{t.wizard.costFree}</span>
                  </div>
                  <p className="text-xs text-[var(--ink-muted)]">{t.wizard.costNote}</p>
                </div>

                <div className="flex items-center gap-2">
                  {step > 1 && (
                    <button
                      type="button"
                      onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-4 py-2 text-xs font-medium hover:border-[var(--border-strong)]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
                      <span>{t.wizard.back}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleNext}
                    disabled={isPlanning}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ink-primary)] text-[var(--bg-canvas)] px-5 py-2 text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
                  >
                    <span>{t.wizard.next}</span>
                    <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right Sticky Cover Preview */}
            <div className="lg:col-span-4 space-y-2.5 lg:sticky lg:top-20">
              <div className="flex items-center justify-between text-xs text-[var(--ink-secondary)]">
                <span className="font-medium">{t.wizard.coverPreview}</span>
                <span className="font-mono-code">
                  {depth === "indepth" ? "12–20 pages" : "10–12 pages"}
                </span>
              </div>
              <ResearchCoverPage doc={coverPreviewData} compact />
            </div>
          </div>
        ) : (
          /* Step 4: Dual-Page Spread Review matching plan-review.jpg */
          <div className="space-y-6 pb-20">
            <p className="mx-auto max-w-2xl text-center text-xs text-[var(--ink-secondary)]">
              {locale === "ar"
                ? "يكتب الذكاء الاصطناعي كل قسم بالاعتماد على مصادر من الإنترنت ويُدرج المراجع التي استند إليها. قد يستغرق الأمر دقيقة أو أكثر. راجع المراجع وتحقق منها قبل التسليم."
                : locale === "fr"
                  ? "L'IA rédige chaque section à partir de sources web et liste les références utilisées. Cela peut prendre une minute ou plus. Vérifiez les références avant de rendre le travail."
                  : "The AI writes each section using web sources and lists the references it relied on. This can take a minute or more. Verify the references before submitting."}
            </p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-2">
                <p className="text-center text-xs font-medium text-[var(--ink-muted)]">
                  {t.wizard.page1Cover}
                </p>
                <ResearchCoverPage doc={coverPreviewData} />
              </div>

              <div className="space-y-2">
                <p className="text-center text-xs font-medium text-[var(--ink-muted)]">
                  {t.wizard.page2Plan}
                </p>
                <div
                  dir={language === "ar" ? "rtl" : "ltr"}
                  className="aspect-[210/297] w-full bg-white text-[#16171C] rounded-[10px] border border-[rgba(22,23,28,0.1)] a4-shadow p-8 sm:p-12 overflow-y-auto"
                >
                  <h3 className="text-center text-lg sm:text-xl font-bold mb-6 pb-3 border-b border-[#E2E4E9]">
                    {language === "ar"
                      ? "خطة البحث"
                      : language === "fr"
                        ? "Plan de recherche"
                        : "Research Plan"}
                  </h3>
                  <ul className="space-y-2.5 text-xs sm:text-sm">
                    {sections.map((s, idx) => (
                      <li
                        key={s.id}
                        className={`flex items-baseline justify-between gap-3 ${
                          s.level === 2 ? "ps-5 text-[#525560]" : "font-semibold text-[#16171C] pt-1"
                        }`}
                      >
                        <span>{s.title}</span>
                        <span className="font-mono-code text-[11px] text-[#8A8F9B] shrink-0">
                          {idx + 2}
                        </span>
                      </li>
                    ))}
                    <li className="flex items-baseline justify-between gap-3 font-semibold text-[#16171C] pt-2 border-t border-[#F1F5F9]">
                      <span>
                        {language === "ar"
                          ? "قائمة المصادر والمراجع"
                          : language === "fr"
                            ? "Bibliographie"
                            : "References"}
                      </span>
                      <span className="font-mono-code text-[11px] text-[#8A8F9B]">
                        {sections.length + 3}
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Bottom Sticky Review Bar matching plan-review.jpg */}
            <div className="sticky bottom-4 z-20 mx-auto max-w-2xl rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)]/95 backdrop-blur-md px-5 py-3.5 shadow-lg flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[var(--free-badge-ink)]">
                  {t.wizard.costFree}
                </p>
                <p className="text-[11px] text-[var(--ink-muted)]">{t.wizard.costNote}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void regenerateOutline()}
                  disabled={isGenerating || isPlanning}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-3.5 py-2 text-xs font-medium hover:border-[var(--border-strong)] disabled:opacity-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>{t.wizard.regeneratePlan}</span>
                </button>
                <button
                  type="button"
                  onClick={handleApproveAndGenerate}
                  disabled={isGenerating || isPlanning}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white px-5 py-2 text-xs font-semibold transition-colors disabled:opacity-60"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>
                        {t.wizard.generating} {progress.done}/{progress.total}
                      </span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{t.wizard.approveAndGenerate}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
