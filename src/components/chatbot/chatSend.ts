import type { Dispatch, MutableRefObject, SetStateAction } from "react";
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { playSound, type SoundName } from "@/components/chatbot/sounds";
import { fetchWithSessionCache } from "@/lib/clientCache";
import { type ChatLang, detectLanguage, replyLanguage, translate, speak } from "@/components/chatbot/language";
import {
  NO_TRANSLATION_NOTE,
  RESUME_PATTERN,
  FOLLOW_UP_POOL,
  localRuleAnswer,
  toDriveView,
  type Message,
  type Rule,
} from "@/components/chatbot/chatbotData";

interface SendDeps {
  waiting: boolean;
  lang: ChatLang;
  speakOn: boolean;
  resumeUrl: string;
  rules: Rule[];
  setRules: (rules: Rule[]) => void;
  pathname: string | null;
  router: AppRouterInstance;
  reduceMotion: boolean | null;
  chatIdRef: MutableRefObject<number>;
  closedRef: MutableRefObject<boolean>;
  askedRef: MutableRefObject<Set<string>>;
  contextRef: MutableRefObject<string | undefined>;
  setMessages: Dispatch<SetStateAction<Message[]>>;
  setInput: (value: string) => void;
  setWaiting: (waiting: boolean) => void;
  closeIfCovering: () => void;
}

/** Builds the widget's send(): posts the question and shows the answer. */
export function createSend({
  waiting, lang, speakOn, resumeUrl, rules, setRules, pathname, router, reduceMotion,
  chatIdRef, closedRef, askedRef, contextRef, setMessages, setInput, setWaiting, closeIfCovering,
}: SendDeps) {
  const addBot = (msg: Omit<Message, "id" | "role">) =>
    setMessages((prev) => [...prev, { id: `${Date.now()}-b`, role: "bot", animate: !reduceMotion, ...msg }]);

  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text || waiting) return;
    // "New chat" while this answer is on its way must not receive it.
    const chat = chatIdRef.current;
    const stale = () => chatIdRef.current !== chat;
    setMessages((prev) => [...prev, { id: `${Date.now()}-u`, role: "user", content: text }]);
    askedRef.current.add(text.toLowerCase());
    setInput("");
    setWaiting(true);
    playSound("send");
    const minDelay = new Promise((r) => setTimeout(r, 450));

    // Non-English questions are translated on-device to English, and answers back.
    const replyLang = replyLanguage(await detectLanguage(text), lang);
    let ask = text;
    let note = "";
    if (replyLang !== "en") {
      const english = await translate(text, replyLang, "en");
      if (english) ask = english;
      else note = NO_TRANSLATION_NOTE;
    }
    const localize = async (content: string) => {
      if (replyLang === "en" || note) return content;
      const out = await translate(content, "en", replyLang);
      if (out) return out;
      note = NO_TRANSLATION_NOTE;
      return content;
    };
    // An answer arriving after the chat was closed is kept, but not read aloud or acted on.
    const say = (content: string) => speakOn && !closedRef.current && speak(content, note ? "en" : replyLang);

    if (RESUME_PATTERN.test(text) || RESUME_PATTERN.test(ask)) {
      await minDelay;
      if (stale()) return;
      setWaiting(false);
      // The hero fetch may still be in flight on slow connections: wait for it instead of guessing.
      const uploaded =
        resumeUrl ||
        (await fetchWithSessionCache<any>("hero_data", "/api/hero")
          .then((h) => h?.resumeUrl || (h?.gDriveResume ? toDriveView(h.gDriveResume) : ""))
          .catch(() => ""));
      // No uploaded PDF → the one-page résumé generated from the live portfolio.
      const content = await localize(
        uploaded
          ? "Here's Nilay's latest resume — tap below to view or download it."
          : "Here's Nilay's one-page resume, generated from his live portfolio — tap below to view or save it as PDF."
      );
      if (stale()) return;
      say(content);
      addBot({
        content,
        resumeUrl: uploaded || "/resume/tailored",
        quickReplies: ["How can I contact him?", "What projects has he built?"],
      });
      playSound("happy");
      return;
    }

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: ask, context: contextRef.current, language: lang, path: pathname }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      const localized = await localize(data.reply);
      const reply = note ? `${localized}\n\n_${note}_` : localized;
      await minDelay;
      if (stale()) return;
      contextRef.current = data.context || contextRef.current;
      setWaiting(false);
      // Suggest follow-ups the visitor hasn't asked yet, topping up from the general pool.
      const suggestions = Array.from(new Set<string>([...(data.quickReplies || []), ...FOLLOW_UP_POOL])).filter(
        (q) => !askedRef.current.has(q.toLowerCase())
      );
      const goTo: string | undefined = data.navigate && data.navigate !== pathname ? data.navigate : undefined;
      addBot({
        content: goTo ? `${reply}\n\n_Opening it for you…_` : reply,
        links: data.links,
        quickReplies: suggestions.slice(0, 3),
      });
      say(localized);
      if (goTo)
        setTimeout(() => {
          if (stale() || closedRef.current) return;
          router.push(goTo);
          closeIfCovering();
        }, 1200);
      // "Not on the portfolio" answers read as apologetic, not puzzled.
      const mood = data.emotion === "confused" ? "sad" : data.emotion || "happy";
      playSound((mood === "thinking" ? "receive" : mood) as SoundName);
    } catch {
      // Offline / server error: answer from curated rules if possible.
      let pool = rules;
      if (!pool.length) {
        try {
          pool = (await (await fetch("/api/chatbot")).json()).rules || [];
          setRules(pool);
        } catch {}
      }
      await minDelay;
      if (stale()) return;
      setWaiting(false);
      const rule = localRuleAnswer(text, pool);
      if (rule) {
        addBot({ content: rule.answer, links: rule.links, quickReplies: rule.quickReplies });
        playSound("receive");
      } else {
        addBot({
          content: "Sorry — I'm having trouble connecting right now. Please try again in a moment, or reach Nilay through the contact page.",
          links: [{ label: "Contact page", url: "/contact" }],
        });
        playSound("sad");
      }
    }
  };

  return send;
}
