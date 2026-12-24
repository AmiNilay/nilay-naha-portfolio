import "server-only";
import { stem, tokenize, tokenMatches } from "@/lib/server/chatText";

// ── Intents ───────────────────────────────────────────────────────────────────
export type IntentName =
  | "greeting" | "thanks" | "farewell" | "projects" | "experience" | "currentRole" | "education" | "skills"
  | "aiTools" | "contact" | "location" | "availability" | "certifications" | "blog" | "testimonials"
  | "summary" | "resume" | "github" | "linkedin";

export const INTENT_KEYWORDS: Record<IntentName, string[]> = {
  greeting: ["hi", "hello", "hey", "morning", "evening", "yo", "namaste", "sup"],
  thanks: ["thank", "thanks", "thx", "appreciate", "great", "awesome", "helpful", "cool"],
  farewell: ["bye", "goodbye", "later", "cya"],
  projects: ["project", "build", "app", "showcase", "develop"],
  experience: ["experience", "work", "intern", "company", "role", "professional", "industry", "employ", "fresher"],
  currentRole: ["current", "currently", "now", "present"],
  education: ["education", "study", "degree", "university", "btech", "b.tech", "diploma", "cgpa", "graduate", "graduation", "academic", "qualification"],
  skills: ["skill", "language", "framework", "proficient", "expertise", "know", "familiar", "backend", "frontend", "database"],
  aiTools: ["ai", "tool", "claude", "chatgpt", "copilot", "cursor", "gemini", "machinelearning", "deep", "learning"],
  contact: ["contact", "touch", "message", "connect", "call"],
  location: ["location", "where", "from", "relocate", "relocation", "remote", "country"],
  availability: ["available", "availability", "open", "opportunity", "notice", "start", "join", "hire", "freelance"],
  certifications: ["certification", "course", "training", "credential", "badge"],
  blog: ["blog", "write", "publication", "read", "latest"],
  testimonial: [] as never,
  testimonials: ["testimonial", "say", "colleague", "reference", "feedback", "endorse"],
  summary: ["who", "yourself", "introduce", "summary", "overview", "background", "profile", "bio"],
  resume: ["resume"],
  github: ["github", "repo", "repository", "code", "source"],
  linkedin: ["linkedin"],
} as Record<IntentName, string[]>;

export function detectIntents(raw: string, tokens: string[]) {
  const scores = new Map<IntentName, number>();
  const lower = raw.toLowerCase();
  (Object.keys(INTENT_KEYWORDS) as IntentName[]).forEach((intent) => {
    const words = INTENT_KEYWORDS[intent] || [];
    let s = 0;
    for (const w of words) {
      if (tokens.some((t) => tokenMatches(t, stem(w)))) s += 1;
      else if (/^[a-z]+$/.test(w) && new RegExp(`\\b${w}\\b`).test(lower)) s += 1; // stopword-like cues ("who", "where")
    }
    if (s) scores.set(intent, s);
  });
  // "Tell me about him", "quick overview", "introduce yourself": always a request for the summary.
  const asksOverview =
    /\b(tell|talk) (me|us) (more )?about (him|nilay|yourself|you|this (guy|person|developer|candidate))\b/.test(lower) ||
    /\b(overview|summary|introduction|intro|introduce|bio)\b/.test(lower);
  if (asksOverview) scores.set("summary", Math.max(scores.get("summary") || 0, 2));
  // Otherwise "who / background" only means *him* when the question is about him or the assistant.
  else if (scores.has("summary") && !/\b(he|him|his|nilay|you|your|yourself|candidate|developer|engineer)\b/i.test(lower)) {
    scores.delete("summary");
  }
  return Array.from(scores.entries()).sort((a, b) => b[1] - a[1]);
}

// Factual topics are answered from live content in preference to static rules.
export const LIVE_PRIORITY: IntentName[] = [
  "projects", "experience", "currentRole", "education", "skills", "aiTools", "contact", "location",
  "certifications", "blog", "testimonials", "github", "linkedin",
];

const LIVE_WORDS = new Set(LIVE_PRIORITY.flatMap((i) => INTENT_KEYWORDS[i] || []).map(stem));

/**
 * Returns the best phrase-match score (1.25 = every word of a keyword phrase
 * present) and whether that phrase contains a word the live intents don't
 * cover — e.g. "fresher", "website" — meaning the curated answer is more
 * specific than the live one.
 */
const isLiveWord = (k: string) => LIVE_WORDS.has(k) || Array.from(LIVE_WORDS).some((w) => tokenMatches(k, w));
export const normalizePhrase = (s: string) => ` ${s.toLowerCase().replace(/[^a-z0-9+#]+/g, " ").trim()} `;

export function scoreRule(rule: any, tokens: string[], raw: string) {
  let best = { score: 0, specific: false };
  if (!tokens.length) return best;
  const question = normalizePhrase(raw);
  for (const phrase of rule.keywords || []) {
    const kt = tokenize(String(phrase));
    if (!kt.length) continue;
    const matched = kt.filter((k) => tokens.some((t) => tokenMatches(t, k)));
    let score = matched.length / kt.length + (matched.length === kt.length ? 0.25 : 0);
    // The question contains this exact phrase: strongest possible signal.
    if (question.includes(normalizePhrase(String(phrase)))) score += 1;
    if (score > best.score) best = { score, specific: matched.some((k) => !isLiveWord(k)) };
  }
  return best;
}
