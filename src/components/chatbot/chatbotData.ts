export const NO_TRANSLATION_NOTE =
  "Replying in English — translation runs on-device and needs a recent Chrome or Edge browser.";

export interface LinkItem {
  label: string;
  url: string;
}

export interface Message {
  id: string;
  role: "bot" | "user";
  content: string;
  links?: LinkItem[];
  quickReplies?: string[];
  resumeUrl?: string;
  animate?: boolean;
}

export interface Rule {
  keywords: string[];
  answer: string;
  quickReplies?: string[];
  links?: LinkItem[];
}

export const STARTERS = [
  "Give me a quick overview",
  "What projects has he built?",
  "What's his tech stack?",
  "Can I see his resume?",
];

export const TEASERS = [
  "Hi! Ask me anything about Nilay 👋",
  "Curious about his projects? 🚀",
  "Need Nilay's resume? Just ask 📄",
];

// Claude-style playful loading words, rotated while an answer is on its way.
export const SPINNER_VERBS = [
  "Thinking", "Pondering", "Rummaging through projects", "Consulting the resume", "Connecting the dots",
  "Brewing", "Cross-referencing", "Skimming the commits", "Mulling it over", "Untangling",
  "Compiling thoughts", "Digging through the portfolio", "Noodling", "Percolating", "Fact-checking",
  "Polishing the answer", "Synthesizing", "Flipping through the blog", "Wrangling details", "Booping the database",
];

export const WELCOME: Message = {
  id: "welcome",
  role: "bot",
  content:
    "Hi, I'm Nilay's assistant 👋\n\nI can answer questions about his **projects**, **experience**, **skills** and **education** — or share his resume and contact details. What would you like to know?",
};

// Unicode-aware word boundaries: `\b` treats "é" as a non-word char, so the old
// /\b(...résumé...)\b/ never matched "résumé" at the end of a word.
// r[eé]sum[eé] covers resume, résumé, resumé and résume. No lookbehind (older
// iOS Safari throws on it at parse time, which would break the whole chatbot).
// Built with RegExp() because tsconfig targets ES5, which rejects the `u` flag in literals.
export const RESUME_PATTERN = new RegExp(String.raw`(?:^|[^\p{L}\p{N}_])(r[eé]sum[eé]|cv|curriculum vitae)(?=$|[^\p{L}\p{N}_])`, "iu");

// Offline fallback only: simple keyword overlap against the curated rules.
export function localRuleAnswer(question: string, rules: Rule[]) {
  const words = question.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2);
  let best: Rule | null = null;
  let bestScore = 0;
  for (const rule of rules) {
    const score = rule.keywords.reduce((s, k) => {
      const kw = k.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2);
      return s + kw.filter((w) => words.includes(w)).length / Math.max(1, kw.length);
    }, 0);
    if (score > bestScore) {
      bestScore = score;
      best = rule;
    }
  }
  return bestScore >= 0.5 ? best : null;
}

export const toDriveView = (url: string) => {
  const id = url.match(/[-\w]{25,}/)?.[0];
  return url.includes("drive.google.com") && id ? `https://drive.google.com/file/d/${id}/view` : url;
};

// Fallback follow-up questions, used when an answer's own suggestions were already asked.
export const FOLLOW_UP_POOL = [
  "What projects has he built?",
  "What's his tech stack?",
  "Tell me about his experience",
  "What has he written about?",
  "What's his education?",
  "How can I contact him?",
];
