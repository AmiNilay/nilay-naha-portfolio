"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Copy, Check, Maximize2, Minimize2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { safeUrl } from "@/lib/utils";
import type { Project } from "./types";

// Apple WWDC critically damped spring
const appleSpring = {
  type: "spring" as const,
  stiffness: 380,
  damping: 32,
};

interface TopBarProps {
  project: Project;
  showNavDock: boolean;
  focusMode: boolean;
  setFocusMode: (value: boolean) => void;
  copied: boolean;
  handleCopyLink: () => void;
}

/** Floating reading dock that appears once the visitor scrolls down. */
export default function TopBar({ project, showNavDock, focusMode, setFocusMode, copied, handleCopyLink }: TopBarProps) {
  return (
    <AnimatePresence>
      {showNavDock && (
        <motion.div
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -60, opacity: 0 }}
          transition={appleSpring}
          className="fixed top-[84px] sm:top-[92px] left-0 right-0 z-40 px-4 pointer-events-none"
        >
          <div className="max-w-4xl mx-auto flex items-center justify-between p-2.5 rounded-2xl bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 shadow-xl pointer-events-auto">
            <div className="flex items-center gap-3">
              <Link
                href="/projects"
                className="flex items-center justify-center w-8 h-8 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white border border-zinc-200 dark:border-zinc-700 transition-colors"
                title="Return to Projects"
              >
                <ArrowLeft size={14} />
              </Link>
              <div className="hidden sm:block">
                <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate max-w-[280px]">
                  {project.title}
                </h4>
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium">
                  {project.role || "Engineering Case Study"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFocusMode(!focusMode)}
                className={`p-2 rounded-xl text-xs font-bold border transition-all ${
                  focusMode
                    ? "bg-blue-600 border-blue-600 text-white shadow-sm"
                    : "bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200"
                }`}
                title={focusMode ? "Exit Focus Mode (Esc)" : "Focus Reading Mode"}
              >
                {focusMode ? <Minimize2 size={14} className="text-white" /> : <Maximize2 size={14} className="text-zinc-800 dark:text-zinc-200" />}
              </button>

              <button
                type="button"
                onClick={handleCopyLink}
                className="p-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 transition-colors"
                title="Copy Link"
              >
                {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} className="text-zinc-800 dark:text-zinc-200" />}
              </button>

              {safeUrl(project.liveLink) && (
                <a
                  href={safeUrl(project.liveLink)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-sm active:scale-95 transition-all"
                >
                  <span>Launch</span>
                  <ArrowUpRight size={13} className="text-white" />
                </a>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
