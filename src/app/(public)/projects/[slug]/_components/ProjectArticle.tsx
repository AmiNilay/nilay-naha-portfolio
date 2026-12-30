"use client";

import Link from "next/link";
import HtmlContent from "@/components/ui/HtmlContent";
import { ArrowLeft, ArrowRight, Layers } from "lucide-react";
import ProjectDemo from "@/components/projects/ProjectDemo";
import ProjectCaseStudy, { type CaseStudyHTML } from "@/components/projects/ProjectCaseStudy";
import type { Project } from "./types";

interface ProjectArticleProps {
  project: Project;
  processedHTML: string;
  /** Server-rendered case study, only when it belongs to the project on screen. */
  caseStudyHTML?: CaseStudyHTML;
  prevProject: Project | null;
  nextProject: Project | null;
}

/** Article text, demo, case study and the links to neighbouring projects. */
export default function ProjectArticle({ project, processedHTML, caseStudyHTML, prevProject, nextProject }: ProjectArticleProps) {
  return (
    // ARTICLE PROSE CONTENT
    <article className="w-full min-w-0">
      <HtmlContent
        className="project-content rich-content prose prose-zinc dark:prose-invert max-w-none w-full
                prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-zinc-900 dark:prose-headings:text-zinc-100
                prose-h2:text-2xl sm:prose-h2:text-3xl prose-h2:mt-12 prose-h2:mb-4 prose-h2:border-b prose-h2:border-zinc-200/80 dark:prose-h2:border-zinc-800/80 prose-h2:pb-2
                prose-h3:text-xl sm:prose-h3:text-2xl prose-h3:mt-8 prose-h3:mb-3
                prose-p:text-base prose-p:leading-[1.8] prose-p:text-zinc-700 dark:prose-p:text-zinc-300
                prose-a:text-blue-600 dark:prose-a:text-blue-400 prose-a:font-semibold prose-a:no-underline hover:prose-a:underline
                prose-li:text-zinc-700 dark:prose-li:text-zinc-300 prose-li:text-base
                prose-img:rounded-3xl prose-img:shadow-xl prose-img:border prose-img:border-zinc-200 dark:prose-img:border-zinc-800
                prose-table:w-full prose-table:border-collapse prose-table:text-xs sm:prose-table:text-sm
                prose-th:p-3 prose-th:bg-zinc-100/80 dark:prose-th:bg-zinc-900/80 prose-th:text-zinc-900 dark:prose-th:text-zinc-100 prose-th:border prose-th:border-zinc-200 dark:prose-th:border-zinc-800
                prose-td:p-3 prose-td:text-zinc-700 dark:prose-td:text-zinc-300 prose-td:border prose-td:border-zinc-200 dark:prose-td:border-zinc-800"
        html={processedHTML}
      />

      <ProjectDemo url={project.demoEmbed} title={project.title} />

      {/* Markdown is rendered server-side; only trust it for the server-supplied project */}
      <ProjectCaseStudy
        html={caseStudyHTML}
        metrics={project.metrics}
        evaluation={project.evaluation}
      />

      {/* PREVIOUS & NEXT PROJECT SWITCHER */}
      <div className="mt-16 pt-8 border-t border-zinc-200/80 dark:border-zinc-800/80 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {prevProject ? (
          <Link
            href={`/projects/${prevProject.slug}`}
            className="flex flex-col p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all group active:scale-[0.99] shadow-xs"
          >
            <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5 mb-1 group-hover:-translate-x-0.5 transition-transform">
              <ArrowLeft size={13} /> Previous Case Study
            </span>
            <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
              {prevProject.title}
            </span>
          </Link>
        ) : (
          <div />
        )}

        {nextProject ? (
          <Link
            href={`/projects/${nextProject.slug}`}
            className="flex flex-col items-end text-right p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all group active:scale-[0.99] shadow-xs"
          >
            <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5 mb-1 group-hover:translate-x-0.5 transition-transform">
              Next Case Study <ArrowRight size={13} />
            </span>
            <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
              {nextProject.title}
            </span>
          </Link>
        ) : (
          <div />
        )}
      </div>

      {/* RETURN BUTTON */}
      <div className="mt-12 flex justify-center">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 px-8 py-3 rounded-2xl bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold shadow-lg active:scale-95 transition-all"
        >
          <Layers size={14} className="text-white dark:text-zinc-900" />
          <span className="text-white dark:text-zinc-900">View All Projects</span>
        </Link>
      </div>
    </article>
  );
}
