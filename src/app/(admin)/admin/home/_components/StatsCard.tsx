"use client";

import type { Dispatch, SetStateAction } from "react";
import { Layers } from "lucide-react";
import { SkillIcon } from "@/components/admin/SkillPicker";
import { formatDeployTime, relativeDeployTime } from "@/lib/lastDeployed";
import TechStackEditor from "./TechStackEditor";
import type { HeroForm } from "./form";

/** Tech stack marquee, the three hero numbers and the status text. */
export default function StatsCard({ formData, setFormData }: {
  formData: HeroForm;
  setFormData: Dispatch<SetStateAction<HeroForm>>;
}) {
  return (
    <div className="p-6 sm:p-8 rounded-[32px] bg-white dark:bg-zinc-900/60 backdrop-blur-xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-[0_16px_40px_rgba(0,0,0,0.04)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.4)] space-y-6">
      <h3 className="font-bold text-base text-zinc-900 dark:text-white border-b border-zinc-100 dark:border-zinc-800/80 pb-3 flex items-center gap-2">
        <Layers className="w-4 h-4 text-cyan-500" /> Stats Counters & Tech Stack
      </h3>

      <div className="space-y-1.5">
        <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block">
          Tech Stack Marquee
        </label>
        <TechStackEditor
          value={formData.techStack}
          onChange={(techStack) => setFormData({ ...formData, techStack })}
        />
        <div className="flex items-center gap-3 pt-2">
          <span className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 shrink-0">Scroll speed</span>
          <input
            type="range"
            min={10}
            max={120}
            step={5}
            // Slider runs fast → slow left to right is unintuitive; invert so right = faster.
            value={130 - formData.techMarqueeSpeed}
            onChange={(e) => setFormData({ ...formData, techMarqueeSpeed: 130 - Number(e.target.value) })}
            className="flex-1 accent-cyan-500"
            aria-label="Marquee speed"
          />
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400 w-24 text-right shrink-0">
            {formData.techMarqueeSpeed}s per loop
          </span>
        </div>
        <div className="relative overflow-hidden rounded-xl border border-zinc-200/80 dark:border-zinc-700/80 bg-zinc-50 dark:bg-zinc-800/40 py-2">
          <div
            className="flex w-max"
            style={{ animation: `hero-scroll ${formData.techMarqueeSpeed}s linear infinite` }}
          >
            {[0, 1].map((copy) =>
              formData.techStack
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean)
                .map((t, i) => (
                  <span key={`${copy}-${i}`} className="mx-5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-500">
                    <SkillIcon name={t} />
                    {t}
                  </span>
                ))
            )}
          </div>
        </div>
        <p className="text-[10px] text-zinc-400">Live preview. Lower seconds = faster. Hover pauses it on the site.</p>
      </div>

      <div className="space-y-2 pt-2">
        <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block">
          Three Hero Live Stat Metrics
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-200/60 dark:border-zinc-700/60 space-y-1.5">
            <input
              value={formData.stat1Value}
              onChange={(e) => setFormData({ ...formData, stat1Value: e.target.value })}
              className="w-full p-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg text-center font-bold text-sm text-zinc-900 dark:text-white"
              placeholder="5+"
            />
            <input
              value={formData.stat1Label}
              onChange={(e) => setFormData({ ...formData, stat1Label: e.target.value })}
              className="w-full p-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg text-center text-[11px] text-zinc-600 dark:text-zinc-400"
              placeholder="Projects Built"
            />
          </div>

          <div className="p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-200/60 dark:border-zinc-700/60 space-y-1.5">
            <input
              value={formData.stat2Value}
              onChange={(e) => setFormData({ ...formData, stat2Value: e.target.value })}
              className="w-full p-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg text-center font-bold text-sm text-zinc-900 dark:text-white"
              placeholder="100%"
            />
            <input
              value={formData.stat2Label}
              onChange={(e) => setFormData({ ...formData, stat2Label: e.target.value })}
              className="w-full p-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg text-center text-[11px] text-zinc-600 dark:text-zinc-400"
              placeholder="Open Source"
            />
          </div>

          <div className="p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-200/60 dark:border-zinc-700/60 space-y-1.5">
            <input
              value={formData.stat3Value}
              onChange={(e) => setFormData({ ...formData, stat3Value: e.target.value })}
              className="w-full p-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg text-center font-bold text-sm text-zinc-900 dark:text-white"
              placeholder="AIML"
            />
            <input
              value={formData.stat3Label}
              onChange={(e) => setFormData({ ...formData, stat3Label: e.target.value })}
              className="w-full p-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg text-center text-[11px] text-zinc-600 dark:text-zinc-400"
              placeholder="Class of 2026"
            />
          </div>
        </div>
      </div>

      {/* Global Status Text */}
      <div className="space-y-1.5 pt-2">
        <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block">
          Global Pulse Status Text
        </label>
        <input
          value={formData.portfolioLastUpdated}
          onChange={(e) =>
            setFormData({ ...formData, portfolioLastUpdated: e.target.value })
          }
          className="w-full p-3 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 font-medium"
          placeholder="e.g. Actively Seeking Python / Backend Engineering Roles"
        />
        <p className="text-[11px] text-zinc-500 mt-1.5">
          &quot;Last updated&quot; is automatic: <strong>{formatDeployTime() || "set on next deploy"}</strong>
          {relativeDeployTime() && <> ({relativeDeployTime()})</>} — the time of the latest push to GitHub. Text here is shown next to it; a typed &quot;Last updated…&quot; is ignored.
        </p>
      </div>
    </div>
  );
}
