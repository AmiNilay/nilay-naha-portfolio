import "server-only";
import { plainText } from "@/lib/content";

// ── Text utilities ────────────────────────────────────────────────────────────
export const STOPWORDS = new Set(
  ("a an the is are was were be been am do does did have has had i you your yours me my we our us he his him she her " +
    "it its they them their what which who whom whose when where why how can could would should will shall may might " +
    "must of to in on at for from by with about as into like through over after before under again further then once " +
    "here there all any both each few more most other some such no nor not only own same so than too very just also " +
    "and or but if because until while tell show give know please hey hi hello nilay nilays naha s t").split(" ")
);

const SYNONYMS: Record<string, string> = {
  cv: "resume", résumé: "resume", uni: "university", college: "university", school: "university",
  gpa: "cgpa", grade: "cgpa", grades: "cgpa", marks: "cgpa", job: "work", jobs: "work", career: "work",
  employment: "work", employer: "company", companies: "company", firm: "company", internship: "intern",
  internships: "intern", projects: "project", portfolio: "project", built: "build", made: "build",
  created: "build", apps: "app", articles: "blog", article: "blog", posts: "blog", post: "blog", writing: "blog",
  written: "blog", wrote: "blog", qualification: "education", qualifications: "education", studied: "study",
  expertise: "skill", knowledge: "skill", employed: "work", resides: "location", whereabouts: "location", stack: "skill", skills: "skill", tech: "skill", technologies: "skill", technology: "skill", tools: "tool",
  languages: "language", reach: "contact", email: "contact", mail: "contact", phone: "contact", hire: "hire",
  hiring: "hire", recommendation: "testimonial", recommendations: "testimonial", reviews: "testimonial",
  testimonials: "testimonial", certificates: "certification", certificate: "certification",
  certifications: "certification", certified: "certification", llm: "ai", llms: "ai", genai: "ai",
  ml: "machinelearning", based: "location", live: "location", located: "location", city: "location",
};

export const stem = (w: string) => {
  if (w.length > 5 && w.endsWith("ing")) return w.slice(0, -3);
  if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (w.length > 4 && w.endsWith("ed")) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
};

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, " ")
    .replace(/[^a-z0-9+#.\s]/g, " ")
    .split(/\s+/)
    .map((w) => w.replace(/^\.+|\.+$/g, ""))
    .filter((w) => w && !STOPWORDS.has(w))
    .map((w) => SYNONYMS[w] || w)
    .map(stem);
}

export const compact = (s: string) => s.toLowerCase().replace(/[^a-z0-9+#]/g, "");

export const stripHtml = (s: unknown) =>
  String(s ?? "")
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&rsquo;/g, "'")
    .replace(/&quot;|&ldquo;|&rdquo;/g, '"')
    .replace(/\s+/g, " ")
    .trim();

function editDistanceAtMost1(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  // Two swapped letters ("porject") count as one typo.
  if (a.length === b.length) {
    const i = Array.from(a).findIndex((c, k) => c !== b[k]);
    if (i >= 0 && a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)) return true;
  }
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

export const tokenMatches = (q: string, k: string) =>
  q === k || (q.length >= 5 && k.length >= 5 && editDistanceAtMost1(q, k));

/** First few sentences of plain text, capped at roughly `max` characters. */
export function summarize(text: string, max = 320) {
  const clean = plainText(text);
  if (clean.length <= max) return clean;
  const sentences = clean.match(/[^.!?]+[.!?]+/g) || [clean];
  let out = "";
  for (const s of sentences) {
    if ((out + s).length > max) break;
    out += s;
  }
  return (out || clean.slice(0, max)).trim() + (out ? "" : "…");
}

/** Appends a period unless the text already ends with sentence punctuation. */
export const sentence = (s: string) => (/[.!?]$/.test(s.trim()) ? s.trim() : s.trim() + ".");

export const listJoin = (items: string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

/** Joins CMS fields, skipping missing ones (never prints "undefined"). */
export const fields = (...parts: unknown[]) => parts.filter(Boolean).join(" ");
