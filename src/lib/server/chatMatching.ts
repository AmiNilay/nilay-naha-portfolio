import "server-only";
import { ALL_SKILLS } from "@/lib/skillData";
import { NAME, answerPost, answerProject, type ChatReply } from "@/lib/server/chatAnswers";
import { normalizePhrase } from "@/lib/server/chatIntents";
import { projectTech, type Knowledge } from "@/lib/server/chatKnowledge";
import { STOPWORDS, compact, listJoin, stripHtml, summarize, tokenize } from "@/lib/server/chatText";

export function findEntity(kb: Knowledge, raw: string) {
  const text = compact(raw);
  const byLength = <T,>(items: T[], name: (t: T) => string) =>
    items
      .map((item) => ({ item, key: compact(name(item)) }))
      .filter(({ key }) => key.length >= 3 && text.includes(key))
      .sort((a, b) => b.key.length - a.key.length)[0]?.item;

  const project = byLength(kb.projects, (p) => p.title) || byLength(kb.projects, (p) => String(p.title).split(/[(:–—]|\s-\s/)[0]);
  if (project) return { type: "project" as const, value: project };
  const post = byLength(kb.posts, (p) => p.title);
  if (post) return { type: "post" as const, value: post };
  // Companies match on whole words: a name starting "The …" must not match "other".
  const question = normalizePhrase(raw);
  const named = (name: string) => !STOPWORDS.has(name.toLowerCase()) && compact(name).length >= 3 && question.includes(normalizePhrase(name));
  const experience: any[] = kb.about.experience || [];
  const company = experience.find((e) => named(String(e.company || ""))) ||
    experience.find((e) => named(String(e.company || "").split(/\s+/)[0]));
  if (company) return { type: "experience" as const, value: company };
  return null;
}

// Other spellings people type, mapped onto the form words() produces for the listed skill.
const SKILL_ALIASES: Record<string, string> = {
  node: "nodejs", reactjs: "react", vuejs: "vue", expressjs: "express", golang: "go",
  postgres: "postgresql", mongo: "mongodb", js: "javascript", ts: "typescript",
};

// Compare as space-separated words so multi-word names ("Claude Code") match
// whole words only ("C" must not match inside "React").
export const words = (s: string) => {
  const list = s.toLowerCase().replace(/\.(?=[a-z])/g, "").replace(/[^a-z0-9+#]+/g, " ").trim().split(" ");
  return ` ${list.map((w) => SKILL_ALIASES[w] || w).join(" ")} `;
};

// Technologies we can honestly call "not listed". Any other leftover word ("this
// site", "form", "cook") is not a skill question.
export const KNOWN_TECH = new Set(ALL_SKILLS.flatMap((s) => [s.name, ...s.name.split(/[/()]/)]).map(words).filter((k) => k.trim()));

export function skillQuestion(kb: Knowledge, raw: string): ChatReply | null {
  const haystack = words(raw);
  const skills: string[] = kb.about.skills || [];
  const skill = skills
    .flatMap((s) => [s, ...s.split(/[/()]/)].map((v) => ({ name: s, key: words(v) })))
    .filter(({ key }) => key.trim().length >= 1 && haystack.includes(key))
    .sort((a, b) => b.key.length - a.key.length)[0];
  if (!skill) return null;
  // Whole words only ("Java" is not "JavaScript"). Very short names (C, R, Go) are
  // also everyday text, so they count only when listed in the project's tech.
  const used = kb.projects.filter((p) => {
    const tech = projectTech(p).join(" , ");
    return words(skill.key.trim().length <= 2 ? tech : `${tech} ${stripHtml(p.description)}`).includes(skill.key);
  });
  return {
    reply: `Yes — **${skill.name}** is part of ${NAME}'s stack.${used.length ? ` He has used it in ${listJoin(used.slice(0, 3).map((p) => `**${p.title}**`))}.` : ""}`,
    links: used.slice(0, 2).map((p) => ({ label: p.title, url: `/projects/${p.slug}` })),
    quickReplies: ["What's his full tech stack?", "What projects has he built?"],
    context: used[0] ? `project:${used[0].slug}` : "skills",
    emotion: "excited",
  };
}

// "more" / "that" / "it" also appear in new questions; these show the topic changed.
const NEW_TOPIC = /\b(other|another|projects|articles|posts|experience|contact|reach|education|study|certifications?|available|availability|location|based|resume|cv|github|linkedin)\b/i;

// A follow-up adds nothing but words like these; anything else is a new question.
const FOLLOW_UP_WORDS = new Set(
  ("more detail details elaborate explain expand go one that it built build made use used using tech stack technology " +
    "project blog post article code source demo link live work long interesting sounds cool ok yes like architecture " +
    "feature features challenge challenges result results purpose").split(" ").flatMap((w) => tokenize(w))
);

export function followUp(kb: Knowledge, context: string | undefined, raw: string): ChatReply | null {
  if (!context || NEW_TOPIC.test(raw) || !tokenize(raw).every((t) => FOLLOW_UP_WORDS.has(t)) || !/\b(more|detail|details|elaborate|explain|expand|that|it|this one|tell me more|go on)\b/i.test(raw)) return null;
  const [type, slug] = context.split(":");
  if (type === "project") {
    const p = kb.projects.find((x) => x.slug === slug);
    if (!p) return null;
    const tech = projectTech(p);
    if (tech.length && /\b(built|build|tech|stack|made|using)\b/i.test(raw)) {
      return { ...answerProject(p), reply: `**${p.title}** is built with ${listJoin(tech.slice(0, 10))}.`, navigate: undefined };
    }
    const full = summarize(p.description || p.content, 900);
    return { ...answerProject(p), reply: `More about **${p.title}**:\n\n${full}` };
  }
  if (type === "post") {
    const p = kb.posts.find((x) => x.slug === slug);
    return p ? { ...answerPost(p), reply: `More about **${p.title}**:\n\n${summarize(p.content, 900)}` } : null;
  }
  return null;
}

/** Polite refusal for anything that isn't about the portfolio. */
export function declineOffTopic(kb: Knowledge, raw: string, subject: string | null): ChatReply {
  let reply = `That's outside what I can help with. I'm ${NAME}'s portfolio assistant, so ask me about his projects, skills or experience.`;
  if (subject === "code") {
    const haystack = words(raw);
    const skill = (kb.about.skills || []).find((s: string) => haystack.includes(words(s)));
    reply = `I don't write code or content here, but I can show you what ${NAME} has built${skill ? ` with ${skill}` : ""}.`;
  } else if (subject && subject !== "that") {
    reply = `I'm ${NAME}'s portfolio assistant, so I can't help with ${subject}. I can tell you about his projects, skills or experience.`;
  }
  return {
    reply,
    links: [{ label: "Projects", url: "/projects" }],
    quickReplies: ["What projects has he built?", "What's his tech stack?", "How can I contact him?"],
    emotion: "confused",
    offTopic: true,
  };
}
