"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import ChatLauncher from "@/components/chatbot/ChatLauncher";
import ChatHeader from "@/components/chatbot/ChatHeader";
import ChatMessages from "@/components/chatbot/ChatMessages";
import ChatComposer from "@/components/chatbot/ChatComposer";
import { createSend } from "@/components/chatbot/chatSend";
import { playSound, isSoundEnabled, setSoundEnabled } from "@/components/chatbot/sounds";
import { fetchWithSessionCache } from "@/lib/clientCache";
import {
  type ChatLang,
  stopSpeaking,
  getRecognition,
  speechLocale,
  loadSpeakPref,
  saveSpeakPref,
  loadLangPref,
  saveLangPref,
} from "@/components/chatbot/language";
import { TEASERS, WELCOME, toDriveView, type Message, type Rule } from "@/components/chatbot/chatbotData";

export default function Chatbot() {
  const pathname = usePathname();
  const router = useRouter();
  const reduceMotion = useReducedMotion();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [waiting, setWaiting] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [teaser, setTeaser] = useState(0);
  const [teaserDismissed, setTeaserDismissed] = useState(false);
  const [resumeUrl, setResumeUrl] = useState("");
  const [rules, setRules] = useState<Rule[]>([]);
  const [lang, setLang] = useState<ChatLang>("en");
  const [speakOn, setSpeakOn] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const recognitionRef = useRef<any>(null);

  const contextRef = useRef<string | undefined>(undefined);
  const askedRef = useRef<Set<string>>(new Set());
  const chatIdRef = useRef(0);
  const closedRef = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const dragBounds = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSoundOn(isSoundEnabled());
    setSpeakOn(loadSpeakPref());
    setLang(loadLangPref());
    setVoiceSupported(Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition));
    fetchWithSessionCache<any>("hero_data", "/api/hero")
      .then((h) => setResumeUrl(h?.resumeUrl || (h?.gDriveResume ? toDriveView(h.gDriveResume) : "")))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (isOpen || teaserDismissed) return;
    const id = setInterval(() => setTeaser((t) => (t + 1) % TEASERS.length), 6000);
    return () => clearInterval(id);
  }, [isOpen, teaserDismissed]);

  useEffect(() => {
    if (!isOpen) return;
    setTimeout(() => inputRef.current?.focus(), 250);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const scrollToEnd = useCallback(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);
  useEffect(scrollToEnd, [messages, waiting, scrollToEnd]);

  // Settings popover closes on any outside click.
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [menuOpen]);

  // Composer grows with its content (up to ~5 lines).
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [input, isOpen]);

  const open = () => {
    closedRef.current = false;
    setIsOpen(true);
    setTeaserDismissed(true);
    playSound("open");
  };

  const close = () => {
    closedRef.current = true;
    setIsOpen(false);
    setMenuOpen(false);
    stopSpeaking();
    dropRecording();
    playSound("close");
  };

  // Forgetting the recogniser first means its late `onend` sends nothing.
  const dropRecording = () => {
    const rec = recognitionRef.current;
    recognitionRef.current = null;
    rec?.abort?.();
    setListening(false);
  };

  // The chat fills small screens, so close it to show the page it links to.
  const closeIfCovering = () => {
    if (!window.matchMedia("(min-width: 640px) and (min-height: 600px)").matches) close();
  };

  const onLauncherClick = () => {
    if (dragged.current) return;
    if (isOpen) close();
    else open();
  };

  const send = createSend({
    waiting, lang, speakOn, resumeUrl, rules, setRules, pathname, router, reduceMotion,
    chatIdRef, closedRef, askedRef, contextRef, setMessages, setInput, setWaiting, closeIfCovering,
  });

  const reset = () => {
    setMenuOpen(false);
    chatIdRef.current++;
    askedRef.current.clear();
    setWaiting(false);
    stopSpeaking();
    dropRecording();
    setMessages([WELCOME]);
    contextRef.current = undefined;
    playSound("receive");
  };

  const toggleSpeak = () => {
    const next = !speakOn;
    setSpeakOn(next);
    saveSpeakPref(next);
    if (!next) stopSpeaking();
  };

  const changeLang = (next: ChatLang) => {
    setLang(next);
    saveLangPref(next);
  };

  // Speech-to-text in the chosen language; the final transcript is sent as a question.
  const toggleListening = () => {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const rec = getRecognition();
    if (!rec) return;
    stopSpeaking();
    rec.lang = speechLocale(lang);
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    let finalText = "";
    rec.onresult = (e: any) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText += t;
        else interim += t;
      }
      setInput((finalText + interim).trim());
    };
    rec.onend = () => {
      if (recognitionRef.current !== rec) return;
      setListening(false);
      if (finalText.trim()) send(finalText);
    };
    rec.onerror = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) playSound("happy");
  };

  if (pathname?.startsWith("/admin")) return null;

  return (
    <>
      <ChatLauncher
        dragBounds={dragBounds}
        dragged={dragged}
        isOpen={isOpen}
        teaser={teaser}
        teaserDismissed={teaserDismissed}
        setTeaserDismissed={setTeaserDismissed}
        reduceMotion={reduceMotion}
        open={open}
        onLauncherClick={onLauncherClick}
      />

      {/* Chat window */}
      <AnimatePresence>
        {isOpen && (
          <motion.section
            role="dialog"
            aria-label="Chat with Nilay's assistant"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
            // Phones / short screens: full-screen sheet above the navbar (safe-area aware).
            // Tablets and up: floating panel above the launcher, larger on 2xl and TVs.
            className="fixed z-[70] inset-0 h-[100dvh] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] float:z-[60] float:inset-auto float:pt-0 float:pb-0 float:bottom-28 float:right-5 float:w-[430px] float:h-[660px] float:max-h-[calc(100dvh-9rem)] float:rounded-[24px] float:border 2xl:w-[480px] 2xl:h-[740px] tv:w-[600px] tv:h-[920px] tv:text-lg flex flex-col overflow-hidden bg-[#FAF9F5] dark:bg-[#262624] text-[#1F1E1D] dark:text-[#F5F4EF] border-[#E8E4DA] dark:border-[#3D3D3A] float:shadow-[0_28px_80px_-16px_rgba(31,30,29,0.35)]"
          >
            <ChatHeader
              listening={listening}
              waiting={waiting}
              menuRef={menuRef}
              menuOpen={menuOpen}
              setMenuOpen={setMenuOpen}
              lang={lang}
              changeLang={changeLang}
              speakOn={speakOn}
              toggleSpeak={toggleSpeak}
              soundOn={soundOn}
              toggleSound={toggleSound}
              reset={reset}
              close={close}
            />

            <ChatMessages
              scrollRef={scrollRef}
              messages={messages}
              setMessages={setMessages}
              waiting={waiting}
              reduceMotion={reduceMotion}
              scrollToEnd={scrollToEnd}
              closeIfCovering={closeIfCovering}
              send={send}
            />

            <ChatComposer
              inputRef={inputRef}
              input={input}
              setInput={setInput}
              send={send}
              listening={listening}
              waiting={waiting}
              voiceSupported={voiceSupported}
              toggleListening={toggleListening}
            />
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
