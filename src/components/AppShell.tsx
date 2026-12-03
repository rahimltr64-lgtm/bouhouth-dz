"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Archive,
  BookOpen,
  FileCheck2,
  FileText,
  HelpCircle,
  Languages,
  LayoutDashboard,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  Presentation,
  Settings,
  Sparkles,
  Sun,
  UserCheck,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import type { AppLocale } from "@/types/bouhout";

export function AppShell({
  breadcrumb,
  children,
}: {
  breadcrumb: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { locale, setLocale, t, theme, toggleTheme, settings, storageError } = useApp();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    {
      href: "/app/dashboard",
      label: t.nav.dashboard,
      icon: LayoutDashboard,
      active:
        pathname === "/" ||
        pathname === "/app/dashboard" ||
        pathname?.startsWith("/en/app/dashboard") ||
        pathname?.startsWith("/ar/app/dashboard"),
    },
    {
      href: "/app/archive",
      label: t.nav.archive,
      icon: Archive,
      active: pathname?.startsWith("/app/archive"),
    },
    {
      href: "/app/research/new",
      label: t.nav.research,
      icon: BookOpen,
      active: pathname?.startsWith("/app/research"),
    },
    {
      href: "/app/cv",
      label: t.nav.cvs,
      icon: UserCheck,
      active: pathname?.startsWith("/app/cv"),
    },
    {
      href: "/app/presentations",
      label: t.nav.presentations,
      icon: Presentation,
      active: pathname?.startsWith("/app/presentations"),
    },
    {
      href: "/app/admin-docs",
      label: t.nav.adminDocs,
      icon: FileCheck2,
      active: pathname?.startsWith("/app/admin-docs"),
    },
  ];

  const bottomItems = [
    {
      href: "/app/settings",
      label: t.nav.settings,
      icon: Settings,
      active: pathname?.startsWith("/app/settings"),
    },
    {
      href: "/app/help",
      label: t.nav.help,
      icon: HelpCircle,
      active: pathname?.startsWith("/app/help"),
    },
  ];

  const cycleLanguage = () => {
    const order: AppLocale[] = ["ar", "en", "fr"];
    const next = order[(order.indexOf(locale) + 1) % order.length];
    setLocale(next);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-3 select-none">
      <div className="space-y-4">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2 pt-1">
          <Link
            href="/app/dashboard"
            className="flex items-center gap-2.5 font-semibold tracking-tight text-[var(--ink-primary)]"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--ink-primary)] text-[var(--bg-canvas)] text-xs font-bold">
              ب
            </span>
            {!collapsed && <span className="text-[15px]">{t.appName}</span>}
          </Link>
        </div>

        {/* Primary Pill CTA matching Bouhout */}
        <Link
          href="/app/research/new"
          onClick={() => setMobileOpen(false)}
          className={`flex items-center justify-center gap-2 rounded-full bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium transition-colors ${
            collapsed ? "h-10 w-10 mx-auto" : "h-10 px-4 w-full"
          }`}
        >
          <PlusCircle className="h-4 w-4 shrink-0" />
          {!collapsed && <span>{t.nav.create}</span>}
        </Link>

        {/* Main Navigation */}
        <nav className="space-y-0.5" aria-label="Primary">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                  item.active
                    ? "bg-[var(--bg-muted)] text-[var(--ink-primary)] font-medium"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]/60 hover:text-[var(--ink-primary)]"
                } ${collapsed ? "justify-center" : ""}`}
                title={collapsed ? item.label : undefined}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section */}
      <div className="space-y-3 border-t border-[var(--border-hairline)] pt-3">
        <nav className="space-y-0.5" aria-label="Utility">
          {bottomItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                  item.active
                    ? "bg-[var(--bg-muted)] text-[var(--ink-primary)] font-medium"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]/60 hover:text-[var(--ink-primary)]"
                } ${collapsed ? "justify-center" : ""}`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User Profile Pill */}
        {!collapsed && (
          <Link
            href="/app/settings"
            className="flex items-center gap-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-2 hover:border-[var(--border-strong)] transition-colors"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] text-[var(--brand-primary)] text-xs font-semibold">
              {(settings.fullName || "A").slice(0, 1)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-[var(--ink-primary)]">
                {settings.fullName}
              </p>
              <p className="truncate text-[11px] text-[var(--ink-muted)]">
                {settings.email}
              </p>
            </div>
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Desktop Sidebar */}
      <aside
        className={`no-print hidden md:block shrink-0 border-e border-[var(--border-hairline)] bg-[var(--bg-sidebar)] transition-all duration-200 ${
          collapsed ? "w-[68px]" : "w-[232px]"
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-[250px] bg-[var(--bg-sidebar)] border-e border-[var(--border-hairline)] h-full">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute top-3 end-3 p-1.5 rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar matching Bouhout */}
        <header className="no-print sticky top-0 z-30 h-14 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-1.5 rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)]"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="hidden md:inline-flex p-1.5 rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink-primary)] transition-colors"
              aria-label="Toggle sidebar"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
            <div className="flex items-center gap-2 text-sm text-[var(--ink-secondary)] truncate">
              <FileText className="h-3.5 w-3.5 text-[var(--ink-muted)] shrink-0" />
              <span className="truncate font-medium text-[var(--ink-primary)]">
                {breadcrumb}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Free Unlimited Pill instead of Paid Credits */}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--free-badge-border)] bg-[var(--free-badge-bg)] px-3 py-1 text-xs font-medium text-[var(--free-badge-ink)]">
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.topbar.unlimited}</span>
              <span className="sm:hidden">{t.dashboard.freeLabel}</span>
            </span>

            {/* Language Cycle */}
            <button
              type="button"
              onClick={cycleLanguage}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors"
              title={t.topbar.language}
              aria-label={`${t.topbar.language}: ${locale}`}
            >
              <Languages className="h-3.5 w-3.5" />
              <span className="uppercase">{locale}</span>
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors"
              title={t.topbar.toggleTheme}
              aria-label={t.topbar.toggleTheme}
            >
              {theme === "light" ? (
                <Moon className="h-3.5 w-3.5" />
              ) : (
                <Sun className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 min-w-0">
          {storageError && (
            <div
              role="alert"
              className="no-print mx-4 mt-4 rounded-xl border border-amber-300/60 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-xs text-amber-800 dark:text-amber-200"
            >
              {locale === "ar"
                ? "تعذّر الحفظ على هذا الجهاز (المساحة ممتلئة أو التخزين معطّل). صدّر نسخة احتياطية من الأرشيف الآن حتى لا تضيع أعمالك."
                : locale === "fr"
                  ? "Impossible d'enregistrer sur cet appareil (espace plein ou stockage désactivé). Exportez une sauvegarde depuis les archives maintenant."
                  : "Saving to this device failed (storage full or disabled). Export a backup from the archive now so your work is not lost."}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
