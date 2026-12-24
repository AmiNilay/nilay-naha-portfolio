"use client";

import type { MutableRefObject, RefObject } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import ChatbotLogo from "@/components/chatbot/ChatbotLogo";
import { TEASERS } from "@/components/chatbot/chatbotData";

interface Props {
  dragBounds: RefObject<HTMLDivElement>;
  dragged: MutableRefObject<boolean>;
  isOpen: boolean;
  teaser: number;
  teaserDismissed: boolean;
  setTeaserDismissed: (dismissed: boolean) => void;
  reduceMotion: boolean | null;
  open: () => void;
  onLauncherClick: () => void;
}

export default function ChatLauncher({ dragBounds, dragged, isOpen, teaser, teaserDismissed, setTeaserDismissed, reduceMotion, open, onLauncherClick }: Props) {
  return (
    <>
      {/* Invisible viewport bounds for dragging the launcher. */}
      <div ref={dragBounds} className="fixed inset-3 pointer-events-none z-[59]" aria-hidden />

      {/* Launcher: the 3D character itself, no backdrop disc */}
      <motion.div
        drag
        dragConstraints={dragBounds}
        dragMomentum={false}
        dragElastic={0.15}
        onDragStart={() => (dragged.current = true)}
        onDragEnd={() => setTimeout(() => (dragged.current = false), 50)}
        className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-[60] touch-none"
      >
        <AnimatePresence>
          {!isOpen && !teaserDismissed && (
            <motion.div
              key={teaser}
              initial={{ opacity: 0, x: 8, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 8, scale: 0.95 }}
              className="absolute right-[calc(100%+6px)] bottom-6 hidden sm:flex items-center gap-2 whitespace-nowrap pl-3.5 pr-2 py-2 rounded-2xl rounded-br-md bg-[#FAF9F5]/95 dark:bg-[#30302E]/95 backdrop-blur-xl border border-[#E8E4DA] dark:border-[#3D3D3A] shadow-lg text-[13px] text-[#1F1E1D] dark:text-[#F5F4EF]"
            >
              <button onClick={open} className="text-left">
                {TEASERS[teaser]}
              </button>
              <button
                onClick={() => setTeaserDismissed(true)}
                aria-label="Dismiss"
                className="p-0.5 rounded-full text-[#8A877E] hover:text-[#1F1E1D] dark:hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          onClick={onLauncherClick}
         
          whileHover={reduceMotion ? undefined : { scale: 1.06, y: -2 }}
          whileTap={reduceMotion ? undefined : { scale: 0.94 }}
          aria-label={isOpen ? "Close chat assistant" : "Open chat assistant"}
          aria-expanded={isOpen}
          className="relative block bg-transparent rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D97757]"
        >
          <ChatbotLogo size={64} className="drop-shadow-lg" />
          {!isOpen && (
            <span className="absolute top-2 right-2 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#262624]" aria-hidden />
          )}
        </motion.button>
      </motion.div>
    </>
  );
}
