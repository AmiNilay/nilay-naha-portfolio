"use client";

import type { Dispatch, RefObject, SetStateAction } from "react";
import { motion } from "framer-motion";
import { Download } from "lucide-react";
import ChatbotLogo from "@/components/chatbot/ChatbotLogo";
import MessageContent from "@/components/chatbot/MessageContent";
import { LinkChip, SpinnerVerb } from "@/components/chatbot/ChatParts";
import { STARTERS, type Message } from "@/components/chatbot/chatbotData";

interface Props {
  scrollRef: RefObject<HTMLDivElement>;
  messages: Message[];
  setMessages: Dispatch<SetStateAction<Message[]>>;
  waiting: boolean;
  reduceMotion: boolean | null;
  scrollToEnd: () => void;
  closeIfCovering: () => void;
  send: (raw: string) => void;
}

export default function ChatMessages({ scrollRef, messages, setMessages, waiting, reduceMotion, scrollToEnd, closeIfCovering, send }: Props) {
  const last = messages[messages.length - 1];
  const showStarters = messages.length === 1 && !waiting;

  return (
    <>
      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 sm:px-5 py-5 sm:py-6 space-y-5 sm:space-y-6 overscroll-contain" aria-live="polite">
        {messages.map((m) =>
          m.role === "user" ? (
            <div key={m.id} className="flex justify-end">
              <p className="max-w-[85%] px-4 py-2.5 rounded-[20px] bg-[#F0EEE6] dark:bg-[#393937] text-[15px] leading-relaxed whitespace-pre-wrap break-words">
                {m.content}
              </p>
            </div>
          ) : (
            <div key={m.id} className="flex gap-3">
              <div className="shrink-0 mt-0.5 w-7 h-7 flex items-center justify-center">
                <ChatbotLogo size={28} />
              </div>
              <div className="min-w-0 flex-1 text-[15px] leading-[1.7] text-[#2B2A27] dark:text-[#E8E6DF] space-y-3">
                <MessageContent
                  text={m.content}
                  animate={m.animate && m === last}
                  onProgress={scrollToEnd}
                  onDone={() => setMessages((prev) => prev.map((x) => (x.id === m.id ? { ...x, animate: false } : x)))}
                />
                {m.resumeUrl && (
                  <a
                    href={m.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D97757] hover:bg-[#C6613F] text-white text-sm font-medium shadow-sm transition-colors"
                  >
                    <Download className="w-4 h-4" /> View / download resume
                  </a>
                )}
                {!(m.animate && m === last) && m.links && m.links.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {m.links.map((l) => (
                      <LinkChip key={l.url + l.label} link={l} onNavigate={closeIfCovering} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )
        )}

        {waiting && (
          <div className="flex gap-3 items-center">
            <div className="shrink-0 w-7 h-7 flex items-center justify-center">
              <ChatbotLogo size={28} />
            </div>
            <div className="flex gap-1.5 py-2 shrink-0" role="status" aria-label="Assistant is thinking">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="w-2 h-2 rounded-full bg-[#D97757]"
                  animate={{ scale: [0.6, 1, 0.6], opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                />
              ))}
            </div>
            <SpinnerVerb reduceMotion={!!reduceMotion} />
          </div>
        )}

        {showStarters && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            {STARTERS.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                className="text-left px-4 py-3 rounded-2xl border border-[#E8E4DA] dark:border-[#3D3D3A] bg-white/60 dark:bg-[#30302E]/60 text-[13.5px] leading-snug text-[#3D3B36] dark:text-[#D6D3CA] hover:border-[#D97757]/50 hover:bg-white dark:hover:bg-[#30302E] transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {!waiting && last.role === "bot" && !last.animate && (last.quickReplies?.length ?? 0) > 0 && (
          <div className="flex flex-wrap gap-2 pl-10">
            {last.quickReplies!.slice(0, 3).map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                className="px-3.5 py-1.5 rounded-full text-[13px] border border-[#E8E4DA] dark:border-[#3D3D3A] text-[#3D3B36] dark:text-[#D6D3CA] hover:border-[#D97757]/50 hover:bg-white dark:hover:bg-[#30302E] transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
