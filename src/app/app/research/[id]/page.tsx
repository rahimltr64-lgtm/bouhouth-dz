"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Download,
  Edit3,
  Eye,
  FileText,
  Loader2,
  Plus,
  Presentation,
  Printer,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ResearchCoverPage } from "@/components/ResearchCoverPage";
import { useApp } from "@/context/AppContext";
import { getUniversityById } from "@/data/universities";
import { exportResearchToDocx } from "@/lib/exporters";
import {
  aiSection,
  describeAiError,
  mergeReferences,
  runPool,
  webSourcesToReferences,
} from "@/lib/ai-client";
import { convertResearchToPresentation } from "@/lib/generator";
import type { ResearchDocument } from "@/types/bouhout";

function countWords(text: string): number {
  const clean = text.trim();
  return clean ? clean.split(/\s+/).length : 0;
}

function rowsFor(text: string): number {
  const lines = text.split("\n");
  return Math.max(
    5,
    lines.reduce((n, line) => n + Math.max(1, Math.ceil(line.length / 80)), 0) + 1
  );
}

function ResearchEditorContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { documents, upsertDocument, updateDocument, t, locale } = useApp();

  const doc = useMemo(() => {
    const found = documents.find(
      (d): d is ResearchDocument => d.id === params?.id && d.type === "research"
    );
    return found ?? null;
  }, [documents, params?.id]);

  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [zoom, setZoom] = useState<85 | 100 | 125>(100);
  const [activeSecId, setActiveSecId] = useState<string>("");
  const [regeneratingId, setRegeneratingId] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  if (!doc) {
    return (
      <AppShell breadcrumb={t.editor.researchPaper}>
        <div className="max-w-xl mx-auto py-20 px-4 text-center space-y-4">
          <FileText className="h-8 w-8 mx-auto text-[var(--ink-muted)]" />
          <h1 className="text-lg font-semibold">
            {locale === "ar" ? "لم يتم العثور على البحث" : "Research paper not found"}
          </h1>
          <Link
            href="/app/dashboard"
            className="inline-flex items-center rounded-full bg-[var(--brand-primary)] text-white px-5 py-2 text-xs font-medium"
          >
            {t.nav.dashboard}
          </Link>
        </div>
      </AppShell>
    );
  }

  const isRtl = doc.language === "ar";
  const uni = getUniversityById(doc.universityId);
  const uniName = doc.universityId === "custom" ? doc.customUniversity : uni[doc.language];

  const activeSection =
    doc.sections.find((s) => s.id === activeSecId) ?? doc.sections[0];

  const patchResearch = (fn: (d: ResearchDocument) => ResearchDocument) =>
    updateDocument(doc.id, (d) => (d.type === "research" ? fn(d) : d));

  const updateSectionContent = (secId: string, content: string) => {
    patchResearch((d) => ({
      ...d,
      sections: d.sections.map((s) => (s.id === secId ? { ...s, content } : s)),
    }));
  };

  const updateSectionTitle = (secId: string, title: string) => {
    patchResearch((d) => ({
      ...d,
      sections: d.sections.map((s) => (s.id === secId ? { ...s, title } : s)),
    }));
  };

  const generateOne = async (secId: string) => {
    const index = doc.sections.findIndex((s) => s.id === secId);
    if (index === -1) throw new Error("missing section");
    const target = doc.sections[index];
    const previous = index > 0 ? doc.sections[index - 1].content : "";
    const result = await aiSection({
      title: doc.title,
      field: doc.field,
      course: doc.course,
      language: doc.language,
      depth: doc.depth,
      citationStyle: doc.citationStyle,
      section: { title: target.title, kind: target.kind, level: target.level },
      outline: doc.sections.map((s) => s.title),
      previousTail: previous.slice(-500),
    });
    const newRefs =
      result.references.length > 0
        ? result.references
        : webSourcesToReferences(result.webSources, doc.language);
    patchResearch((d) => ({
      ...d,
      sections: d.sections.map((s) => (s.id === secId ? { ...s, content: result.content } : s)),
      references: mergeReferences(d.references, newRefs, d.language),
    }));
  };

  const handleRegenerateSection = async (secId: string) => {
    if (regeneratingId || bulkBusy) return;
    setRegeneratingId(secId);
    setAiError(null);
    try {
      await generateOne(secId);
    } catch (err) {
      setAiError(describeAiError(err, locale));
    } finally {
      setRegeneratingId(null);
    }
  };

  const emptySections = doc.sections.filter((s) => !s.content.trim());

  const handleGenerateMissing = async () => {
    if (regeneratingId || bulkBusy || emptySections.length === 0) return;
    setBulkBusy(true);
    setAiError(null);
    let failed = 0;
    let lastErr: unknown = null;
    await runPool(emptySections, 2, async (sec) => {
      try {
        await generateOne(sec.id);
      } catch (err) {
        failed++;
        lastErr = err;
      }
    });
    if (failed > 0) setAiError(describeAiError(lastErr, locale));
    setBulkBusy(false);
  };

  const wordCount = doc.sections.reduce((n, sec) => n + countWords(sec.content), 0);
  const pageEstimate = Math.max(1, Math.round(wordCount / 280)) + 3;

  const handleTurnIntoPresentation = () => {
    const deck = convertResearchToPresentation(doc);
    upsertDocument(deck);
    router.push(`/app/presentations?id=${deck.id}`);
  };

  const handleSaveFinish = () => {
    upsertDocument({ ...doc, status: "completed" });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const zoomScale = zoom === 85 ? "max-w-[620px]" : zoom === 125 ? "max-w-[860px]" : "max-w-[740px]";

  return (
    <AppShell breadcrumb={t.editor.researchPaper}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-5 space-y-4">
        {/* Top Action Bar matching editor.jpg */}
        <div className="no-print flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight truncate">
              {doc.title}
            </h1>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5 truncate">
              {uniName}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleTurnIntoPresentation}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium hover:border-[var(--border-strong)]"
            >
              <Presentation className="h-3.5 w-3.5" />
              <span>{t.editor.turnIntoPresentation}</span>
            </button>
          </div>
        </div>

        {/* Mode Toggle + Export + Save Bar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setMode("edit")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-medium transition-colors ${
                mode === "edit"
                  ? "bg-[var(--ink-primary)] text-[var(--bg-canvas)]"
                  : "text-[var(--ink-secondary)]"
              }`}
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>{t.editor.edit}</span>
            </button>
            <button
              type="button"
              onClick={() => setMode("preview")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-medium transition-colors ${
                mode === "preview"
                  ? "bg-[var(--ink-primary)] text-[var(--bg-canvas)]"
                  : "text-[var(--ink-secondary)]"
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{t.editor.preview}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Export Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setExportOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-1.5 text-xs font-medium hover:border-[var(--border-strong)]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{t.editor.exportBtn}</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {exportOpen && (
                <div className="absolute end-0 mt-1.5 w-48 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-lg p-1 z-30">
                  <button
                    type="button"
                    onClick={() => {
                      setExportOpen(false);
                      setMode("preview");
                      setTimeout(() => window.print(), 120);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs hover:bg-[var(--bg-muted)]"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>{t.editor.exportPdf}</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      setExportOpen(false);
                      await exportResearchToDocx(doc);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs hover:bg-[var(--bg-muted)]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>{t.editor.exportWord}</span>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleSaveFinish}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white px-4 py-1.5 text-xs font-semibold transition-colors"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{savedNotice ? t.editor.saved : t.editor.saveFinish}</span>
            </button>
          </div>
        </div>

        {/* Formatting & Zoom Toolbar */}
        <div className="no-print rounded-t-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {activeSection && mode === "edit" && (
              <button
                type="button"
                onClick={() => handleRegenerateSection(activeSection.id)}
                disabled={regeneratingId !== null || bulkBusy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-2.5 py-1 text-xs font-medium hover:border-[var(--border-strong)]"
              >
                {regeneratingId === activeSection.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                <span>
                  {regeneratingId === activeSection.id
                    ? t.editor.regenerating
                    : t.editor.regenerateSection}
                </span>
              </button>
            )}
            {mode === "edit" && emptySections.length > 0 && (
              <button
                type="button"
                onClick={handleGenerateMissing}
                disabled={bulkBusy || regeneratingId !== null}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand-soft)] text-[var(--brand-primary)] px-2.5 py-1 text-xs font-semibold disabled:opacity-60"
              >
                {bulkBusy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                <span>
                  {locale === "ar"
                    ? `توليد الأقسام الفارغة (${emptySections.length})`
                    : locale === "fr"
                      ? `Générer les sections vides (${emptySections.length})`
                      : `Generate empty sections (${emptySections.length})`}
                </span>
              </button>
            )}
            <span className="text-xs text-[var(--ink-muted)] font-mono-code">
              {locale === "ar"
                ? `${doc.sections.length} قسم · ${wordCount} كلمة · ≈ ${pageEstimate} صفحة · ${doc.references.length} مرجع`
                : locale === "fr"
                  ? `${doc.sections.length} sections · ${wordCount} mots · ≈ ${pageEstimate} pages · ${doc.references.length} réf.`
                  : `${doc.sections.length} sections · ${wordCount} words · ≈ ${pageEstimate} pages · ${doc.references.length} refs`}
            </span>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] p-0.5 text-xs font-mono-code">
            {([85, 100, 125] as const).map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => setZoom(z)}
                className={`rounded-md px-2 py-0.5 ${
                  zoom === z
                    ? "bg-[var(--bg-muted)] text-[var(--ink-primary)] font-semibold"
                    : "text-[var(--ink-muted)]"
                }`}
              >
                {z}%
              </button>
            ))}
          </div>
        </div>

        {aiError && (
          <div
            role="alert"
            className="no-print flex items-start gap-2.5 rounded-xl border border-red-300/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-xs text-red-700 dark:text-red-300"
          >
            <AlertTriangle className="h-4 w-4 shrink-0 mt-px" />
            <span>{aiError}</span>
          </div>
        )}

        {/* Editor Workspace Grid: Contents Sidebar + Paper Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Contents Outline */}
          <aside className="no-print lg:col-span-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-2 lg:sticky lg:top-20">
            <h2 className="text-xs font-semibold text-[var(--ink-muted)] uppercase tracking-wider pb-1 border-b border-[var(--border-hairline)]">
              {t.editor.contents}
            </h2>
            <ul className="space-y-1 text-xs max-h-[65vh] overflow-y-auto">
              {doc.sections.map((sec) => {
                const selected = activeSection?.id === sec.id;
                return (
                  <li key={sec.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSecId(sec.id);
                        const el = document.getElementById(`sec-${sec.id}`);
                        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                      }}
                      className={`w-full text-start rounded-lg px-2.5 py-1.5 transition-colors truncate ${
                        sec.level === 2 ? "ps-5" : "font-medium"
                      } ${
                        selected
                          ? "bg-[var(--brand-soft)] text-[var(--brand-primary)]"
                          : "text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]"
                      }`}
                      title={sec.title}
                    >
                      {sec.title}
                    </button>
                  </li>
                );
              })}
              <li>
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById("sec-references");
                    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className="w-full text-start rounded-lg px-2.5 py-1.5 font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]"
                >
                  {isRtl ? "قائمة المصادر والمراجع" : "References"}
                </button>
              </li>
            </ul>
          </aside>

          {/* Right Paper Canvas */}
          <div className="lg:col-span-9">
            {mode === "edit" ? (
              <div
                dir={isRtl ? "rtl" : "ltr"}
                className={`mx-auto ${zoomScale} bg-white text-[#16171C] rounded-[10px] border border-[rgba(22,23,28,0.1)] a4-shadow p-6 sm:p-12 space-y-8`}
              >
                {doc.sections.map((sec) => (
                  <section
                    key={sec.id}
                    id={`sec-${sec.id}`}
                    onClick={() => setActiveSecId(sec.id)}
                    className={`rounded-xl p-3 -m-3 transition-colors ${
                      activeSection?.id === sec.id ? "ring-1 ring-[#0B688C]/30 bg-[#F8FAFC]" : ""
                    }`}
                  >
                    <input
                      type="text"
                      value={sec.title}
                      onChange={(e) => updateSectionTitle(sec.id, e.target.value)}
                      className={`w-full bg-transparent border-0 focus:outline-none font-academic text-[#16171C] ${
                        sec.level === 1 ? "text-xl font-bold mb-2" : "text-base font-semibold mb-1.5 text-[#0B688C]"
                      }`}
                    />
                    <textarea
                      value={sec.content}
                      onChange={(e) => updateSectionContent(sec.id, e.target.value)}
                      rows={rowsFor(sec.content)}
                      placeholder={
                        isRtl
                          ? "لم يُولَّد هذا القسم بعد. اضغط «إعادة توليد القسم» أو اكتب النص بنفسك."
                          : doc.language === "fr"
                            ? "Cette section n'est pas encore générée. Utilisez « Régénérer la section » ou écrivez le texte."
                            : "This section is not generated yet. Use “Regenerate section” or write the text yourself."
                      }
                      className="w-full bg-transparent border-0 focus:outline-none font-academic text-[15px] leading-[1.9] text-[#27272A] resize-y"
                    />
                  </section>
                ))}

                {/* Editable References */}
                <section id="sec-references" className="pt-4 border-t border-[#E2E4E9] space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-academic text-xl font-bold text-[#16171C]">
                      {isRtl ? "قائمة المصادر والمراجع" : "References"}
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        patchResearch((d) => ({ ...d, references: [...d.references, ""] }))
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#0B688C]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{isRtl ? "إضافة مرجع" : "Add reference"}</span>
                    </button>
                  </div>
                  <p className="text-[11px] leading-relaxed text-[#8A8F9B]">
                    {isRtl
                      ? "هذه المراجع جمعها الذكاء الاصطناعي من مصادر وجدها على الإنترنت. تحقق من كل مرجع (المؤلف، السنة، الرابط) قبل التسليم، واحذف أو صحّح ما لا تستطيع التأكد منه."
                      : doc.language === "fr"
                        ? "Ces références ont été collectées par l'IA à partir de sources trouvées en ligne. Vérifiez chacune (auteur, année, lien) avant de rendre le travail ; supprimez ou corrigez ce que vous ne pouvez pas confirmer."
                        : "These references were collected by the AI from sources found online. Verify each one (author, year, link) before submitting, and remove or correct anything you cannot confirm."}
                  </p>
                  <div className="space-y-2">
                    {doc.references.map((ref, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="text-xs font-mono-code text-[#8A8F9B] w-5">
                          {idx + 1}.
                        </span>
                        <input
                          type="text"
                          value={ref}
                          onChange={(e) =>
                            patchResearch((d) => ({
                              ...d,
                              references: d.references.map((r, i) =>
                                i === idx ? e.target.value : r
                              ),
                            }))
                          }
                          className="flex-1 rounded-lg border border-[#E2E4E9] px-2.5 py-1.5 text-sm font-academic text-[#27272A]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            patchResearch((d) => ({
                              ...d,
                              references: d.references.filter((_, i) => i !== idx),
                            }))
                          }
                          className="p-1.5 text-[#8A8F9B] hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            ) : (
              /* Full A4 Paginated Print Preview */
              <div className={`mx-auto ${zoomScale} space-y-6 print-only-container`}>
                <div className="print-page-break">
                  <ResearchCoverPage doc={doc} />
                </div>

                {/* Page 2: Outline */}
                <div
                  dir={isRtl ? "rtl" : "ltr"}
                  className="aspect-[210/297] w-full bg-white text-[#16171C] rounded-[10px] border border-[rgba(22,23,28,0.1)] a4-shadow p-10 sm:p-14 print-page-break print-only-container"
                >
                  <h2 className="font-academic text-center text-2xl font-bold mb-8 pb-3 border-b border-[#E2E4E9]">
                    {isRtl ? "خطة البحث" : doc.language === "fr" ? "Plan de recherche" : "Research Plan"}
                  </h2>
                  <ul className="space-y-3 text-sm font-academic">
                    {doc.sections.map((s, idx) => (
                      <li
                        key={s.id}
                        className={`flex items-baseline justify-between gap-4 ${
                          s.level === 2 ? "ps-6 text-[#525560]" : "font-bold pt-1"
                        }`}
                      >
                        <span>{s.title}</span>
                        <span className="font-mono-code text-xs text-[#8A8F9B]">
                          {idx + 2}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Body Content */}
                <div
                  dir={isRtl ? "rtl" : "ltr"}
                  className="w-full bg-white text-[#16171C] rounded-[10px] border border-[rgba(22,23,28,0.1)] a4-shadow p-10 sm:p-14 space-y-6 print-only-container"
                >
                  {doc.sections.map((sec) => (
                    <article key={sec.id} className="space-y-2.5">
                      <h3
                        className={`font-academic ${
                          sec.level === 1
                            ? "text-xl font-bold text-[#0B688C] pt-3"
                            : "text-base font-bold text-[#16171C] pt-1"
                        }`}
                      >
                        {sec.title}
                      </h3>
                      {sec.content
                        .split(/\n{2,}/)
                        .filter((p) => p.trim())
                        .map((para, pIdx) => (
                          <p
                            key={pIdx}
                            className="font-academic text-[15.5px] leading-[1.95] text-[#27272A] text-justify"
                          >
                            {para}
                          </p>
                        ))}
                    </article>
                  ))}

                  <div className="pt-6 border-t border-[#E2E4E9] space-y-2">
                    <h3 className="font-academic text-xl font-bold text-[#0B688C]">
                      {isRtl ? "قائمة المصادر والمراجع" : "References"}
                    </h3>
                    <ol className="list-decimal ps-6 space-y-1.5 font-academic text-sm text-[#27272A]">
                      {doc.references.filter(Boolean).map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export default function ResearchEditorPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F7F8FA]">
          <Loader2 className="h-8 w-8 animate-spin text-[#0B688C]" />
        </div>
      }
    >
      <ResearchEditorContent />
    </React.Suspense>
  );
}
