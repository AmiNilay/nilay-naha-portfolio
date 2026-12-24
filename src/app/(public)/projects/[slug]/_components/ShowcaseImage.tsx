"use client";

import { coverFallback } from "@/lib/driveMedia";
import { SafeEmbed } from "@/components/ui/MediaFrame";
import type { Project } from "./types";

/** Cover image (or embed) in a browser-window frame, fitted without cropping. */
export default function ShowcaseImage({ project, displayImage }: { project: Project; displayImage: string }) {
  return (
    <div className="relative rounded-3xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950 shadow-2xl">
      {project.frameStyle !== "None" && (
        <div className="h-9 bg-zinc-200/80 dark:bg-zinc-800/80 border-b border-zinc-200 dark:border-zinc-700/60 flex items-center px-4 gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          <div className="mx-auto text-[11px] font-mono text-zinc-600 dark:text-zinc-400 px-4 py-0.5 bg-white/70 dark:bg-zinc-900/70 rounded-md truncate max-w-[280px]">
            {project.liveLink || "https://case-study.nilaynaha.dev"}
          </div>
        </div>
      )}

      {/* Fitted Showcase Container: Any aspect ratio fits 100% without cut */}
      <div className="relative h-[320px] sm:h-[440px] md:h-[580px] w-full bg-zinc-100/90 dark:bg-zinc-950/90 flex items-center justify-center p-3 sm:p-6 overflow-hidden">
        {displayImage.includes("<iframe") ? (
          <SafeEmbed
            className="w-full aspect-[16/9] [&>iframe]:w-full [&>iframe]:h-full"
            html={displayImage}
            title={project.title}
          />
        ) : (
          <>
            {/* Ambient subtle blur to smoothly fill letterboxing */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={displayImage}
              {...coverFallback(project.gDriveImage)}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-20 dark:opacity-10 scale-110 pointer-events-none select-none"
            />
            {/* Crisp fitted image - Full aspect ratio without crop */}
            <div className="relative z-10 w-full h-full flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={displayImage}
                {...coverFallback(project.gDriveImage)}
                alt={project.title}
                className="w-full h-full object-contain rounded-xl drop-shadow-2xl select-none"
                onContextMenu={(e) => e.preventDefault()}
                draggable={false}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
