"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, ArrowUpRight, Check } from "lucide-react";
import { safeUrl } from "@/lib/utils";
import { SPINNER_VERBS, type LinkItem } from "@/components/chatbot/chatbotData";

/** Rotating "Pondering…" label: random start, new word every ~1.4 s, crossfades unless reduced motion. */
export function SpinnerVerb({ reduceMotion }: { reduceMotion: boolean }) {
  const [i, setI] = useState(() => Math.floor(Math.random() * SPINNER_VERBS.length));
  useEffect(() => {
    const id = setInterval(
      () => setI((prev) => (prev + 1 + Math.floor(Math.random() * (SPINNER_VERBS.length - 1))) % SPINNER_VERBS.length),
      1400
    );
    return () => clearInterval(id);
  }, []);
  return (
    <span className="relative inline-flex min-w-0 text-[13.5px] italic text-[#8A877E] dark:text-[#A3A097]" aria-hidden>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={i}
          initial={reduceMotion ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: 0.18 }}
          className="truncate"
        >
          {SPINNER_VERBS[i]}…
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function LinkChip({ link, onNavigate }: { link: LinkItem; onNavigate: () => void }) {
  // safeUrl keeps http(s), mailto:, tel: and site-relative links and drops anything
  // else (e.g. javascript:). The old check also dropped mailto:, hiding the "Email" chip.
  const href = safeUrl(link.url);
  if (!href) return null;
  const internal = href.startsWith("/");
  const className =
    "inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[13px] border border-[#D97757]/35 text-[#B4532F] dark:text-[#E8957A] hover:bg-[#D97757]/10 transition-colors";
  return internal ? (
    <Link href={href} className={className} onClick={onNavigate}>
      {link.label}
      <ArrowUpRight className="w-3 h-3" />
    </Link>
  ) : (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {link.label}
      <ExternalLink className="w-3 h-3" />
    </a>
  );
}

export function MenuItem({ icon, label, checked, onClick }: { icon: React.ReactNode; label: string; checked?: boolean; onClick: () => void }) {
  return (
    <button
      role={checked === undefined ? "menuitem" : "menuitemcheckbox"}
      aria-checked={checked}
      onClick={onClick}
      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] text-left hover:bg-[#F0EEE6] dark:hover:bg-[#393937] transition-colors"
    >
      <span className="text-[#6B6860] dark:text-[#A3A097]">{icon}</span>
      <span className="flex-1">{label}</span>
      {checked && <Check className="w-4 h-4 text-[#D97757]" />}
    </button>
  );
}
