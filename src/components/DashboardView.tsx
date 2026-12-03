"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  Copy,
  Download,
  FileCheck2,
  FileText,
  Presentation,
  Search,
  Sparkles,
  Trash2,
  UserCheck,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useApp } from "@/context/AppContext";
import { getUniversityById } from "@/data/universities";
import {
  exportAdminToDocx,
  exportCVToDocx,
  exportPresentationToPptx,
  exportResearchToDocx,
} from "@/lib/exporters";
import type { AnyDocument, DocType } from "@/types/bouhout";

export function DashboardView() {
  const router = useRouter();
  const { locale, t, documents, deleteDocument, duplicateDocument } = useApp();
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<DocType | "all">("all");

  const stats = useMemo(() => {
    return {
      total: documents.length,
      research: documents.filter((d) => d.type === "research").length,
      cv: documents.filter((d) => d.type === "cv").length,
      presentation: documents.filter((d) => d.type === "presentation").length,
    };
  }, [documents]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return documents.filter((doc) => {
      if (typeFilter !== "all" && doc.type !== typeFilter) return false;
      if (!q) return true;
      return (
        doc.title.toLowerCase().includes(q) ||
        (doc.type === "research" &&
          getUniversityById(doc.universityId)[locale].toLowerCase().includes(q))
      );
    });
  }, [documents, query, typeFilter, locale]);

  const getDocHref = (doc: AnyDocument) => {
    if (doc.type === "research") return `/app/research/${doc.id}`;
    if (doc.type === "cv") return `/app/cv?id=${doc.id}`;
    if (doc.type === "presentation") return `/app/presentations?id=${doc.id}`;
    return `/app/admin-docs?id=${doc.id}`;
  };

  const handleExport = async (doc: AnyDocument) => {
    if (doc.type === "research") await exportResearchToDocx(doc);
    else if (doc.type === "cv") await exportCVToDocx(doc);
    else if (doc.type === "presentation") await exportPresentationToPptx(doc);
    else await exportAdminToDocx(doc);
  };

  const typeLabel = (type: DocType) => {
    if (type === "research") return t.nav.research;
    if (type === "cv") return t.nav.cvs;
    if (type === "presentation") return t.nav.presentations;
    return t.nav.adminDocs;
  };

  const quickCards = [
    {
      href: "/app/research/new",
      title: t.dashboard.createPaper,
      desc: t.dashboard.createPaperDesc,
      icon: BookOpen,
      accent: true,
    },
    {
      href: "/app/cv",
      title: t.dashboard.createCV,
      desc: t.dashboard.createCVDesc,
      icon: UserCheck,
      accent: false,
    },
    {
      href: "/app/presentations",
      title: t.dashboard.createDeck,
      desc: t.dashboard.createDeckDesc,
      icon: Presentation,
      accent: false,
    },
    {
      href: "/app/admin-docs",
      title: t.dashboard.createAdmin,
      desc: t.dashboard.createAdminDesc,
      icon: FileCheck2,
      accent: false,
    },
  ];

  return (
    <AppShell breadcrumb={t.nav.dashboard}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        {/* Clean Workspace Header + KPI Strip */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[var(--border-hairline)]">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--free-badge-border)] bg-[var(--free-badge-bg)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--free-badge-ink)]">
              <Sparkles className="h-3 w-3" />
              <span>{t.freeBadge}</span>
            </div>
            <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-[var(--ink-primary)]">
              {t.dashboard.greeting}
            </h1>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              {t.dashboard.subtitle}
            </p>
          </div>

          {/* Flat Type KPIs per app-screens rules */}
          <div className="grid grid-cols-4 gap-4 sm:gap-6 shrink-0 border border-[var(--border-hairline)] rounded-xl bg-[var(--bg-surface)] px-4 py-3">
            <div>
              <p className="text-[11px] text-[var(--ink-muted)]">{t.dashboard.statsTotal}</p>
              <p className="text-xl font-semibold tabular-nums mt-0.5">{stats.total}</p>
            </div>
            <div>
              <p className="text-[11px] text-[var(--ink-muted)]">{t.dashboard.statsPapers}</p>
              <p className="text-xl font-semibold tabular-nums mt-0.5 text-[var(--brand-primary)]">
                {stats.research}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[var(--ink-muted)]">{t.dashboard.statsCvs}</p>
              <p className="text-xl font-semibold tabular-nums mt-0.5">{stats.cv}</p>
            </div>
            <div>
              <p className="text-[11px] text-[var(--ink-muted)]">{t.dashboard.statsDecks}</p>
              <p className="text-xl font-semibold tabular-nums mt-0.5">
                {stats.presentation}
              </p>
            </div>
          </div>
        </section>

        {/* 4 Document Creation Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className={`group rounded-2xl border p-5 transition-all flex flex-col justify-between gap-4 ${
                  card.accent
                    ? "border-[var(--brand-primary)]/30 bg-[var(--brand-soft)] hover:border-[var(--brand-primary)]"
                    : "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div
                      className={`h-9 w-9 rounded-lg flex items-center justify-center border ${
                        card.accent
                          ? "bg-[var(--brand-primary)] text-white border-transparent"
                          : "bg-[var(--bg-muted)] text-[var(--ink-primary)] border-[var(--border-hairline)]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="rounded-full border border-[var(--free-badge-border)] bg-[var(--free-badge-bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--free-badge-ink)]">
                      {t.dashboard.freeLabel}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-[15px] font-semibold text-[var(--ink-primary)] flex items-center gap-1">
                      <span>{card.title}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </h2>
                    <p className="mt-1 text-xs text-[var(--ink-secondary)] leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </section>

        {/* Saved Documents Table */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">
              {t.dashboard.recentTitle}
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-[var(--ink-muted)] absolute top-1/2 -translate-y-1/2 start-3" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.dashboard.searchPlaceholder}
                  className="h-9 w-56 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] ps-8 pe-3 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--brand-primary)]"
                />
              </div>

              <div className="flex items-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5 text-xs">
                {(["all", "research", "cv", "presentation", "admin"] as const).map(
                  (kind) => (
                    <button
                      key={kind}
                      type="button"
                      onClick={() => setTypeFilter(kind)}
                      className={`rounded-full px-3 py-1 transition-colors ${
                        typeFilter === kind
                          ? "bg-[var(--ink-primary)] text-[var(--bg-canvas)] font-medium"
                          : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      {kind === "all" ? t.dashboard.allTypes : typeLabel(kind)}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-strong)] p-10 text-center space-y-2">
              <FileText className="h-6 w-6 mx-auto text-[var(--ink-muted)]" />
              <p className="text-sm font-medium text-[var(--ink-primary)]">
                {t.dashboard.emptyTitle}
              </p>
              <p className="text-xs text-[var(--ink-secondary)]">
                {t.dashboard.emptySubtitle}
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] divide-y divide-[var(--border-hairline)] overflow-hidden">
              {filtered.map((doc) => (
                <div
                  key={doc.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 hover:bg-[var(--bg-muted)]/40 transition-colors"
                >
                  <div
                    className="min-w-0 flex-1 cursor-pointer"
                    onClick={() => router.push(getDocHref(doc))}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-muted)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)] shrink-0">
                        {typeLabel(doc.type)}
                      </span>
                      <h3 className="truncate text-sm font-medium text-[var(--ink-primary)]">
                        {doc.title}
                      </h3>
                    </div>
                    <p className="mt-1 text-xs text-[var(--ink-muted)] truncate">
                      {doc.type === "research"
                        ? `${getUniversityById(doc.universityId)[locale]} · ${
                            doc.depth === "indepth" ? "12-20p" : "10-12p"
                          }`
                        : doc.type === "cv"
                          ? `${doc.fullName} · ${doc.jobTitle}`
                          : doc.type === "presentation"
                            ? `${doc.slides.length} slides · ${doc.university}`
                            : `${doc.institution} · ${doc.dateStr}`}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <Link
                      href={getDocHref(doc)}
                      className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors"
                    >
                      {t.dashboard.open}
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleExport(doc)}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] px-2.5 py-1 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors"
                      title={doc.type === "presentation" ? "PPTX" : "DOCX"}
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{doc.type === "presentation" ? "PPTX" : "Word"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateDocument(doc.id)}
                      className="p-1.5 rounded-full text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)]"
                      title={t.dashboard.duplicate}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                      const msg =
                        locale === "ar"
                          ? "حذف هذا المستند نهائياً؟"
                          : locale === "fr"
                            ? "Supprimer ce document définitivement ?"
                            : "Delete this document permanently?";
                      if (window.confirm(msg)) deleteDocument(doc.id);
                    }}
                      className="p-1.5 rounded-full text-[var(--ink-secondary)] hover:bg-red-500/10 hover:text-red-600"
                      title={t.dashboard.delete}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
