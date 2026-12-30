"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Calendar, Twitter, Linkedin, Copy, Check, Sparkles, CheckCircle2 } from "lucide-react";
import { safeUrl } from "@/lib/utils";
import ShowcaseImage from "./ShowcaseImage";
import type { Project } from "./types";

interface ProjectHeaderProps {
  project: Project;
  displayImage: string;
  copied: boolean;
  handleCopyLink: () => void;
  shareOnTwitter: () => void;
  shareOnLinkedIn: () => void;
}

/** Back link, title, share bar, showcase image and the at-a-glance facts. */
export default function ProjectHeader({
  project,
  displayImage,
  copied,
  handleCopyLink,
  shareOnTwitter,
  shareOnLinkedIn,
}: ProjectHeaderProps) {
  return (
    <>
      {/* BACK LINK & BREADCRUMBS */}
      <div className="mb-8">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors group"
        >
          <div className="flex items-center justify-center w-7 h-7 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 shadow-sm group-hover:-translate-x-1 transition-transform">
            <ArrowLeft size={13} />
          </div>
          <span>Back to All Projects</span>
        </Link>
      </div>

      {/* HERO TITLE & METADATA SECTION */}
      <header className="max-w-4xl mx-auto space-y-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
              {project.status || "Production Release"}
            </span>
            {project.role && (
              <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200/80 dark:border-zinc-700/80">
                {project.role}
              </span>
            )}
            {project.featured && (
              <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 flex items-center gap-1">
                <Sparkles size={11} /> Featured
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 leading-[1.12]">
            {project.title}
          </h1>
        </div>

        {/* Social Share & Meta Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 border-y border-zinc-200/80 dark:border-zinc-800/80">
          <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="flex items-center gap-1.5 font-medium">
              <Calendar size={13} />
              {new Date(project.publishDate || project.createdAt || Date.now()).toLocaleDateString("en-US", {
                timeZone: "Asia/Kolkata",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>

          {/* Share Buttons with High Contrast */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={shareOnTwitter}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 text-xs font-bold transition-colors"
              title="Share on X"
            >
              <Twitter size={13} className="text-zinc-800 dark:text-zinc-200" />
              <span className="hidden sm:inline">Post</span>
            </button>
            <button
              type="button"
              onClick={shareOnLinkedIn}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0A66C2] hover:bg-[#095196] text-white text-xs font-bold shadow-xs transition-colors"
              title="Share on LinkedIn"
            >
              <Linkedin size={13} className="text-white" />
              <span className="hidden sm:inline">LinkedIn</span>
            </button>
            <button
              type="button"
              onClick={handleCopyLink}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 text-xs font-bold transition-colors"
              title="Copy Case Study URL"
            >
              {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} className="text-zinc-800 dark:text-zinc-200" />}
              <span>{copied ? "Copied" : "Copy Link"}</span>
            </button>
          </div>
        </div>

        {/* MOCKUP SHOWCASE FRAME: 100% UN-CUT FITTED IMAGE */}
        {displayImage && <ShowcaseImage project={project} displayImage={displayImage} />}

        {/* AT-A-GLANCE EXECUTIVE BENTO METRICS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm">
          <div className="space-y-1">
            <span className="text-[10px] font-semibold tracking-wider uppercase text-zinc-500 dark:text-zinc-400">Position / Role</span>
            <p className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {project.role || "Lead Architect"}
            </p>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-semibold tracking-wider uppercase text-zinc-500 dark:text-zinc-400">Deployment</span>
            <p className="text-xs sm:text-sm font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <CheckCircle2 size={13} /> {project.status || "Production"}
            </p>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-semibold tracking-wider uppercase text-zinc-500 dark:text-zinc-400">Timeline</span>
            <p className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {new Date(project.publishDate || project.createdAt || Date.now()).toLocaleDateString("en-US", {
                timeZone: "Asia/Kolkata",
                month: "short",
                year: "numeric"
              })}
            </p>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-semibold tracking-wider uppercase text-zinc-500 dark:text-zinc-400">Primary Artifact</span>
            <div className="flex items-center gap-2 pt-0.5">
              {safeUrl(project.liveLink) && (
                <a
                  href={safeUrl(project.liveLink)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-0.5"
                >
                  Site <ArrowUpRight size={11} />
                </a>
              )}
              {safeUrl(project.githubLink) && (
                <a
                  href={safeUrl(project.githubLink)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:underline flex items-center gap-0.5"
                >
                  Repo <ArrowUpRight size={11} />
                </a>
              )}
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
