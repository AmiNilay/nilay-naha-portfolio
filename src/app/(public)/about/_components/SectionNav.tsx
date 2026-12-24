import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import type { SectionId } from "./types";

export default function SectionNav({
  navTabs,
  activeTab,
  scrollToSection,
}: {
  navTabs: { id: SectionId; label: string; icon: LucideIcon }[];
  activeTab: string;
  scrollToSection: (id: SectionId) => void;
}) {
  return (
    <div className="sticky top-20 z-30 mb-16 flex justify-center">
      <div className="flex items-center gap-1 p-1.5 rounded-2xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur-2xl border border-zinc-200/80 dark:border-zinc-800 shadow-[0_12px_36px_rgba(0,0,0,0.08)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.5)] overflow-x-auto max-w-full">
        {navTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => scrollToSection(tab.id)}
              className={`relative px-4 py-2 rounded-xl text-xs md:text-sm font-bold tracking-tight whitespace-nowrap transition-colors duration-200 select-none ${
                isActive
                  ? "text-zinc-950 dark:text-white"
                  : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="aboutActiveTab"
                  transition={{ type: "spring", stiffness: 380, damping: 28 }}
                  className="absolute inset-0 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/60 dark:border-zinc-700/60 shadow-sm"
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
