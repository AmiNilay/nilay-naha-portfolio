"use client";

import SkillPicker, { SkillIcon } from "@/components/admin/SkillPicker";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

/**
 * Hero tech list editor: the selected items (with logos) can be reordered or
 * removed, and new ones are picked from the same logo catalog as Admin → About.
 * Stored as the comma-separated `techStack` string; legacy free-text items keep working.
 */
export default function TechStackEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const items = value.split(",").map((t) => t.trim()).filter(Boolean);
  const commit = (next: string[]) => onChange(next.join(", "));
  const toggle = (name: string) =>
    commit(items.some((t) => t.toLowerCase() === name.toLowerCase())
      ? items.filter((t) => t.toLowerCase() !== name.toLowerCase())
      : [...items, name]);
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    commit(next);
  };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {items.map((t, i) => (
          <span
            key={t}
            className="inline-flex items-center gap-1 pl-1 pr-1.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-[11px] font-semibold text-zinc-800 dark:text-zinc-200"
          >
            <button type="button" onClick={() => move(i, -1)} aria-label={`Move ${t} left`} className="p-0.5 text-zinc-400 hover:text-cyan-500 disabled:opacity-30" disabled={i === 0}>
              <ChevronLeft className="w-3 h-3" />
            </button>
            <SkillIcon name={t} />
            {t}
            <button type="button" onClick={() => move(i, 1)} aria-label={`Move ${t} right`} className="p-0.5 text-zinc-400 hover:text-cyan-500 disabled:opacity-30" disabled={i === items.length - 1}>
              <ChevronRight className="w-3 h-3" />
            </button>
            <button type="button" onClick={() => commit(items.filter((_, k) => k !== i))} aria-label={`Remove ${t}`} className="p-0.5 text-zinc-400 hover:text-rose-500">
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
        {!items.length && <span className="text-[11px] italic text-zinc-400">Nothing selected yet — click logos below.</span>}
      </div>
      <div className="flex flex-col h-[340px] p-3 rounded-2xl border border-zinc-200/80 dark:border-zinc-700/80">
        <SkillPicker selected={items} onToggle={toggle} />
      </div>
    </div>
  );
}
