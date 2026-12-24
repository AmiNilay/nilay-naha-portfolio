"use client";

import Link from "next/link";
import { ArrowLeft, Layers, AlertTriangle, RefreshCw } from "lucide-react";

export function LoadError({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="w-16 h-16 rounded-3xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center mb-6 shadow-sm">
        <AlertTriangle className="w-8 h-8" />
      </div>
      <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 mb-2">
        Unable to Load Case Study
      </h2>
      <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 max-w-md mb-6 leading-relaxed">
        {error}
      </p>
      <button 
        onClick={onRetry} 
        className="px-6 py-2.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 rounded-xl text-xs font-semibold shadow-md active:scale-95 transition-all flex items-center gap-2"
      >
        <RefreshCw className="w-4 h-4" /> Reload Case Study
      </button>
    </div>
  );
}

export function LoadingSkeleton() {
  return (
    <div className="min-h-screen pb-20 pt-24 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      {/* Breadcrumb Pill Skeleton */}
      <div className="w-32 h-8 rounded-full bg-black/[0.04] dark:bg-white/[0.05] border border-black/[0.06] dark:border-white/[0.08] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-black/[0.04] dark:via-white/[0.08] to-transparent animate-apple-shimmer" />
      </div>

      {/* Header Metadata Stage */}
      <div className="space-y-4">
        <div className="w-3/4 h-11 rounded-2xl bg-black/[0.05] dark:bg-white/[0.06] relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-black/[0.04] dark:via-white/[0.08] to-transparent animate-apple-shimmer" />
        </div>
        <div className="w-1/2 h-5 rounded-xl bg-black/[0.04] dark:bg-white/[0.05] relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-black/[0.04] dark:via-white/[0.08] to-transparent animate-apple-shimmer" />
        </div>
      </div>

      {/* Hero Media Stage Skeleton with Apple Rounded Glass Frame */}
      <div className="w-full aspect-[16/9] max-h-[460px] rounded-3xl bg-black/[0.04] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/[0.08] border-t-white/80 dark:border-t-white/15 shadow-sm relative overflow-hidden flex items-center justify-center">
        <div className="w-12 h-12 rounded-2xl bg-black/[0.04] dark:bg-white/[0.06] flex items-center justify-center text-zinc-400">
          <Layers className="w-6 h-6 stroke-1" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-black/[0.03] dark:via-white/[0.06] to-transparent animate-apple-shimmer" />
      </div>

      {/* Content Lines */}
      <div className="space-y-3 pt-4 max-w-3xl">
        <div className="w-full h-4 rounded-lg bg-black/[0.04] dark:bg-white/[0.04]" />
        <div className="w-5/6 h-4 rounded-lg bg-black/[0.04] dark:bg-white/[0.04]" />
        <div className="w-4/6 h-4 rounded-lg bg-black/[0.04] dark:bg-white/[0.04]" />
      </div>
    </div>
  );
}

export function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="w-14 h-14 rounded-3xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400 mb-2">
        <Layers size={24} />
      </div>
      <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
        Case Study Not Found
      </h1>
      <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 max-w-sm">
        The requested project might have been moved or archived.
      </p>
      <Link 
        href="/projects" 
        className="mt-2 inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-xs font-semibold shadow-md active:scale-95 transition-all"
      >
        <ArrowLeft size={14} /> Back to Projects
      </Link>
    </div>
  );
}
