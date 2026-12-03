import { connection, NextResponse } from "next/server";

// Note: `runtime` and `dynamic` exports are not supported with cacheComponents.
export const maxDuration = 60;

type Lang = "ar" | "en" | "fr";
type Depth = "standard" | "indepth";
type Kind = "intro" | "chapter" | "sub" | "conclusion" | "refs";

const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const DEFAULT_MODEL = "gemini-2.5-flash";
const SOURCES_MARK = "===SOURCES===";

/* ----------------------------- rate limiting ----------------------------- */
// Best-effort, per server instance. Protects the owner's API quota from abuse.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 90;
const hits = new Map<string, number[]>();

function allowRequest(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    hits.set(ip, recent);
    return false;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    for (const [key, list] of hits) {
      if (list.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
    }
  }
  return true;
}

function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

/* -------------------------------- helpers -------------------------------- */
function str(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function asLang(value: unknown): Lang {
  return value === "en" || value === "fr" ? value : "ar";
}

function asDepth(value: unknown): Depth {
  return value === "indepth" ? "indepth" : "standard";
}

function asKind(value: unknown): Kind {
  return value === "intro" || value === "chapter" || value === "conclusion" || value === "refs"
    ? value
    : "sub";
}

const LANG_NAME: Record<Lang, string> = {
  ar: "Modern Standard Arabic (العربية الفصحى الأكاديمية)",
  en: "formal academic English",
  fr: "formal academic French (français universitaire)",
};

function errorJson(message: string, status: number, code?: string) {
  return NextResponse.json({ error: message, code }, { status });
}

interface GeminiPart {
  text?: string;
}
interface GeminiResponse {
  candidates?: Array<{
    content?: { parts?: GeminiPart[] };
    finishReason?: string;
    groundingMetadata?: {
      groundingChunks?: Array<{ web?: { uri?: string; title?: string } }>;
    };
  }>;
  promptFeedback?: { blockReason?: string };
  error?: { message?: string };
}

interface CallOptions {
  system: string;
  prompt: string;
  search?: boolean;
  json?: boolean;
  schema?: Record<string, unknown>;
  temperature?: number;
  maxOutputTokens?: number;
}

async function callGemini(opts: CallOptions): Promise<{
  text: string;
  web: Array<{ title: string; uri: string }>;
}> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new HttpError("GEMINI_API_KEY is not configured on the server.", 503, "no_key");
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;

  const body: Record<string, unknown> = {
    systemInstruction: { parts: [{ text: opts.system }] },
    contents: [{ role: "user", parts: [{ text: opts.prompt }] }],
    generationConfig: {
      temperature: opts.temperature ?? 0.7,
      maxOutputTokens: opts.maxOutputTokens ?? 8192,
      ...(opts.json
        ? {
            responseMimeType: "application/json",
            ...(opts.schema ? { responseSchema: opts.schema } : {}),
          }
        : {}),
    },
  };
  // Gemini does not allow JSON mode together with the search tool.
  if (opts.search && !opts.json) body.tools = [{ google_search: {} }];

  let lastError: HttpError | null = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await new Promise((r) => setTimeout(r, 1500 * attempt));
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 52_000);
    try {
      const res = await fetch(`${GEMINI_BASE}/${encodeURIComponent(model)}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify(body),
        signal: controller.signal,
        cache: "no-store",
      });
      const data = (await res.json().catch(() => ({}))) as GeminiResponse;
      if (!res.ok) {
        const msg = data.error?.message || `Gemini error ${res.status}`;
        if (res.status === 429 || res.status >= 500) {
          lastError = new HttpError(msg, res.status === 429 ? 429 : 502, "upstream_busy");
          continue;
        }
        throw new HttpError(msg, 502, "upstream_error");
      }
      if (data.promptFeedback?.blockReason) {
        throw new HttpError("The request was blocked by the AI safety filter.", 422, "blocked");
      }
      const cand = data.candidates?.[0];
      const text = (cand?.content?.parts ?? [])
        .map((p) => p.text ?? "")
        .join("")
        .trim();
      if (!text) {
        lastError = new HttpError("The AI returned an empty answer.", 502, "empty");
        continue;
      }
      const seen = new Set<string>();
      const web: Array<{ title: string; uri: string }> = [];
      for (const chunk of cand?.groundingMetadata?.groundingChunks ?? []) {
        const uri = chunk.web?.uri;
        if (!uri || seen.has(uri)) continue;
        seen.add(uri);
        web.push({ title: (chunk.web?.title ?? "").trim(), uri });
      }
      return { text, web };
    } catch (err) {
      if (err instanceof HttpError) throw err;
      const aborted = err instanceof Error && err.name === "AbortError";
      lastError = new HttpError(
        aborted ? "The AI took too long to answer." : "Could not reach the AI service.",
        504,
        "network"
      );
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError ?? new HttpError("Unknown AI error.", 502);
}

class HttpError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/* ------------------------------- text cleanup ------------------------------ */
function cleanBody(raw: string): string {
  return raw
    .replace(/\r/g, "")
    .replace(/```[a-z]*\n?/gi, "")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/^\s*[*•]\s+/gm, "- ")
    .replace(/\[\d+(?:[,\s]+\d+)*\]/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function cleanRef(line: string): string {
  return line
    .replace(/^\s*(?:[-*•]|\d+[.)]|\[\d+\])\s*/, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .trim();
}

function splitSources(raw: string): { body: string; refs: string[] } {
  const idx = raw.indexOf(SOURCES_MARK);
  if (idx === -1) {
    // Tolerate small variations of the marker.
    const m = raw.match(/\n\s*={2,}\s*SOURCES\s*={2,}\s*\n/i);
    if (!m || m.index === undefined) return { body: cleanBody(raw), refs: [] };
    return {
      body: cleanBody(raw.slice(0, m.index)),
      refs: parseRefs(raw.slice(m.index + m[0].length)),
    };
  }
  return {
    body: cleanBody(raw.slice(0, idx)),
    refs: parseRefs(raw.slice(idx + SOURCES_MARK.length)),
  };
}

function parseRefs(block: string): string[] {
  return block
    .split("\n")
    .map(cleanRef)
    .filter((l) => l.length > 12 && !/^(none|لا يوجد|aucune?)$/i.test(l))
    .slice(0, 12);
}

/* --------------------------------- prompts --------------------------------- */
function wordTarget(kind: Kind, level: 1 | 2, depth: Depth): [number, number] {
  const deep = depth === "indepth";
  if (kind === "intro") return deep ? [450, 600] : [300, 420];
  if (kind === "conclusion") return deep ? [350, 480] : [250, 340];
  if (level === 1) return deep ? [220, 320] : [150, 230];
  return deep ? [420, 600] : [280, 400];
}

function methodologyNote(lang: Lang): string {
  if (lang === "ar") {
    return (
      "اتبع المنهجية المعتمدة في الجامعات الجزائرية: تسلسل منطقي من العام إلى الخاص، " +
      "تعريفات دقيقة للمفاهيم، عرض لآراء الباحثين وتباينها، ربط كل فكرة بما قبلها، " +
      "ولغة علمية رصينة غير إنشائية وبلا حشو أو تكرار."
    );
  }
  if (lang === "fr") {
    return (
      "Suis la méthodologie universitaire algérienne : progression du général au particulier, " +
      "définitions précises des concepts, confrontation des positions des auteurs, " +
      "enchaînements logiques, style scientifique sobre sans remplissage ni répétitions."
    );
  }
  return (
    "Follow Algerian university methodology: move from general to specific, define concepts " +
    "precisely, compare scholars' positions, link each idea to the previous one, and keep a " +
    "sober scientific style with no filler or repetition."
  );
}

function citationRule(style: "apa" | "traditional", lang: Lang): string {
  if (style === "apa") {
    return lang === "ar"
      ? "داخل النص استشهد بنظام APA بصيغة (اسم العائلة، السنة) أو (اسم العائلة، السنة، ص) ."
      : "Cite in the text with APA author–date format, e.g. (Surname, 2019).";
  }
  return lang === "ar"
    ? "داخل النص استخدم رقماً مرجعياً بين قوسين مربعين مثل (1) ثم فصّل في قائمة المصادر بالنمط التقليدي (المؤلف، العنوان، دار النشر، البلد، الطبعة، السنة، الصفحة)."
    : "Cite in the text with numbered markers like (1) and list full traditional-style entries (author, title, publisher, place, edition, year, page) in the sources list.";
}

const PLAN_SCHEMA = {
  type: "ARRAY",
  items: {
    type: "OBJECT",
    properties: {
      title: { type: "STRING" },
      level: { type: "INTEGER" },
      kind: { type: "STRING", enum: ["intro", "chapter", "sub", "conclusion"] },
    },
    required: ["title", "level", "kind"],
  },
};

/* --------------------------------- actions --------------------------------- */
async function handlePlan(input: Record<string, unknown>) {
  const title = str(input.title, 300);
  if (title.length < 4) throw new HttpError("Research title is required.", 400, "bad_input");
  const field = str(input.field, 120);
  const lang = asLang(input.language);
  const depth = asDepth(input.depth);
  const chapters = depth === "indepth" ? "3 to 4" : "2 to 3";

  const system =
    `You are an expert supervisor of university theses in Algerian universities. ` +
    `Write every title in ${LANG_NAME[lang]}. ${methodologyNote(lang)}`;
  const prompt =
    `Design the outline of a university research paper.\n` +
    `Title: "${title}"\nField: "${field || "general"}"\n\n` +
    `Rules:\n` +
    `- Order: one level-1 introduction (kind "intro", covering context, problem statement, hypotheses or guiding questions, importance, objectives, method and structure), ` +
    `then ${chapters} level-1 chapters (kind "chapter"), each followed by 2 to 3 level-2 subsections (kind "sub"), ` +
    `then one level-1 conclusion (kind "conclusion") with findings and recommendations.\n` +
    `- Titles must be specific to THIS topic, never generic like "Chapter 1".\n` +
    `- ${lang === "ar" ? 'Use the Algerian numbering: "المبحث الأول: ..." for chapters and "المطلب الأول: ..." for subsections.' : "Prefix chapters with 'Chapter 1:' style numbering (or 'Chapitre 1 :' in French) and subsections with '1.1' style numbering."}\n` +
    `- Do not include a references section. Return only the JSON array.`;

  const { text } = await callGemini({
    system,
    prompt,
    json: true,
    schema: PLAN_SCHEMA,
    temperature: 0.5,
    maxOutputTokens: 3000,
  });

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    const m = text.match(/\[[\s\S]*\]/);
    parsed = m ? JSON.parse(m[0]) : null;
  }
  if (!Array.isArray(parsed)) throw new HttpError("Could not read the outline from the AI.", 502, "bad_output");

  const sections = parsed
    .map((raw) => {
      const item = raw as Record<string, unknown>;
      const kind = asKind(item.kind);
      const level: 1 | 2 = item.level === 2 || kind === "sub" ? 2 : 1;
      return { title: str(item.title, 200), level, kind: kind === "refs" ? ("sub" as Kind) : kind };
    })
    .filter((s) => s.title)
    .slice(0, 30);
  if (sections.length < 4) throw new HttpError("The AI outline was too short.", 502, "bad_output");
  return { sections };
}

async function handleSection(input: Record<string, unknown>) {
  const title = str(input.title, 300);
  const sectionTitle = str(input.sectionTitle, 300);
  if (!title || !sectionTitle) throw new HttpError("Missing title or section.", 400, "bad_input");
  const field = str(input.field, 120);
  const course = str(input.course, 120);
  const lang = asLang(input.language);
  const depth = asDepth(input.depth);
  const kind = asKind(input.kind);
  const level: 1 | 2 = input.level === 2 ? 2 : 1;
  const style = input.citationStyle === "traditional" ? "traditional" : "apa";
  const outline = Array.isArray(input.outline)
    ? input.outline.map((o) => str(o, 200)).filter(Boolean).slice(0, 40)
    : [];
  const previousTail = str(input.previousTail, 700);
  const hint = str(input.hint, 500);
  const [minW, maxW] = wordTarget(kind, level, depth);

  const system =
    `You are a distinguished university professor and academic writer. You write in ${LANG_NAME[lang]}. ` +
    `${methodologyNote(lang)} ` +
    `Ground factual claims in real, verifiable scholarship found through search (books, peer-reviewed articles, official reports, laws and statistics). ` +
    `NEVER invent authors, titles, years, page numbers, statistics or quotations. If you cannot verify a source, state the idea without citing it. ` +
    `Output plain text only: no markdown, no headings, no bullet symbols, no bold. Separate paragraphs with a blank line.`;

  const prompt =
    `Research paper title: "${title}"\n` +
    `Field: "${field || "general"}"${course ? `\nCourse / module: "${course}"` : ""}\n` +
    `Full outline (for coherence, do not repeat other sections' content):\n${outline.map((o, i) => `${i + 1}. ${o}`).join("\n")}\n\n` +
    `Write ONLY the body of this section: "${sectionTitle}" (${
      kind === "intro"
        ? "introduction"
        : kind === "conclusion"
          ? "conclusion"
          : level === 1
            ? "chapter opening: briefly frame the chapter and announce its subsections, without covering their details"
            : "subsection"
    }).\n` +
    `Length: ${minW} to ${maxW} words.\n` +
    `${citationRule(style, lang)}\n` +
    (kind === "intro"
      ? `The introduction must contain, as flowing prose (not labelled lists): the context, the problem statement phrased as a clear main question with sub-questions, the hypotheses or guiding assumptions, the importance of the topic, the objectives, the method followed, and a short announcement of the plan.\n`
      : "") +
    (kind === "conclusion"
      ? `The conclusion must synthesise the real findings of the previous sections, answer the problem statement, and end with practical recommendations and openings for future research. Do not introduce new sources.\n`
      : "") +
    (previousTail ? `The previous section ended with: "${previousTail}". Continue smoothly without repeating it.\n` : "") +
    (hint ? `Extra instruction from the student: ${hint}\n` : "") +
    `\nAfter the body, on a new line write exactly ${SOURCES_MARK} and then list, one per line, the FULL references (in ${
      style === "apa" ? "APA 7 style" : "traditional Arabic/French academic style"
    }) of every work you cited in this section, with URL or DOI when it exists. Only list works you actually cited and are confident exist. If none, write nothing after the marker.`;

  const { text, web } = await callGemini({
    system,
    prompt,
    search: true,
    temperature: 0.6,
    maxOutputTokens: depth === "indepth" ? 4096 : 3072,
  });

  const { body, refs } = splitSources(text);
  if (body.split(/\s+/).length < 40) throw new HttpError("The generated text was too short.", 502, "short");
  return { content: body, references: refs, webSources: web.slice(0, 8) };
}

/* ---------------------------------- routes --------------------------------- */
export async function GET() {
  // Opt out of prerendering: the env var must be read at request time, not build time.
  await connection();
  return NextResponse.json({ configured: Boolean(process.env.GEMINI_API_KEY) });
}

export async function POST(req: Request) {
  try {
    if (!allowRequest(clientIp(req))) {
      return errorJson("Too many requests. Please wait a few minutes.", 429, "rate_limited");
    }
    const raw = await req.text();
    if (raw.length > 30_000) return errorJson("Request too large.", 413, "too_large");
    let input: Record<string, unknown>;
    try {
      input = JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return errorJson("Invalid JSON.", 400, "bad_input");
    }

    if (input.action === "plan") return NextResponse.json(await handlePlan(input));
    if (input.action === "section") return NextResponse.json(await handleSection(input));
    return errorJson("Unknown action.", 400, "bad_input");
  } catch (err) {
    if (err instanceof HttpError) return errorJson(err.message, err.status, err.code);
    return errorJson("Unexpected server error.", 500, "server");
  }
}
