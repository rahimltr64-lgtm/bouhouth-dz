"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { Download, Search, Trash2, Upload } from "lucide-react";
import { saveAs } from "file-saver";
import { AppShell } from "@/components/AppShell";
import { useApp } from "@/context/AppContext";

export default function ArchivePage() {
  const { locale, t, documents, deleteDocument, clearAllDocuments, importDocuments } =
    useApp();
  const [search, setSearch] = useState("");
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const items = documents.filter((d) =>
    d.title.toLowerCase().includes(search.trim().toLowerCase())
  );

  const handleBackup = () => {
    const blob = new Blob([JSON.stringify(documents, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    saveAs(blob, `bouhouth-dz-backup-${new Date().toISOString().slice(0, 10)}.json`);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const txt = await file.text();
      const parsed = JSON.parse(txt);
      if (Array.isArray(parsed)) {
        const added = importDocuments(parsed);
        setImportMsg(
          locale === "ar"
            ? `تم استيراد ${added} مستند.`
            : locale === "fr"
              ? `${added} document(s) importé(s).`
              : `${added} document(s) imported.`
        );
      } else {
        throw new Error("invalid");
      }
    } catch {
      setImportMsg(
        locale === "ar"
          ? "الملف غير صالح. اختر نسخة احتياطية JSON صحيحة."
          : locale === "fr"
            ? "Fichier invalide. Choisissez une sauvegarde JSON valide."
            : "Invalid file. Choose a valid JSON backup."
      );
    }
    e.target.value = "";
  };

  return (
    <AppShell breadcrumb={t.nav.archive}>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold">{t.nav.archive}</h1>
            <p className="text-xs text-[var(--ink-secondary)] mt-1">
              {locale === "ar"
                ? "جميع مستنداتك محفوظة محلياً في متصفحك بشكل مجاني ويمكنك أخذ نسخة احتياطية JSON."
                : "All documents are saved locally in your browser free of charge. Export or restore JSON backups anytime."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleBackup}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium hover:border-[var(--border-strong)]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{locale === "ar" ? "نسخ احتياطي JSON" : "Backup JSON"}</span>
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium hover:border-[var(--border-strong)]"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{locale === "ar" ? "استيراد JSON" : "Import JSON"}</span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              aria-label={locale === "ar" ? "استيراد نسخة احتياطية JSON" : "Import JSON backup"}
              onChange={handleImport}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => {
                const msg =
                  locale === "ar"
                    ? "سيتم حذف كل المستندات المحفوظة على هذا الجهاز نهائياً. هل أنت متأكد؟ (يُنصح بأخذ نسخة احتياطية أولاً)"
                    : locale === "fr"
                      ? "Tous les documents enregistrés sur cet appareil seront supprimés définitivement. Continuer ? (faites d'abord une sauvegarde)"
                      : "All documents saved on this device will be deleted permanently. Continue? (make a backup first)";
                if (window.confirm(msg)) clearAllDocuments();
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>
                {locale === "ar" ? "حذف الكل" : locale === "fr" ? "Tout supprimer" : "Delete all"}
              </span>
            </button>
          </div>
        </div>

        {importMsg && (
          <p role="status" className="text-xs text-[var(--ink-secondary)]">
            {importMsg}
          </p>
        )}

        <div className="relative max-w-sm">
          <Search className="h-3.5 w-3.5 text-[var(--ink-muted)] absolute top-1/2 -translate-y-1/2 start-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.dashboard.searchPlaceholder}
            className="h-9 w-full rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] ps-8 pe-3 text-xs focus:outline-none focus:border-[var(--brand-primary)]"
          />
        </div>

        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] divide-y divide-[var(--border-hairline)]">
          {items.map((doc) => {
            const href =
              doc.type === "research"
                ? `/app/research/${doc.id}`
                : doc.type === "cv"
                  ? `/app/cv?id=${doc.id}`
                  : doc.type === "presentation"
                    ? `/app/presentations?id=${doc.id}`
                    : `/app/admin-docs?id=${doc.id}`;
            return (
              <div
                key={doc.id}
                className="flex items-center justify-between gap-4 px-4 py-3"
              >
                <div className="min-w-0">
                  <Link
                    href={href}
                    className="block truncate py-1 text-sm font-medium hover:text-[var(--brand-primary)]"
                  >
                    {doc.title}
                  </Link>
                  <p className="text-[11px] text-[var(--ink-muted)] font-mono-code mt-0.5">
                    {doc.type.toUpperCase()} · {doc.updatedAt.slice(0, 10)}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={href}
                    className="rounded-full border border-[var(--border-hairline)] px-3 py-1 text-xs font-medium hover:border-[var(--border-strong)]"
                  >
                    {t.dashboard.open}
                  </Link>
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
                    aria-label={t.dashboard.delete}
                    title={t.dashboard.delete}
                    className="p-1.5 rounded-full text-[var(--ink-muted)] hover:text-red-600 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
