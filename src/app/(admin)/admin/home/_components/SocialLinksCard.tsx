"use client";

import type { Dispatch, SetStateAction } from "react";
import { CalendarClock, Github, Globe, Instagram, Linkedin, Mail, Twitter } from "lucide-react";
import type { HeroForm } from "./form";

/** Public profile links, booking link and email. */
export default function SocialLinksCard({ formData, setFormData }: {
  formData: HeroForm;
  setFormData: Dispatch<SetStateAction<HeroForm>>;
}) {
  return (
    <div className="p-6 sm:p-8 rounded-[32px] bg-white dark:bg-zinc-900/60 backdrop-blur-xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-[0_16px_40px_rgba(0,0,0,0.04)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.4)] space-y-4">
      <h3 className="font-bold text-base text-zinc-900 dark:text-white border-b border-zinc-100 dark:border-zinc-800/80 pb-3 flex items-center gap-2">
        <Globe className="w-4 h-4 text-cyan-500" /> Public Social Profiles
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="relative">
          <Github className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            value={formData.socialGithub}
            onChange={(e) => setFormData({ ...formData, socialGithub: e.target.value })}
            className="w-full pl-10 pr-3 py-2.5 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 font-medium"
            placeholder="GitHub URL"
          />
        </div>

        <div className="relative">
          <Linkedin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            value={formData.socialLinkedin}
            onChange={(e) => setFormData({ ...formData, socialLinkedin: e.target.value })}
            className="w-full pl-10 pr-3 py-2.5 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 font-medium"
            placeholder="LinkedIn URL"
          />
        </div>

        <div className="relative">
          <Twitter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            value={formData.socialTwitter}
            onChange={(e) => setFormData({ ...formData, socialTwitter: e.target.value })}
            className="w-full pl-10 pr-3 py-2.5 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 font-medium"
            placeholder="Twitter / X URL (Optional)"
          />
        </div>

        <div className="relative">
          <Instagram className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            value={formData.socialInstagram}
            onChange={(e) => setFormData({ ...formData, socialInstagram: e.target.value })}
            className="w-full pl-10 pr-3 py-2.5 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 font-medium"
            placeholder="Instagram URL (Optional)"
          />
        </div>

        <div className="relative">
          <CalendarClock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            value={formData.bookingUrl}
            onChange={(e) => setFormData({ ...formData, bookingUrl: e.target.value })}
            className="w-full pl-10 pr-3 py-2.5 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 font-medium"
            placeholder="Book-a-call link, e.g. https://cal.com/your-name (Optional, shows on Contact)"
          />
        </div>

        <div className="relative">
          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            value={formData.socialEmail}
            onChange={(e) => setFormData({ ...formData, socialEmail: e.target.value })}
            className="w-full pl-10 pr-3 py-2.5 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 rounded-xl text-xs sm:text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 font-medium"
            placeholder="Email Address"
          />
        </div>
      </div>
    </div>
  );
}
