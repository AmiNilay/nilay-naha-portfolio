"use client";

import type { Dispatch, SetStateAction } from "react";
import { Globe, Sparkles } from "lucide-react";
import type { HeroForm } from "./form";

/** Browser tab titles, the badge, the two-line headline and the subtitle. */
export default function HeadlinesCard({ formData, setFormData }: {
  formData: HeroForm;
  setFormData: Dispatch<SetStateAction<HeroForm>>;
}) {
  return (
    <div className="p-6 sm:p-8 rounded-[32px] bg-white dark:bg-zinc-900/60 backdrop-blur-xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-[0_16px_40px_rgba(0,0,0,0.04)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.4)] space-y-6">
      <h3 className="font-bold text-base text-zinc-900 dark:text-white border-b border-zinc-100 dark:border-zinc-800/80 pb-3 flex items-center gap-2">
        <Globe className="w-4 h-4 text-cyan-500" /> Website Tab Title & Browser Metadata
      </h3>

      {/* Website Tab Title & Subtitle */}
      <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/60 dark:border-zinc-700/60 space-y-3">
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block mb-1">
            Browser Tab Title (Website & SEO Title)
          </label>
          <input
            value={formData.siteTitle}
            onChange={(e) => setFormData({ ...formData, siteTitle: e.target.value })}
            className="w-full p-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 font-bold"
            placeholder="e.g. Nilay Naha - Software Engineer"
          />
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
            This text appears on the browser tab, Google search results, and social sharing previews.
          </p>
        </div>

        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block mb-1">
            Primary Professional Title
          </label>
          <input
            value={formData.siteSubtitle}
            onChange={(e) => setFormData({ ...formData, siteSubtitle: e.target.value })}
            className="w-full p-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 font-medium"
            placeholder="e.g. Software Engineer"
          />
        </div>
      </div>

      <h3 className="font-bold text-base text-zinc-900 dark:text-white border-b border-zinc-100 dark:border-zinc-800/80 pb-3 flex items-center gap-2 pt-2">
        <Sparkles className="w-4 h-4 text-cyan-500" /> Hero Headlines & Badges
      </h3>

      {/* Badge Text & Toggle */}
      <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/60 dark:border-zinc-700/60 space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Role Eyebrow Badge
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.showAvailability}
              onChange={(e) =>
                setFormData({ ...formData, showAvailability: e.target.checked })
              }
              className="w-4 h-4 accent-emerald-500 rounded"
            />
            <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
              Show Pulsing &quot;Available&quot; Dot
            </span>
          </label>
        </div>
        <input
          value={formData.badgeText}
          onChange={(e) => setFormData({ ...formData, badgeText: e.target.value })}
          className="w-full p-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 font-medium"
          placeholder="e.g. Software Developer (Python)"
        />
      </div>

      {/* Structured Headlines */}
      <div className="space-y-3">
        <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block">
          Two-Line Hero Headline
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            value={formData.line1Bold}
            onChange={(e) => setFormData({ ...formData, line1Bold: e.target.value })}
            className="w-full p-3 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 rounded-xl text-xs sm:text-sm font-bold text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
            placeholder="Line 1 Bold (e.g. Build)"
          />
          <input
            value={formData.line1Accent}
            onChange={(e) => setFormData({ ...formData, line1Accent: e.target.value })}
            className="w-full p-3 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
            placeholder="Line 1 Accent (e.g. clean backends)"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            value={formData.line2Bold}
            onChange={(e) => setFormData({ ...formData, line2Bold: e.target.value })}
            className="w-full p-3 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 rounded-xl text-xs sm:text-sm font-bold text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
            placeholder="Line 2 Bold (e.g. ship)"
          />
          <input
            value={formData.line2Accent}
            onChange={(e) => setFormData({ ...formData, line2Accent: e.target.value })}
            className="w-full p-3 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
            placeholder="Line 2 Accent (e.g. real products)"
          />
        </div>
      </div>

      {/* Subtitle / Bio */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block">
          Subtitle Statement
        </label>
        <textarea
          value={formData.bio}
          onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
          className="w-full h-32 p-3.5 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 rounded-2xl text-xs sm:text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 leading-relaxed font-medium"
          placeholder="Write your hero subtitle statement..."
        />
      </div>
    </div>
  );
}
