"use client";

import React, { useState } from "react";
import { Check, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useApp } from "@/context/AppContext";
import { ALGERIAN_UNIVERSITIES } from "@/data/universities";

export default function SettingsPage() {
  const { locale, t, settings, updateSettings } = useApp();
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 1600);
  };

  return (
    <AppShell breadcrumb={t.nav.settings}>
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Free Status Card */}
        <div className="rounded-2xl border border-[var(--free-badge-border)] bg-[var(--free-badge-bg)] p-5 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--free-badge-ink)]">
              <Sparkles className="h-4 w-4" />
              <span>{t.freeBadge}</span>
            </div>
            <p className="text-xs text-[var(--ink-secondary)]">{t.freeTagline}</p>
          </div>
          <span className="font-mono-code text-sm font-bold text-[var(--free-badge-ink)]">
            0 DZD / ∞
          </span>
        </div>

        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-5"
        >
          <h2 className="text-base font-semibold">
            {locale === "ar" ? "الملف الأكاديمي الافتراضي" : "Academic Profile Defaults"}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="set-fullname" className="text-xs font-medium">
                {locale === "ar" ? "الاسم الكامل" : "Full Name"}
              </label>
              <input
                id="set-fullname"
                type="text"
                value={settings.fullName}
                onChange={(e) => updateSettings({ fullName: e.target.value })}
                className="h-9 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-email" className="text-xs font-medium">
                {locale === "ar" ? "البريد الجامعي" : "Email"}
              </label>
              <input
                id="set-email"
                type="email"
                value={settings.email}
                onChange={(e) => updateSettings({ email: e.target.value })}
                className="h-9 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="set-university" className="text-xs font-medium">
                {locale === "ar" ? "الجامعة الافتراضية" : "Default University"}
              </label>
              <select
                id="set-university"
                value={settings.defaultUniversityId}
                onChange={(e) => updateSettings({ defaultUniversityId: e.target.value })}
                className="h-9 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
              >
                {ALGERIAN_UNIVERSITIES.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u[locale]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-faculty" className="text-xs font-medium">
                {locale === "ar" ? "الكلية الافتراضية" : "Default Faculty"}
              </label>
              <input
                id="set-faculty"
                type="text"
                value={settings.defaultFaculty}
                onChange={(e) => updateSettings({ defaultFaculty: e.target.value })}
                className="h-9 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="set-year" className="text-xs font-medium">
                {locale === "ar" ? "السنة الجامعية" : "Academic Year"}
              </label>
              <input
                id="set-year"
                type="text"
                value={settings.defaultAcademicYear}
                onChange={(e) => updateSettings({ defaultAcademicYear: e.target.value })}
                className="h-9 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-mono-code"
              />
            </div>
          </div>

          <hr className="border-[var(--border-hairline)]" />

          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold">
              {locale === "ar"
                ? "الذكاء الاصطناعي"
                : locale === "fr"
                  ? "Intelligence artificielle"
                  : "Artificial intelligence"}
            </h3>
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              {locale === "ar"
                ? "يعمل التوليد عبر خادم الموقع بنموذج Gemini مع البحث في الإنترنت، ولا تحتاج إلى أي مفتاح. تُحفظ أبحاثك على جهازك فقط."
                : locale === "fr"
                  ? "La génération passe par le serveur du site avec Gemini et la recherche web ; aucune clé n'est nécessaire. Vos recherches restent sur votre appareil."
                  : "Generation runs on the site's server with Gemini and web search, so you do not need any key. Your papers stay on your device only."}
            </p>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-primary)] text-white px-5 py-2 text-xs font-semibold"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{saved ? t.editor.saved : t.editor.saveFinish}</span>
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
