"use client";

import { Eye, Loader2, Save, Sparkles } from "lucide-react";

/** Title, preview link and the Save button with its upload progress. */
export default function EditorHeader({ saving, uploadProgress, onSave }: {
  saving: boolean;
  uploadProgress: number;
  onSave: () => void;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-zinc-200/80 dark:border-zinc-800/80">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 text-xs font-bold uppercase tracking-wider mb-2">
          <Sparkles className="w-3.5 h-3.5" /> Landing Presentation
        </div>
        <h1 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
          Hero & Home Studio
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Configure landing banner headlines, profile portraits, resume files, and live metrics.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <a
          href="/"
          target="_blank"
          className="px-4 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-700 text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2 hover:bg-zinc-200/80 dark:hover:bg-zinc-700/80 active:scale-98 transition-all"
        >
          <Eye className="w-4 h-4 text-cyan-500" /> Preview
        </a>

        <button
          onClick={onSave}
          disabled={saving}
          className="relative overflow-hidden px-6 py-2.5 rounded-2xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs sm:text-sm font-bold shadow-lg shadow-zinc-950/10 hover:opacity-95 active:scale-98 transition-all disabled:opacity-50 flex items-center gap-2"
        >
          {saving && (
            <div
              className="absolute left-0 top-0 bottom-0 bg-cyan-500/30 transition-all duration-200 ease-out z-0"
              style={{ width: `${uploadProgress}%` }}
            />
          )}
          <span className="relative z-10 flex items-center gap-2">
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {uploadProgress > 0 && uploadProgress < 100
                  ? `Uploading ${uploadProgress}%`
                  : "Processing..."}
              </>
            ) : (
              <>
                <Save className="w-4 h-4" /> Save Changes
              </>
            )}
          </span>
        </button>
      </div>
    </div>
  );
}
