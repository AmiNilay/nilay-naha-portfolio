"use client";

import type { Dispatch, RefObject, SetStateAction } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, RotateCcw, Volume2, VolumeX, AudioLines, MoreHorizontal, Languages } from "lucide-react";
import ChatbotLogo from "@/components/chatbot/ChatbotLogo";
import { MenuItem } from "@/components/chatbot/ChatParts";
import { LANGUAGES, type ChatLang } from "@/components/chatbot/language";

interface Props {
  listening: boolean;
  waiting: boolean;
  menuRef: RefObject<HTMLDivElement>;
  menuOpen: boolean;
  setMenuOpen: Dispatch<SetStateAction<boolean>>;
  lang: ChatLang;
  changeLang: (next: ChatLang) => void;
  speakOn: boolean;
  toggleSpeak: () => void;
  soundOn: boolean;
  toggleSound: () => void;
  reset: () => void;
  close: () => void;
}

export default function ChatHeader({ listening, waiting, menuRef, menuOpen, setMenuOpen, lang, changeLang, speakOn, toggleSpeak, soundOn, toggleSound, reset, close }: Props) {
  const status = listening ? "Listening…" : waiting ? "Thinking…" : "Answers from this portfolio";

  return (
    <>
      {/* Header */}
      <header className="relative flex items-center gap-3 pl-4 pr-2.5 py-3 border-b border-[#EDE9DF] dark:border-[#34342F]">
        <ChatbotLogo size={44} />
        <div className="min-w-0 flex-1">
          <p className="font-serif text-[17px] leading-tight tracking-[-0.01em] whitespace-nowrap">Nilay&apos;s Assistant</p>
          <p className="mt-0.5 text-xs text-[#6B6860] dark:text-[#A3A097] flex items-center gap-1.5 whitespace-nowrap">
            <span className={`w-1.5 h-1.5 rounded-full ${listening ? "bg-rose-500 animate-pulse" : waiting ? "bg-amber-500 animate-pulse" : "bg-emerald-500"}`} />
            {status}
          </p>
        </div>

        <div ref={menuRef} className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Chat settings"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            title="Settings"
            className="p-2 rounded-xl text-[#6B6860] dark:text-[#A3A097] hover:text-[#1F1E1D] dark:hover:text-white hover:bg-[#F0EEE6] dark:hover:bg-[#30302E] transition-colors"
          >
            <MoreHorizontal className="w-[18px] h-[18px]" />
          </button>
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                role="menu"
                initial={{ opacity: 0, y: -4, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.97 }}
                transition={{ duration: 0.14 }}
                className="absolute right-0 top-[calc(100%+6px)] z-10 w-60 p-1.5 rounded-2xl bg-white dark:bg-[#30302E] border border-[#E8E4DA] dark:border-[#3D3D3A] shadow-[0_16px_40px_-12px_rgba(0,0,0,0.3)]"
              >
                <label className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px]">
                  <Languages className="w-4 h-4 text-[#6B6860] dark:text-[#A3A097] shrink-0" />
                  <span className="flex-1">Language</span>
                  <select
                    value={lang}
                    onChange={(e) => changeLang(e.target.value as ChatLang)}
                    aria-label="Answer language"
                    className="max-w-[110px] px-2 py-1 rounded-lg text-xs bg-[#F0EEE6] dark:bg-[#262624] border-none focus:outline-none focus:ring-2 focus:ring-[#D97757]/40"
                  >
                    {LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                </label>
                <MenuItem
                  icon={<AudioLines className="w-4 h-4" />}
                  label="Read answers aloud"
                  checked={speakOn}
                  onClick={toggleSpeak}
                />
                <MenuItem
                  icon={soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  label="Sound effects"
                  checked={soundOn}
                  onClick={toggleSound}
                />
                <div className="my-1 h-px bg-[#EDE9DF] dark:bg-[#3D3D3A]" />
                <MenuItem icon={<RotateCcw className="w-4 h-4" />} label="Start a new chat" onClick={reset} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <button
          onClick={close}
          aria-label="Close chat"
          className="p-2 rounded-xl text-[#6B6860] dark:text-[#A3A097] hover:text-[#1F1E1D] dark:hover:text-white hover:bg-[#F0EEE6] dark:hover:bg-[#30302E] transition-colors"
        >
          <X className="w-[18px] h-[18px]" />
        </button>
      </header>
    </>
  );
}
