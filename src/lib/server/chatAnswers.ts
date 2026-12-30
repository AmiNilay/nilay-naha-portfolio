import "server-only";
import { projectTech, type Knowledge } from "@/lib/server/chatKnowledge";
import { listJoin, summarize } from "@/lib/server/chatText";

export interface ChatLink {
  label: string;
  url: string;
}

export interface ChatReply {
  reply: string;
  links: ChatLink[];
  quickReplies: string[];
  context?: string;
  /** Page the widget should open for the visitor (a specific project or article). */
  navigate?: string;
  emotion: "happy" | "thinking" | "confused" | "excited";
  /** Declined as unrelated to the portfolio (not a content gap). */
  offTopic?: boolean;
}

export const NAME = "Nilay";

// ── Answer builders ───────────────────────────────────────────────────────────

export function currentExperience(kb: Knowledge) {
  const exp: any[] = kb.about.experience || [];
  return exp.find((e) => /present|current|now/i.test(e.duration || "")) || null;
}

export function contactLinks(kb: Knowledge): ChatLink[] {
  const h = kb.hero;
  const links: ChatLink[] = [{ label: "Contact page", url: "/contact" }];
  if (h.socialEmail) links.push({ label: "Email", url: `mailto:${h.socialEmail}` });
  if (h.socialLinkedin) links.push({ label: "LinkedIn", url: h.socialLinkedin });
  if (h.socialGithub) links.push({ label: "GitHub", url: h.socialGithub });
  return links;
}

export function answerProject(p: any): ChatReply {
  const tech = projectTech(p);
  const lines = [`**${p.title}**${p.role ? ` (${p.role})` : ""}`, summarize(p.description || p.content, 420)];
  if (tech.length) lines.push(`Built with ${listJoin(tech.slice(0, 8))}.`);
  const links: ChatLink[] = [{ label: "Read the case study", url: `/projects/${p.slug}` }];
  if (p.liveLink) links.push({ label: "Live demo", url: p.liveLink });
  if (p.githubLink) links.push({ label: "Source code", url: p.githubLink });
  return {
    reply: lines.join("\n\n"),
    links,
    quickReplies: ["What other projects?", "What's his tech stack?", "How can I contact him?"],
    context: `project:${p.slug}`,
    navigate: `/projects/${p.slug}`,
    emotion: "excited",
  };
}

export function answerPost(p: any): ChatReply {
  return {
    reply: `**${p.title}**${p.readTime ? ` · ${parseInt(String(p.readTime), 10)} min read` : ""}\n\n${summarize(p.excerpt || p.content, 380)}`,
    links: [{ label: "Read the article", url: `/blog/${p.slug}` }],
    quickReplies: ["Show his other articles", "What projects has he built?"],
    context: `post:${p.slug}`,
    navigate: `/blog/${p.slug}`,
    emotion: "happy",
  };
}

export function answerExperienceEntry(e: any): ChatReply {
  const links: ChatLink[] = [{ label: "See full experience", url: "/about" }];
  if (e.companyLinkedin) links.push({ label: `${e.company} on LinkedIn`, url: e.companyLinkedin });
  return {
    reply: `**${e.role} — ${e.company}**${e.duration ? ` (${e.duration})` : ""}\n\n${e.description || ""}`.trim(),
    links,
    quickReplies: ["What's his education?", "What projects has he built?"],
    context: "experience",
    emotion: "happy",
  };
}
