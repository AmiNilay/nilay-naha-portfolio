"use client";

import Link from "next/link";
import { ArrowUpRight, Github, ExternalLink, Download, BookOpen, ChevronRight } from "lucide-react";
import TableOfContents from "@/components/blog/TableOfContents";
import { safeUrl } from "@/lib/utils";
import type { LinkedBlog, Project } from "./types";

interface ProjectSidebarProps {
  project: Project;
  linkedBlog: LinkedBlog | null;
  techStack: string[];
  contentReady: boolean;
}

/** Deliverable links, linked article, tech stack and table of contents. */
export default function ProjectSidebar({ project, linkedBlog, techStack, contentReady }: ProjectSidebarProps) {
  return (
    <aside className="space-y-6">
      <div className="lg:sticky lg:top-40 lg:max-h-[calc(100dvh-11rem)] lg:overflow-y-auto no-scrollbar lg:overscroll-contain space-y-6 pb-2">

        {/* DELIVERABLES RESOURCE DOCK */}
        <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm space-y-3">
          <h3 className="text-[11px] font-semibold tracking-wider uppercase text-zinc-500 dark:text-zinc-400">
            Live Deliverables
          </h3>

          <div className="space-y-2.5">
            {safeUrl(project.liveLink) && (
              <a
                href={safeUrl(project.liveLink)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between w-full px-4 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl text-xs font-bold shadow-md shadow-blue-500/20 active:scale-[0.98] transition-all group"
              >
                <span className="flex items-center gap-2 text-white">
                  <ExternalLink size={14} className="text-white" /> Production Site
                </span>
                <ArrowUpRight size={14} className="text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
            )}

            {safeUrl(project.githubLink) && (
              <a
                href={safeUrl(project.githubLink)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between w-full px-4 py-3 bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 rounded-2xl text-xs font-bold border border-zinc-900 dark:border-zinc-200 shadow-sm active:scale-[0.98] transition-all group"
              >
                <span className="flex items-center gap-2 text-white dark:text-zinc-900">
                  <Github size={14} className="text-white dark:text-zinc-900" /> Source Repository
                </span>
                <ArrowUpRight size={14} className="text-white dark:text-zinc-900 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
            )}

            {safeUrl(project.appLink) && (
              <a
                href={safeUrl(project.appLink)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between w-full px-4 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-xs font-bold shadow-md shadow-emerald-500/20 active:scale-[0.98] transition-all group"
              >
                <span className="flex items-center gap-2 text-white">
                  <Download size={14} className="text-white" /> Download Application
                </span>
                <ArrowUpRight size={14} className="text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
            )}

            {!project.liveLink && !project.githubLink && !project.appLink && (
              <p className="text-xs text-zinc-500 italic">No external deliverables available for this internal research case study.</p>
            )}
          </div>
        </div>

        {/* LINKED TECHNICAL ARTICLE (If available) */}
        {linkedBlog && (
          <div className="p-6 rounded-3xl bg-blue-500/5 dark:bg-blue-500/10 border border-blue-500/20 shadow-sm space-y-3">
            <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 text-[10px] font-semibold tracking-wider uppercase">
              <BookOpen size={12} /> Technical Publication
            </div>
            <Link href={`/blog/${linkedBlog.slug}`} className="block group">
              <h4 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                {linkedBlog.title}
              </h4>
            </Link>
            {linkedBlog.excerpt && (
              <p className="text-[11px] text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                {linkedBlog.excerpt}
              </p>
            )}
            <Link
              href={`/blog/${linkedBlog.slug}`}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline pt-1"
            >
              Read Deep Dive Article <ChevronRight size={12} />
            </Link>
          </div>
        )}

        {/* TECH ARSENAL STACK */}
        {techStack.length > 0 && (
          <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm space-y-3">
            <h3 className="text-[11px] font-semibold tracking-wider uppercase text-zinc-500 dark:text-zinc-400">
              Technologies & Tools
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {techStack.map((tech: string, i: number) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200/80 dark:border-zinc-700/80"
                >
                  {tech.trim()}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* TABLE OF CONTENTS */}
        {contentReady && (
          <TableOfContents contentSelector=".project-content" />
        )}

      </div>
    </aside>
  );
}
