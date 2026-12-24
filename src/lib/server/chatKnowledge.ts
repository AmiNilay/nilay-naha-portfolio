import "server-only";
import { connectToDB } from "@/lib/server/connectToDB";
import Hero from "@/models/Hero";
import About from "@/models/About";
import Project from "@/models/Project";
import Post from "@/models/Post";
import Chatbot from "@/models/Chatbot";
import Testimonial from "@/models/Testimonial";
import { PUBLISHED_POST, PUBLISHED_PROJECT } from "@/lib/server/visibility";
import { fields, stripHtml, tokenize, tokenMatches } from "@/lib/server/chatText";

// ── Knowledge base ────────────────────────────────────────────────────────────
export interface Doc {
  key: string;
  kind: "project" | "post" | "experience" | "education" | "testimonial" | "profile" | "about" | "rule";
  title: string;
  text: string;
  url?: string;
  tokens: string[];
}

export interface Knowledge {
  hero: any;
  about: any;
  projects: any[];
  posts: any[];
  testimonials: any[];
  rules: any[];
  docs: Doc[];
  df: Map<string, number>;
  avgLen: number;
}

let cache: { kb: Knowledge; at: number } | null = null;
const TTL_MS = 60 * 1000;

/** Drop the knowledge base so the next question rebuilds it from fresh CMS data. */
export function invalidateKnowledge() {
  cache = null;
}

export const projectTech = (p: any): string[] => {
  const raw = [].concat(p.techStack || [], p.tags || []) as unknown[];
  return Array.from(new Set(raw.flatMap((t) => String(t).split(",")).map((t) => t.trim()).filter(Boolean)));
};

export async function loadKnowledge(): Promise<Knowledge> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.kb;
  await connectToDB();
  const [hero, about, projects, posts, testimonials, rules] = await Promise.all([
    Hero.findOne().lean(),
    About.findOne({}).lean(),
    Project.find(PUBLISHED_PROJECT).sort({ featured: -1, publishDate: -1, createdAt: -1 }).lean(),
    Post.find(PUBLISHED_POST).sort({ publishDate: -1, createdAt: -1 }).lean(),
    Testimonial.find({ published: true }).sort({ order: 1 }).lean(),
    Chatbot.find().lean(),
  ]);

  const docs: Doc[] = [];
  const add = (d: Omit<Doc, "tokens">) => docs.push({ ...d, tokens: tokenize(`${d.title} ${d.title} ${d.text}`) });

  for (const p of projects as any[]) {
    add({
      key: `project:${p.slug}`, kind: "project", title: p.title, url: `/projects/${p.slug}`,
      text: `${projectTech(p).join(" ")} ${p.role || ""} ${stripHtml(p.description || p.content)}`,
    });
  }
  for (const p of posts as any[]) {
    add({
      key: `post:${p.slug}`, kind: "post", title: p.title, url: `/blog/${p.slug}`,
      text: `${p.category || ""} ${(p.tags || []).join(" ")} ${p.excerpt || ""} ${stripHtml(p.content)}`,
    });
  }
  (about as any)?.experience?.forEach((e: any, i: number) =>
    add({ key: `experience:${i}`, kind: "experience", title: `${e.role} at ${e.company}`, url: "/about", text: fields(e.duration, e.description) })
  );
  (about as any)?.education?.forEach((e: any, i: number) =>
    add({ key: `education:${i}`, kind: "education", title: e.degree, url: "/about", text: fields(e.institution, e.year, ...(e.relevantCoursework || [])) })
  );
  for (const t of testimonials as any[]) {
    add({ key: `testimonial:${t._id}`, kind: "testimonial", title: `Recommendation from ${t.name}`, url: "/about", text: fields(t.role, t.company, t.quote) });
  }
  if (about) add({ key: "about", kind: "about", title: "About Nilay", url: "/about", text: stripHtml((about as any).bio) });
  if (hero) add({ key: "profile", kind: "profile", title: "Profile", url: "/", text: `${stripHtml((hero as any).subtitle)} ${(hero as any).techStack || ""}` });

  const df = new Map<string, number>();
  for (const d of docs) new Set(d.tokens).forEach((t) => df.set(t, (df.get(t) || 0) + 1));
  const avgLen = docs.reduce((s, d) => s + d.tokens.length, 0) / Math.max(1, docs.length);

  const kb: Knowledge = {
    hero: hero || {}, about: about || {}, projects: projects as any[], posts: posts as any[],
    testimonials: testimonials as any[], rules: rules as any[], docs, df, avgLen,
  };
  cache = { kb, at: Date.now() };
  return kb;
}

export function bm25(kb: Knowledge, query: string[], doc: Doc) {
  const k1 = 1.4, b = 0.75, N = kb.docs.length;
  let score = 0;
  for (const q of Array.from(new Set(query))) {
    const tf = doc.tokens.filter((t) => tokenMatches(q, t)).length;
    if (!tf) continue;
    const n = kb.df.get(q) || 1;
    const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
    score += idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * doc.tokens.length) / kb.avgLen)));
  }
  return score;
}
