"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Check,
  Download,
  Maximize2,
  Minimize2,
  Plus,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { SlidePreview } from "@/components/SlidePreview";
import { useApp } from "@/context/AppContext";
import { exportPresentationToPptx } from "@/lib/exporters";
import { convertResearchToPresentation, uid } from "@/lib/generator";
import type {
  AppLocale,
  PresentationDocument,
  ResearchDocument,
  SlideTheme,
} from "@/types/bouhout";

function createBlankDeck(lang: AppLocale, author: string): PresentationDocument {
  const now = new Date().toISOString();
  return {
    id: uid("deck"),
    type: "presentation",
    title:
      lang === "ar"
        ? "عرض تقديمي أكاديمي جديد"
        : lang === "fr"
          ? "Nouvelle présentation académique"
          : "New Academic Presentation",
    language: lang,
    theme: "bouhout-navy",
    author,
    university: lang === "ar" ? "الجامعة الجزائرية" : "Algerian University",
    slides: [
      {
        id: uid("slide"),
        layout: "title",
        title:
          lang === "ar"
            ? "عنوان العرض التقديمي"
            : "Academic Presentation Title",
        subtitle: lang === "ar" ? "ملخص تنفيذي للدراسة" : "Executive Research Overview",
        bullets: [author, "2026 / 2027"],
      },
      {
        id: uid("slide"),
        layout: "bullets",
        title: lang === "ar" ? "أهداف البحث والمحاور" : "Objectives & Key Findings",
        bullets: [
          lang === "ar"
            ? "تحديد الإشكالية البحثية وأهميتها العلمية."
            : "Define the core problem statement and scientific scope.",
          lang === "ar"
            ? "تحليل النتائج الرئيسية المستخلصة من الدراسة الميدانية."
            : "Analyze empirical findings and institutional indicators.",
          lang === "ar"
            ? "تقديم توصيات عملية قابلة للتطبيق."
            : "Present actionable policy and implementation recommendations.",
        ],
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
}

function PresentationsInner() {
  const searchParams = useSearchParams();
  const idParam = searchParams.get("id");
  const { locale, t, documents, upsertDocument, settings } = useApp();

  const researchDocs = documents.filter(
    (d): d is ResearchDocument => d.type === "research"
  );
  const existingDeck = documents.find(
    (d): d is PresentationDocument =>
      d.type === "presentation" && (idParam ? d.id === idParam : false)
  );

  const [deck, setDeck] = useState<PresentationDocument>(() =>
    existingDeck ?? createBlankDeck(locale, settings.fullName)
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [saved, setSaved] = useState(false);


  const currentSlide = deck.slides[activeIndex] ?? deck.slides[0];

  const handleSave = () => {
    upsertDocument(deck);
    setSaved(true);
    setTimeout(() => setSaved(false), 1600);
  };

  const handleImportFromResearch = (researchId: string) => {
    const src = researchDocs.find((r) => r.id === researchId);
    if (!src) return;
    const generated = convertResearchToPresentation(src);
    setDeck(generated);
    setActiveIndex(0);
    upsertDocument(generated);
  };

  if (fullscreen && currentSlide) {
    return (
      <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-5xl space-y-4">
          <div className="flex items-center justify-between text-white/80 text-xs">
            <span>{deck.title}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                className="rounded-full border border-white/20 px-3 py-1 hover:bg-white/10"
              >
                Prev
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((i) => Math.min(deck.slides.length - 1, i + 1))
                }
                className="rounded-full border border-white/20 px-3 py-1 hover:bg-white/10"
              >
                Next
              </button>
              <button
                type="button"
                onClick={() => setFullscreen(false)}
                className="inline-flex items-center gap-1 rounded-full bg-white text-black px-3 py-1 font-medium"
              >
                <Minimize2 className="h-3.5 w-3.5" />
                <span>Exit</span>
              </button>
            </div>
          </div>
          <SlidePreview
            slide={currentSlide}
            index={activeIndex}
            total={deck.slides.length}
            theme={deck.theme}
            language={deck.language}
          />
        </div>
      </div>
    );
  }

  return (
    <AppShell breadcrumb={t.nav.presentations}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-5">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold">{t.nav.presentations}</h1>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
              {locale === "ar"
                ? "أنشئ عرضاً تقديمياً جديداً أو استورده مباشرة من أحد بحوثك وصدّره بصيغة PowerPoint (.pptx)."
                : "Create slides from scratch or convert any research paper and export to real PowerPoint (.pptx)."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {researchDocs.length > 0 && (
              <select
                defaultValue=""
                aria-label={locale === "ar" ? "استيراد شرائح من بحث" : "Import slides from research"}
                onChange={(e) => {
                  if (e.target.value) handleImportFromResearch(e.target.value);
                  e.target.value = "";
                }}
                className="h-8 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-xs"
              >
                <option value="">
                  {locale === "ar"
                    ? "استيراد شرائح من بحث..."
                    : "Convert from research..."}
                </option>
                {researchDocs.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={() => setFullscreen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium hover:border-[var(--border-strong)]"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>{locale === "ar" ? "وضع العرض" : "Present"}</span>
            </button>

            <button
              type="button"
              onClick={() => exportPresentationToPptx(deck)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium hover:border-[var(--border-strong)]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>PowerPoint (.pptx)</span>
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

        {/* Settings Strip */}
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-4">
          <input
            type="text"
            value={deck.title}
            aria-label={t.editor.deckTitle}
            placeholder={t.editor.deckTitle}
            onChange={(e) => setDeck({ ...deck, title: e.target.value })}
            className="h-9 flex-1 min-w-[220px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-medium"
          />

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {(["bouhout-navy", "academic-sand", "minimal-ink"] as SlideTheme[]).map(
              (th) => (
                <button
                  key={th}
                  type="button"
                  onClick={() => setDeck({ ...deck, theme: th })}
                  className={`rounded-full border px-3 py-1 transition-colors ${
                    deck.theme === th
                      ? "border-[var(--brand-primary)] bg-[var(--brand-soft)] text-[var(--brand-primary)] font-semibold"
                      : "border-[var(--border-hairline)]"
                  }`}
                >
                  {th}
                </button>
              )
            )}
            <div className="flex gap-1 ms-2">
              {(["ar", "en", "fr"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setDeck({ ...deck, language: l })}
                  className={`rounded-full px-2.5 py-1 border ${
                    deck.language === l
                      ? "bg-[var(--ink-primary)] text-[var(--bg-canvas)] border-transparent"
                      : "border-[var(--border-hairline)]"
                  }`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Slides Grid: Left Thumbnails + Right Editor & Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Slide List */}
          <div className="lg:col-span-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--ink-muted)]">
                {locale === "ar"
                  ? `الشرائح (${deck.slides.length})`
                  : `Slides (${deck.slides.length})`}
              </span>
              <button
                type="button"
                onClick={() => {
                  const newSlide = {
                    id: uid("slide"),
                    layout: "bullets" as const,
                    title: locale === "ar" ? "شريحة جديدة" : "New Slide",
                    bullets: [locale === "ar" ? "نقطة رئيسية" : "Key point"],
                  };
                  setDeck((prev) => ({ ...prev, slides: [...prev.slides, newSlide] }));
                  setActiveIndex(deck.slides.length);
                }}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-[var(--brand-primary)] transition-colors hover:bg-[var(--brand-soft)]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{locale === "ar" ? "شريحة" : "Add"}</span>
              </button>
            </div>

            <div className="space-y-1.5 max-h-[60vh] overflow-y-auto">
              {deck.slides.map((s, idx) => (
                <div
                  key={s.id}
                  onClick={() => setActiveIndex(idx)}
                  className={`cursor-pointer rounded-xl border p-2.5 flex items-center justify-between gap-2 transition-colors ${
                    idx === activeIndex
                      ? "border-[var(--brand-primary)] bg-[var(--brand-soft)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono-code text-[var(--ink-muted)]">
                      #{idx + 1} · {s.layout}
                    </span>
                    <p className="truncate text-xs font-medium">{s.title}</p>
                  </div>
                  {deck.slides.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeck((prev) => ({
                          ...prev,
                          slides: prev.slides.filter((_, i) => i !== idx),
                        }));
                        setActiveIndex(Math.max(0, activeIndex - 1));
                      }}
                      aria-label={t.dashboard.delete}
                      title={t.dashboard.delete}
                      className="p-1.5 text-[var(--ink-muted)] hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right: Active Slide Preview + Fields */}
          {currentSlide && (
            <div className="lg:col-span-9 space-y-4">
              <SlidePreview
                slide={currentSlide}
                index={activeIndex}
                total={deck.slides.length}
                theme={deck.theme}
                language={deck.language}
              />

              <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={currentSlide.title}
                    onChange={(e) =>
                      setDeck((prev) => ({
                        ...prev,
                        slides: prev.slides.map((s, i) =>
                          i === activeIndex ? { ...s, title: e.target.value } : s
                        ),
                      }))
                    }
                    placeholder={locale === "ar" ? "عنوان الشريحة" : "Slide title"}
                    aria-label={locale === "ar" ? "عنوان الشريحة" : "Slide title"}
                    className="h-9 sm:col-span-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-medium"
                  />
                  <select
                    value={currentSlide.layout}
                    onChange={(e) =>
                      setDeck((prev) => ({
                        ...prev,
                        slides: prev.slides.map((s, i) =>
                          i === activeIndex
                            ? { ...s, layout: e.target.value as "title" | "bullets" }
                            : s
                        ),
                      }))
                    }
                    aria-label={locale === "ar" ? "نوع الشريحة" : "Slide layout"}
                    className="h-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs"
                  >
                    <option value="title">Title Slide</option>
                    <option value="bullets">Content Bullets</option>
                  </select>
                </div>

                <textarea
                  aria-label={locale === "ar" ? "نقاط الشريحة" : "Slide bullets"}
                  value={currentSlide.bullets.join("\n")}
                  onChange={(e) =>
                    setDeck((prev) => ({
                      ...prev,
                      slides: prev.slides.map((s, i) =>
                        i === activeIndex
                          ? { ...s, bullets: e.target.value.split("\n") }
                          : s
                      ),
                    }))
                  }
                  rows={4}
                  placeholder="Bullet points (one per line)"
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-sm"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}

function PresentationsPageKeyed() {
  const idParam = useSearchParams().get("id");
  return <PresentationsInner key={idParam ?? "new"} />;
}

export default function PresentationsPage() {
  return (
    <Suspense fallback={null}>
      <PresentationsPageKeyed />
    </Suspense>
  );
}
