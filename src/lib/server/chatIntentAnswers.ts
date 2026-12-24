import "server-only";
import { NAME, contactLinks, currentExperience, type ChatReply } from "@/lib/server/chatAnswers";
import type { IntentName } from "@/lib/server/chatIntents";
import { projectTech, type Knowledge } from "@/lib/server/chatKnowledge";
import { listJoin, sentence, summarize } from "@/lib/server/chatText";

export const INTENT_ANSWERS: Partial<Record<IntentName, (kb: Knowledge) => ChatReply | null>> = {
  greeting: () => ({
    reply: `Hi there! 👋 I'm ${NAME}'s portfolio assistant. I can tell you about his projects, experience, skills, education, or how to get in touch. What would you like to know?`,
    links: [],
    quickReplies: ["Give me a quick overview", "What projects has he built?", "What's his tech stack?"],
    emotion: "happy",
  }),
  thanks: () => ({
    reply: `You're welcome! If there's anything else you'd like to know about ${NAME}'s work, just ask. 😊`,
    links: [],
    quickReplies: ["How can I contact him?", "Show me his projects"],
    emotion: "happy",
  }),
  farewell: () => ({
    reply: `Thanks for stopping by! Feel free to reach out to ${NAME} anytime through the contact page.`,
    links: [{ label: "Contact page", url: "/contact" }],
    quickReplies: [],
    emotion: "happy",
  }),
  summary: (kb) => {
    const cur = currentExperience(kb);
    const edu = (kb.about.education || [])[0];
    const parts = [
      `${NAME} Naha is a software engineer${kb.about.location ? ` based in ${kb.about.location}` : ""}.`,
      cur ? sentence(`He's currently a ${cur.role} at ${cur.company}`) : "",
      edu ? `He holds a ${edu.degree} from ${edu.institution}${edu.year ? ` (${edu.year})` : ""}.` : "",
      kb.projects.length ? `He has built ${kb.projects.length} featured projects, including ${listJoin(kb.projects.slice(0, 3).map((p) => p.title))}.` : "",
      summarize(kb.about.bio || kb.hero.subtitle, 260),
    ].filter(Boolean);
    return {
      reply: parts.join(" "),
      links: [{ label: "About page", url: "/about" }],
      quickReplies: ["What projects has he built?", "What's his tech stack?", "What's his experience?"],
      context: "summary",
      emotion: "happy",
    };
  },
  projects: (kb) => {
    if (!kb.projects.length) return null;
    const lines = kb.projects.slice(0, 6).map((p) => {
      const tech = projectTech(p).slice(0, 4);
      return `• **${p.title}**${tech.length ? ` — ${tech.join(", ")}` : ""}`;
    });
    return {
      reply: `Here are ${NAME}'s projects:\n\n${lines.join("\n")}\n\nAsk me about any of them by name for details.`,
      links: [{ label: "Browse all projects", url: "/projects" }],
      quickReplies: kb.projects.slice(0, 3).map((p) => `Tell me about ${p.title}`),
      context: "projects",
      emotion: "excited",
    };
  },
  experience: (kb) => {
    const exp: any[] = kb.about.experience || [];
    if (!exp.length) return null;
    const lines = exp.map((e) => `• **${e.role}** at ${e.company}${e.duration ? ` (${e.duration})` : ""}`);
    return {
      reply: `${NAME}'s professional experience:\n\n${lines.join("\n")}\n\n${summarize(exp[0].description, 220)}`,
      links: [{ label: "Full experience", url: "/about" }],
      quickReplies: ["What's his education?", "What projects has he built?"],
      context: "experience",
      emotion: "happy",
    };
  },
  currentRole: (kb) => {
    const cur = currentExperience(kb);
    if (!cur) return null;
    return {
      reply: `${NAME} is currently working as a **${cur.role}** at **${cur.company}**${cur.duration ? ` (${cur.duration})` : ""}. ${cur.description || ""}`.trim(),
      links: [{ label: "Experience", url: "/about" }],
      quickReplies: ["What's his previous experience?", "Is he open to opportunities?"],
      context: "experience",
      emotion: "happy",
    };
  },
  education: (kb) => {
    const edu: any[] = kb.about.education || [];
    if (!edu.length) return null;
    const lines = edu.map((e) => {
      const score = e.cgpa ? ` — CGPA ${e.cgpa}` : e.percentage ? ` — ${e.percentage}` : "";
      return `• **${e.degree}**, ${e.institution}${e.year ? ` (${e.year})` : ""}${score}`;
    });
    return {
      reply: `${NAME}'s education:\n\n${lines.join("\n")}`,
      links: [{ label: "Education details", url: "/about" }],
      quickReplies: ["What's his experience?", "What's his tech stack?"],
      context: "education",
      emotion: "happy",
    };
  },
  skills: (kb) => {
    const skills: string[] = kb.about.skills || [];
    const stack = skills.length ? skills : String(kb.hero.techStack || "").split(",").map((s) => s.trim()).filter(Boolean);
    if (!stack.length) return null;
    return {
      reply: `${NAME}'s technical stack includes ${listJoin(stack.slice(0, 18))}.${stack.length > 18 ? ` (${stack.length} technologies in total.)` : ""}`,
      links: [{ label: "Technical Arsenal", url: "/about" }],
      quickReplies: ["Which AI tools does he use?", "Show me projects using Python"],
      context: "skills",
      emotion: "happy",
    };
  },
  aiTools: (kb) => {
    const ai = /claude|openai|chatgpt|gemini|copilot|cursor|windsurf|lovable|v0|replit|deepseek|qwen|mistral|grok|kimi|llama|ollama|hugging|langchain|perplexity|n8n|anthropic|tensorflow|pytorch|keras|scikit|opencv|deep learning|pandas|numpy/i;
    const found = (kb.about.skills || []).filter((s: string) => ai.test(s));
    if (!found.length) return null;
    return {
      reply: `On the AI side, ${NAME} works with ${listJoin(found)}. He uses AI-assisted development tools in his day-to-day engineering workflow alongside applied ML for computer vision.`,
      links: [{ label: "How he uses AI", url: "/ai" }, { label: "Full stack", url: "/about" }],
      quickReplies: ["Show me his AI/ML projects", "What's his full tech stack?"],
      context: "skills",
      emotion: "excited",
    };
  },
  contact: (kb) => ({
    reply: `You can reach ${NAME} through the contact form on this site. If it's urgent, email him directly${kb.hero.socialEmail ? ` at ${kb.hero.socialEmail}` : ""} or message him on LinkedIn.`,
    links: contactLinks(kb),
    quickReplies: ["Is he open to opportunities?", "Where is he based?"],
    context: "contact",
    emotion: "happy",
  }),
  location: (kb) =>
    kb.about.location
      ? {
          reply: `${NAME} is based in ${kb.about.location}, and is open to remote work as well as relocation for the right opportunity.`,
          links: [],
          quickReplies: ["Is he open to opportunities?", "How can I contact him?"],
          context: "location",
          emotion: "happy",
        }
      : null,
  availability: (kb) => {
    const cur = currentExperience(kb);
    const status = kb.about.availability ? `His current status: **${kb.about.availability.trim().replace(/\.$/, "")}**. ` : "";
    return {
      reply: `${status}${cur ? `He's currently a ${cur.role} at ${cur.company.trim().replace(/\.$/, "")}, and is open to discussing new opportunities. ` : ""}The quickest way to start a conversation is the contact page.`,
      links: [...contactLinks(kb).slice(0, 2), { label: "Match him to your job", url: "/match" }],
      quickReplies: ["What's his tech stack?", "Can I see his resume?"],
      context: "availability",
      emotion: "happy",
    };
  },
  certifications: (kb) => {
    const certs: any[] = kb.about.certifications || [];
    if (!certs.length) return null;
    return {
      reply: `${NAME}'s certifications:\n\n${certs.map((c) => `• **${c.name}**${c.issuer ? ` — ${c.issuer}` : ""}${c.date ? ` (${c.date})` : ""}`).join("\n")}`,
      links: [{ label: "Credentials", url: "/about" }],
      quickReplies: ["What's his education?"],
      context: "certifications",
      emotion: "happy",
    };
  },
  blog: (kb) => {
    if (!kb.posts.length) return null;
    return {
      reply: `${NAME} writes about engineering and the projects he builds. Recent articles:\n\n${kb.posts.slice(0, 5).map((p) => `• **${p.title}**`).join("\n")}`,
      links: [{ label: "Read the blog", url: "/blog" }],
      quickReplies: kb.posts.slice(0, 2).map((p) => `Tell me about ${p.title}`),
      context: "blog",
      emotion: "happy",
    };
  },
  testimonials: (kb) => {
    if (!kb.testimonials.length) return null;
    const t = kb.testimonials[0];
    return {
      reply: `Here's what people say about working with ${NAME}:\n\n“${summarize(t.quote, 280)}”\n— ${t.name}${t.role ? `, ${t.role}` : ""}${t.company ? ` at ${t.company}` : ""}`,
      links: [{ label: "All recommendations", url: "/about" }],
      quickReplies: ["What's his experience?"],
      context: "testimonials",
      emotion: "happy",
    };
  },
  github: (kb) =>
    kb.hero.socialGithub
      ? {
          reply: `You can explore ${NAME}'s code on GitHub. Most projects on this site also link directly to their source repositories.`,
          links: [{ label: "GitHub profile", url: kb.hero.socialGithub }, { label: "Projects", url: "/projects" }],
          quickReplies: ["What projects has he built?"],
          context: "github",
          emotion: "happy",
        }
      : null,
  linkedin: (kb) =>
    kb.hero.socialLinkedin
      ? {
          reply: `Here's ${NAME}'s LinkedIn profile — feel free to connect.`,
          links: [{ label: "LinkedIn", url: kb.hero.socialLinkedin }],
          quickReplies: ["How else can I contact him?"],
          context: "linkedin",
          emotion: "happy",
        }
      : null,
};
