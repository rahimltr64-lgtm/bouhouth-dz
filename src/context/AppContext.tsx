"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { DICTIONARIES, type Dictionary } from "@/lib/i18n";
import { uid } from "@/lib/generator";
import type { AnyDocument, AppLocale, ThemeMode, UserSettings } from "@/types/bouhout";

// Storage keys are kept as they were so previously saved work is not lost.
const DOCS_STORAGE_KEY = "bouhout_free_docs_v1";
const SETTINGS_STORAGE_KEY = "bouhout_free_settings_v1";
const LOCALE_STORAGE_KEY = "bouhout_free_locale_v1";
const THEME_STORAGE_KEY = "bouhout_free_theme_v1";

const DOC_TYPES = ["research", "cv", "presentation", "admin"];

const DEFAULT_SETTINGS: UserSettings = {
  fullName: "",
  email: "",
  defaultUniversityId: "tipaza",
  defaultFaculty: "",
  defaultAcademicYear: defaultAcademicYear(),
};

function defaultAcademicYear(): string {
  const now = new Date();
  const start = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
  return `${start} / ${start + 1}`;
}

interface AppContextValue {
  locale: AppLocale;
  setLocale: (loc: AppLocale) => void;
  t: Dictionary;
  theme: ThemeMode;
  toggleTheme: () => void;
  documents: AnyDocument[];
  upsertDocument: (doc: AnyDocument) => void;
  updateDocument: (id: string, updater: (doc: AnyDocument) => AnyDocument) => void;
  deleteDocument: (id: string) => void;
  duplicateDocument: (id: string) => AnyDocument | null;
  clearAllDocuments: () => void;
  importDocuments: (docs: AnyDocument[]) => number;
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;
  storageError: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

/* ------------------------------ storage helpers ------------------------------ */
function readRaw(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function loadLocale(): AppLocale {
  const v = readRaw(LOCALE_STORAGE_KEY);
  return v === "ar" || v === "en" || v === "fr" ? v : "ar";
}

function loadTheme(): ThemeMode {
  return readRaw(THEME_STORAGE_KEY) === "dark" ? "dark" : "light";
}

function loadSettings(): UserSettings {
  const raw = readRaw(SETTINGS_STORAGE_KEY);
  if (!raw) return DEFAULT_SETTINGS;
  try {
    const parsed = JSON.parse(raw) as Partial<UserSettings> & Record<string, unknown>;
    const merged: UserSettings = {
      fullName: typeof parsed.fullName === "string" ? parsed.fullName : "",
      email: typeof parsed.email === "string" ? parsed.email : "",
      defaultUniversityId:
        typeof parsed.defaultUniversityId === "string" && parsed.defaultUniversityId
          ? parsed.defaultUniversityId
          : DEFAULT_SETTINGS.defaultUniversityId,
      defaultFaculty: typeof parsed.defaultFaculty === "string" ? parsed.defaultFaculty : "",
      defaultAcademicYear:
        typeof parsed.defaultAcademicYear === "string" && parsed.defaultAcademicYear
          ? parsed.defaultAcademicYear
          : DEFAULT_SETTINGS.defaultAcademicYear,
    };
    // Drop the placeholder identity that older versions pre-filled.
    if (merged.fullName === "أمينة بوعلام") merged.fullName = "";
    if (merged.email === "student@univ-alger.dz") merged.email = "";
    if (merged.defaultFaculty === "كلية العلوم الاقتصادية والتسيير") merged.defaultFaculty = "";
    return merged;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function isDocument(value: unknown): value is AnyDocument {
  if (!value || typeof value !== "object") return false;
  const d = value as Record<string, unknown>;
  return (
    typeof d.id === "string" &&
    d.id.length > 0 &&
    typeof d.type === "string" &&
    DOC_TYPES.includes(d.type) &&
    typeof d.title === "string"
  );
}

function loadDocuments(): AnyDocument[] {
  const raw = readRaw(DOCS_STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const out: AnyDocument[] = [];
    for (const item of parsed) {
      if (!isDocument(item)) continue;
      // Remove the sample documents older versions inserted automatically.
      if (item.id.startsWith("demo_")) continue;
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      out.push(item);
    }
    return out;
  } catch {
    return [];
  }
}

/* --------------------------------- provider --------------------------------- */
const subscribeNothing = () => () => {};

export function AppProvider({ children }: { children: React.ReactNode }) {
  // false on the server and during hydration, true afterwards: lets the provider
  // read localStorage synchronously without hydration mismatches.
  const isClient = useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false
  );
  if (!isClient) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div
          className="h-8 w-8 rounded-full border-2 border-[var(--border-strong)] border-t-[var(--brand-primary)] animate-spin"
          aria-label="Loading"
        />
      </div>
    );
  }
  return <AppProviderInner>{children}</AppProviderInner>;
}

function AppProviderInner({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<AppLocale>(loadLocale);
  const [theme, setTheme] = useState<ThemeMode>(loadTheme);
  const [documents, setDocuments] = useState<AnyDocument[]>(loadDocuments);
  const [settings, setSettings] = useState<UserSettings>(loadSettings);
  const [storageError, setStorageError] = useState(false);

  const documentsRef = useRef(documents);

  useEffect(() => {
    documentsRef.current = documents;
  }, [documents]);

  useEffect(() => {
    const html = document.documentElement;
    html.lang = locale;
    html.dir = locale === "ar" ? "rtl" : "ltr";
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // ignore
    }
  }, [locale]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  // Debounced persistence so typing in the editor does not rewrite storage on every key.
  const persistDocs = useCallback((docs: AnyDocument[]) => {
    try {
      localStorage.setItem(DOCS_STORAGE_KEY, JSON.stringify(docs));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => persistDocs(documents), 250);
    return () => clearTimeout(timer);
  }, [documents, persistDocs]);

  useEffect(() => {
    const flush = () => persistDocs(documentsRef.current);
    window.addEventListener("pagehide", flush);
    return () => window.removeEventListener("pagehide", flush);
  }, [persistDocs]);

  const setLocale = useCallback((loc: AppLocale) => setLocaleState(loc), []);
  const toggleTheme = useCallback(
    () => setTheme((prev) => (prev === "light" ? "dark" : "light")),
    []
  );

  const upsertDocument = useCallback((doc: AnyDocument) => {
    const updated = { ...doc, updatedAt: new Date().toISOString() } as AnyDocument;
    setDocuments((prev) =>
      prev.some((d) => d.id === updated.id)
        ? prev.map((d) => (d.id === updated.id ? updated : d))
        : [updated, ...prev]
    );
  }, []);

  const updateDocument = useCallback(
    (id: string, updater: (doc: AnyDocument) => AnyDocument) => {
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === id ? ({ ...updater(d), updatedAt: new Date().toISOString() } as AnyDocument) : d
        )
      );
    },
    []
  );

  const deleteDocument = useCallback((id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
  }, []);

  const duplicateDocument = useCallback(
    (id: string): AnyDocument | null => {
      const found = documentsRef.current.find((d) => d.id === id);
      if (!found) return null;
      const now = new Date().toISOString();
      const suffix = locale === "ar" ? "(نسخة)" : locale === "fr" ? "(copie)" : "(Copy)";
      const copy = {
        ...JSON.parse(JSON.stringify(found)),
        id: uid(found.type),
        title: `${found.title} ${suffix}`,
        createdAt: now,
        updatedAt: now,
      } as AnyDocument;
      setDocuments((prev) => [copy, ...prev]);
      return copy;
    },
    [locale]
  );

  const clearAllDocuments = useCallback(() => setDocuments([]), []);

  const importDocuments = useCallback((incoming: AnyDocument[]): number => {
    const existingIds = new Set(documentsRef.current.map((d) => d.id));
    const fresh: AnyDocument[] = [];
    for (const d of incoming) {
      if (!isDocument(d) || existingIds.has(d.id)) continue;
      existingIds.add(d.id);
      fresh.push(d);
    }
    if (fresh.length > 0) setDocuments((prev) => [...fresh, ...prev]);
    return fresh.length;
  }, []);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  return (
    <AppContext.Provider
      value={{
        locale,
        setLocale,
        t: DICTIONARIES[locale],
        theme,
        toggleTheme,
        documents,
        upsertDocument,
        updateDocument,
        deleteDocument,
        duplicateDocument,
        clearAllDocuments,
        importDocuments,
        settings,
        updateSettings,
        storageError,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
