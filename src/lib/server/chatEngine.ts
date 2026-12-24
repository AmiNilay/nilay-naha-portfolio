import "server-only";
import { isAboutHim, offTopicSubject } from "@/lib/server/chatScope";
import { isPublicPost, isPublicProject } from "@/lib/server/visibility";
import { NAME, answerExperienceEntry, answerPost, answerProject, type ChatReply } from "@/lib/server/chatAnswers";
import { INTENT_ANSWERS } from "@/lib/server/chatIntentAnswers";
import { INTENT_KEYWORDS, LIVE_PRIORITY, detectIntents, scoreRule } from "@/lib/server/chatIntents";
import { bm25, loadKnowledge, projectTech, type Doc } from "@/lib/server/chatKnowledge";
import { KNOWN_TECH, declineOffTopic, findEntity, followUp, skillQuestion, words } from "@/lib/server/chatMatching";
import { listJoin, stem, stripHtml, summarize, tokenize, tokenMatches } from "@/lib/server/chatText";

export type { ChatReply } from "@/lib/server/chatAnswers";
export { invalidateKnowledge } from "@/lib/server/chatKnowledge";

/**
 * Free, self-contained portfolio assistant (no LLM, no API key). Answers are
 * composed from live CMS content, so factual answers never go stale:
 *   1. small talk (greetings, thanks)
 *   2. a specific entity named in the question (project, post, company, skill)
 *   3. follow-ups ("tell me more") about the previous entity
 *   4. live intents (projects, experience, education, skills, contact, …)
 *   5. curated admin rules (soft questions: strengths, teamwork, …)
 *   6. ranked full-text search over all site content
 */

// ── Public entry point ────────────────────────────────────────────────────────
export async function answerQuestion(question: string, context?: string): Promise<ChatReply> {
  // "Where does he work and what did he study?": answer both halves (two at most).
  const parts = question
    .slice(0, 500)
    .split(/\?\s+|\s+and\s+(?=(?:what|where|how|who|when|does|is|can|has|did)\b)/i)
    .filter((p) => p.trim().split(/\s+/).length >= 3);
  if (parts.length >= 2) {
    const [a, b] = await Promise.all(parts.slice(0, 2).map((p) => answerOne(p, context)));
    const answered = (r: ChatReply) => r.emotion !== "confused";
    // Only combine two different, real answers; otherwise read it as one question.
    if (answered(a) && answered(b) && a.reply !== b.reply) {
      const links = [...a.links, ...b.links].filter((l, i, all) => all.findIndex((x) => x.url === l.url) === i);
      return { ...b, reply: `${a.reply}\n\n${b.reply}`, links: links.slice(0, 5), navigate: undefined };
    }
  }
  return answerOne(question, context);
}

async function answerOne(question: string, context?: string): Promise<ChatReply> {
  const kb = await loadKnowledge();
  // "Great projects! What is his CGPA?": answer the question, not the praise before it.
  const raw = question
    .trim()
    .slice(0, 500)
    .replace(/^(?:great|awesome|cool|nice|thanks|thank you|hi|hello|hey)\b[^.!?]{0,30}[.!]\s+(?=\S)/i, "");
  const tokens = tokenize(raw);
  const intents = detectIntents(raw, tokens);
  const top = intents[0]?.[0];

  if (/^(how are you( doing)?|how('s| is) it going|what'?s up|how do you do)\W*$/i.test(raw)) {
    return {
      reply: `I'm doing well, thanks for asking! I can tell you all about ${NAME}'s work. What would you like to know?`,
      links: [],
      quickReplies: ["Give me a quick overview", "What projects has he built?"],
      emotion: "happy",
    };
  }

  // 1. Pure small talk: every meaningful word is a greeting/thanks/bye, so
  // "cool, how do I contact him?" is still answered.
  const smallTalk = [...INTENT_KEYWORDS.greeting, ...INTENT_KEYWORDS.thanks, ...INTENT_KEYWORDS.farewell, "much", "good", "nice", "there", "ok", "okay"].map(stem);
  if (top && ["greeting", "thanks", "farewell"].includes(top) && tokens.every((t) => smallTalk.includes(t))) {
    return INTENT_ANSWERS[top]!(kb)!;
  }

  // Unrelated requests are declined before follow-ups or search can latch on to a
  // stray word. A project or article named in the question is always on topic.
  const subject = offTopicSubject(raw);
  if (subject && !["project", "post"].includes(findEntity(kb, raw)?.type || "")) return declineOffTopic(kb, raw, subject);

  // 2. Follow-up on the previous topic.
  const follow = followUp(kb, context, raw);
  if (follow) return follow;

  // 3. A specific project / post / company named in the question.
  const entity = findEntity(kb, raw);
  if (entity?.type === "project") return answerProject(entity.value);
  if (entity?.type === "post") return answerPost(entity.value);
  if (entity?.type === "experience") return answerExperienceEntry(entity.value);

  // "What is this website built with?" is about the portfolio project itself.
  if (/\b(this|the) (web ?site|site|portfolio)\b/i.test(raw) && /\b(built|build|made|tech|stack|created|develop\w*)\b/i.test(raw)) {
    const site = kb.projects.find((p) => /portfolio/i.test(p.title));
    if (site) return answerProject(site);
  }

  // Mobile apps count only when a project's name or tech says so: "mobile
  // friendly" in a description must not turn a website into a mobile app.
  if (/\b(mobile|android|ios) (app|application)s?\b/i.test(raw)) {
    const mobile = kb.projects.find((p) => /\b(mobile|android|ios|flutter|react native|kotlin|swift)\b/i.test(`${p.title} ${projectTech(p).join(" ")}`));
    if (mobile) return answerProject(mobile);
    return {
      reply: `I don't see a mobile app among ${NAME}'s projects on this site. You can browse what he has built, or ask him directly through the contact page.`,
      links: [{ label: "Projects", url: "/projects" }, { label: "Contact page", url: "/contact" }],
      quickReplies: ["What projects has he built?", "What's his tech stack?"],
      context: "projects",
      emotion: "thinking",
    };
  }

  // 4. "Does he know / use X?" — answer about X specifically, honestly if it's not listed.
  if (/\b(know|knows|use|uses|used|familiar|proficient|skilled|good at|work(?:ed)? with|experience (?:with|in))\b/i.test(raw)) {
    const skill = skillQuestion(kb, raw);
    const intentWords = new Set(Object.values(INTENT_KEYWORDS).flat().map(stem));
    const knownKeys = (kb.about.skills || []).flatMap((x: string) => [x, ...x.split(/[/()]/)]).map(words);
    const missing = raw
      .split(/[^A-Za-z0-9+#.]+/)
      .filter((w) => w.length >= 2 && tokenize(w).length === 1 && !intentWords.has(tokenize(w)[0]))
      .filter((w) => !/^(use|uses|used|know|knows|familiar|proficient|skilled|good|work|worked|experience|with|in)$/i.test(w))
      .filter((w) => !knownKeys.includes(words(w)) && KNOWN_TECH.has(words(w)));
    if (skill) {
      if (!missing.length) return skill;
      const names = listJoin(missing.map((m) => `**${m}**`));
      return { ...skill, reply: `${skill.reply} ${names} ${missing.length > 1 ? "aren't" : "isn't"} listed on his portfolio, though.` };
    }
    if (missing.length) {
      const stack: string[] = kb.about.skills || [];
      return {
        reply: `**${missing.join(" ")}** isn't listed on ${NAME}'s portfolio. His current stack includes ${listJoin(stack.slice(0, 8))}. He picks up new technologies quickly, so it's worth asking him directly about your specific needs.`,
        links: [{ label: "Full tech stack", url: "/about" }, { label: "Contact", url: "/contact" }],
        quickReplies: ["What's his full tech stack?", "How can I contact him?"],
        context: "skills",
        emotion: "thinking",
      };
    }
  }

  // 5. Curated rule vs live intent.
  const rules = kb.rules
    .map((rule) => ({ rule, ...scoreRule(rule, tokens, raw) }))
    .filter((r) => r.score >= 0.75)
    .sort((a, b) => b.score - a.score || Number(b.specific) - Number(a.specific));
  const bestRule = rules[0];
  const ruleIsMoreSpecific = Boolean(bestRule && bestRule.score >= 1.25 && bestRule.specific);

  const liveIntent = intents.find(([name, s]) => LIVE_PRIORITY.includes(name) && s >= 1)?.[0];

  // "Is he currently open to roles?" is about availability, not the job history.
  if (!ruleIsMoreSpecific && /\b(availab\w*|open to|opportunit\w*|notice period|he looking for|(can|could) (he|you) (start|join))\b/i.test(raw)) {
    return INTENT_ANSWERS.availability!(kb)!;
  }

  // "speed test app", "the password one": descriptive words → the matching project.
  if (liveIntent === "projects") {
    const bySkill = skillQuestion(kb, raw);
    if (bySkill) return bySkill;
    const projectWords = new Set([...(INTENT_KEYWORDS.projects || []), "which", "one", "any"].map(stem));
    const descriptive = Array.from(new Set(tokens.filter((t) => !Array.from(projectWords).some((w) => tokenMatches(t, w)))));
    if (descriptive.length) {
      const best = kb.docs
        .filter((d) => d.kind === "project")
        .map((doc) => ({
          doc,
          score: bm25(kb, descriptive, doc),
          coverage: descriptive.filter((q) => doc.tokens.some((t) => tokenMatches(q, t))).length / descriptive.length,
        }))
        .filter((r) => r.score > 1 && r.coverage >= 0.5)
        .sort((a, b) => b.score - a.score)[0];
      const project = best && kb.projects.find((p) => `project:${p.slug}` === best.doc.key);
      if (project) return answerProject(project);
    }
  }

  // "Best / favorite / strongest project" → describe the featured project.
  if (liveIntent === "projects" && /\b(best|strongest|favou?rite|proudest|top|flagship|impressive|main)\b/i.test(raw)) {
    const flagship = kb.projects.find((p) => p.featured) || kb.projects[0];
    if (flagship) {
      const a = answerProject(flagship);
      return { ...a, reply: `A great one to start with is his flagship project:\n\n${a.reply}` };
    }
  }

  if (liveIntent && !ruleIsMoreSpecific) {
    // "currently working" questions beat the generic experience list.
    const pick = liveIntent === "experience" && intents.some(([n]) => n === "currentRole") ? "currentRole" : liveIntent;
    const answer = INTENT_ANSWERS[pick]?.(kb) || INTENT_ANSWERS[liveIntent]?.(kb);
    if (answer) return answer;
  }

  const skill = skillQuestion(kb, raw);
  if (skill) return skill;

  if (bestRule) {
    const r = bestRule.rule;
    return {
      reply: r.answer,
      links: (r.links || []).map((l: any) => ({ label: l.label, url: l.url })),
      quickReplies: r.quickReplies?.length ? r.quickReplies : ["What projects has he built?", "How can I contact him?"],
      emotion: "happy",
    };
  }

  for (const [name] of intents) {
    const answer = INTENT_ANSWERS[name]?.(kb);
    if (answer) return answer;
  }

  // 5. Full-text search across everything on the site.
  if (tokens.length) {
    const queryTerms = Array.from(new Set(tokens));
    // Fraction of the question's distinct terms the document actually contains;
    // stops one incidental word ("favourite", "weather") from producing an answer.
    const coverage = (doc: Doc) =>
      queryTerms.filter((q) => doc.tokens.some((t) => tokenMatches(q, t))).length / queryTerms.length;
    const ranked = kb.docs
      .map((doc) => ({ doc, score: bm25(kb, tokens, doc), coverage: coverage(doc) }))
      .filter((r) => r.score > 1.2 && r.coverage >= 0.66)
      .sort((a, b) => b.score - a.score);
    const hit = ranked[0]?.doc;
    if (hit) {
      const framed = (a: ChatReply): ChatReply => ({
        ...a,
        reply: `Here's the closest match I found on the site:\n\n${a.reply}`,
        emotion: "thinking",
      });
      if (hit.kind === "project") return framed(answerProject(kb.projects.find((p) => `project:${p.slug}` === hit.key)));
      if (hit.kind === "post") return framed(answerPost(kb.posts.find((p) => `post:${p.slug}` === hit.key)));
      const related = ranked.slice(1, 3).filter((r) => r.doc.url && r.doc.url !== hit.url);
      return {
        reply: `Here's what I found about that:\n\n**${hit.title}** — ${summarize(hit.text, 300)}`,
        links: [hit, ...related.map((r) => r.doc)].filter((d) => d.url).map((d) => ({ label: d.title, url: d.url! })),
        quickReplies: ["Give me a quick overview", "How can I contact him?"],
        context: hit.key,
        emotion: "thinking",
      };
    }
  }

  // 6. Nothing matched. Not about him: off topic. About him: a content gap.
  if (!isAboutHim(raw)) return declineOffTopic(kb, raw, null);
  return {
    reply: `I don't have information about that on ${NAME}'s portfolio. Did you mean his projects, skills or experience? You can also ask ${NAME} directly through the contact page.`,
    links: [{ label: "Contact page", url: "/contact" }],
    quickReplies: ["Give me a quick overview", "What projects has he built?", "What's his tech stack?"],
    emotion: "confused",
  };
}

// ── Public search API (recruiter tools: /api/mcp/public, /api/match) ──────────
// Draft projects and unpublished posts are excluded from everything below, using
// the same rules as the rest of the site (@/lib/server/visibility).

export interface PortfolioHit {
  kind: string;
  title: string;
  url?: string;
  score: number;
  snippet: string;
}

/** Published profile data: hero, about, projects and posts (no drafts). */
export async function getPublicKnowledge() {
  const kb = await loadKnowledge();
  return {
    hero: kb.hero,
    about: kb.about,
    projects: kb.projects.filter(isPublicProject),
    posts: kb.posts.filter(isPublicPost),
    testimonials: kb.testimonials,
  };
}

/** BM25-ranked search over published portfolio content. */
export async function searchPortfolio(query: string, limit = 8, kinds?: string[]): Promise<PortfolioHit[]> {
  const kb = await loadKnowledge();
  const q = tokenize(query);
  if (!q.length) return [];
  const hidden = new Set([
    ...kb.projects.filter((p) => !isPublicProject(p)).map((p) => `project:${p.slug}`),
    ...kb.posts.filter((p) => !isPublicPost(p)).map((p) => `post:${p.slug}`),
  ]);
  return kb.docs
    .filter((d) => d.kind !== "rule" && !hidden.has(d.key) && (!kinds || kinds.includes(d.kind)))
    .map((d) => ({ d, score: bm25(kb, q, d) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ d, score }) => ({
      kind: d.kind, title: d.title, url: d.url, score: Math.round(score * 100) / 100,
      snippet: summarize(d.text, 220),
    }));
}

export { stripHtml as stripPortfolioHtml, projectTech as portfolioProjectTech };
