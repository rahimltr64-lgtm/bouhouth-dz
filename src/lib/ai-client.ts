import type { AppLocale, CitationStyle, ResearchDepth, ResearchSection } from "@/types/bouhout";

export class AiError extends Error {
  code: string;
  status: number;
  constructor(message: string, code = "unknown", status = 0) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

async function post<T>(payload: Record<string, unknown>): Promise<T> {
  let res: Response;
  try {
    res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new AiError("network", "network");
  }
  const data = (await res.json().catch(() => ({}))) as { error?: string; code?: string };
  if (!res.ok) throw new AiError(data.error || "AI error", data.code || "unknown", res.status);
  return data as T;
}

export async function fetchAiStatus(): Promise<boolean> {
  try {
    const res = await fetch("/api/ai", { cache: "no-store" });
    const data = (await res.json()) as { configured?: boolean };
    return Boolean(data.configured);
  } catch {
    return false;
  }
}

export interface AiPlanItem {
  title: string;
  level: 1 | 2;
  kind: ResearchSection["kind"];
}

export async function aiPlan(params: {
  title: string;
  field: string;
  language: AppLocale;
  depth: ResearchDepth;
}): Promise<AiPlanItem[]> {
  const data = await post<{ sections: AiPlanItem[] }>({ action: "plan", ...params });
  return data.sections;
}

export interface AiSectionResult {
  content: string;
  references: string[];
  webSources: Array<{ title: string; uri: string }>;
}

export interface AiSectionParams {
  title: string;
  field: string;
  course: string;
  language: AppLocale;
  depth: ResearchDepth;
  citationStyle: CitationStyle;
  section: Pick<ResearchSection, "title" | "kind" | "level">;
  outline: string[];
  previousTail?: string;
  hint?: string;
}

/** One section, with up to `retries` extra attempts on transient failures. */
export async function aiSection(params: AiSectionParams, retries = 2): Promise<AiSectionResult> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await post<AiSectionResult>({
        action: "section",
        title: params.title,
        field: params.field,
        course: params.course,
        language: params.language,
        depth: params.depth,
        citationStyle: params.citationStyle,
        sectionTitle: params.section.title,
        kind: params.section.kind,
        level: params.section.level,
        outline: params.outline,
        previousTail: params.previousTail,
        hint: params.hint,
      });
    } catch (err) {
      lastErr = err;
      if (err instanceof AiError && ["no_key", "bad_input", "blocked", "rate_limited"].includes(err.code)) {
        throw err;
      }
      if (attempt < retries) await new Promise((r) => setTimeout(r, 2500 * (attempt + 1)));
    }
  }
  throw lastErr instanceof Error ? lastErr : new AiError("AI error");
}

/** Run `worker` over `items` with limited concurrency, keeping result order. */
export async function runPool<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T, index: number) => Promise<R>,
  onDone?: (completed: number, total: number) => void
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  let completed = 0;
  const lanes = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (true) {
      const i = next++;
      if (i >= items.length) return;
      results[i] = await worker(items[i], i);
      completed++;
      onDone?.(completed, items.length);
    }
  });
  await Promise.all(lanes);
  return results;
}

function normaliseRef(ref: string): string {
  return ref.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "").slice(0, 70);
}

/** Merge reference lists, remove duplicates, sort alphabetically. */
export function mergeReferences(existing: string[], incoming: string[], locale: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const ref of [...existing, ...incoming]) {
    const clean = ref.trim();
    if (!clean) continue;
    const key = normaliseRef(clean);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
  }
  return out.sort((a, b) => a.localeCompare(b, locale));
}

export function webSourcesToReferences(
  sources: Array<{ title: string; uri: string }>,
  language: AppLocale
): string[] {
  const label = language === "ar" ? "مصدر إلكتروني" : language === "fr" ? "Source en ligne" : "Online source";
  return sources.map((s) => `${s.title || label}. ${s.uri}`);
}

export function describeAiError(err: unknown, locale: AppLocale): string {
  const code = err instanceof AiError ? err.code : "unknown";
  const ar: Record<string, string> = {
    no_key: "خدمة الذكاء الاصطناعي غير مفعّلة على الخادم بعد (مفتاح Gemini غير مضبوط).",
    rate_limited: "طلبات كثيرة في وقت قصير. انتظر بضع دقائق ثم أعد المحاولة.",
    upstream_busy: "خدمة الذكاء الاصطناعي مزدحمة حالياً. أعد المحاولة بعد قليل.",
    network: "تعذّر الاتصال بالخادم. تحقق من الإنترنت ثم أعد المحاولة.",
    blocked: "رفض نظام الأمان توليد هذا المحتوى. جرّب صياغة مختلفة للعنوان.",
    bad_input: "بيانات غير مكتملة. تأكد من كتابة عنوان البحث.",
  };
  const en: Record<string, string> = {
    no_key: "The AI service is not enabled on the server yet (Gemini key is missing).",
    rate_limited: "Too many requests in a short time. Wait a few minutes and try again.",
    upstream_busy: "The AI service is busy right now. Please try again shortly.",
    network: "Could not reach the server. Check your connection and retry.",
    blocked: "The safety system refused this content. Try rephrasing the title.",
    bad_input: "Incomplete input. Make sure the research title is filled in.",
  };
  const fr: Record<string, string> = {
    no_key: "Le service d'IA n'est pas encore activé sur le serveur (clé Gemini manquante).",
    rate_limited: "Trop de requêtes en peu de temps. Patientez quelques minutes puis réessayez.",
    upstream_busy: "Le service d'IA est saturé. Réessayez dans un instant.",
    network: "Impossible de joindre le serveur. Vérifiez votre connexion.",
    blocked: "Le système de sécurité a refusé ce contenu. Reformulez le titre.",
    bad_input: "Saisie incomplète. Renseignez le titre de la recherche.",
  };
  const table = locale === "ar" ? ar : locale === "fr" ? fr : en;
  return (
    table[code] ??
    (locale === "ar"
      ? "حدث خطأ أثناء التوليد. أعد المحاولة."
      : locale === "fr"
        ? "Une erreur est survenue pendant la génération."
        : "Something went wrong while generating. Please retry.")
  );
}
