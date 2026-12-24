"use client";

import Link from "next/link";
import { ArrowLeft, Eye, Loader2, Save } from "lucide-react";

/** Back link, heading, and the Preview and Save buttons. */
export default function EditorHeader({ isNew, title, status, saving, onPreview, onSave }: {
  isNew: boolean;
  title: string;
  status: string;
  saving: boolean;
  onPreview: () => void;
  onSave: (e: React.FormEvent) => void;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-200/80 dark:border-zinc-800/80">
      <div className="flex items-center gap-4">
        <Link 
          href="/admin/projects" 
          className="flex items-center justify-center w-9 h-9 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 shadow-sm active:scale-95 transition-all"
        >
          <ArrowLeft size={16} />
        </Link>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold tracking-wider text-blue-600 dark:text-blue-400 uppercase">
              {isNew ? "Create Mode" : "Inspector & Editor"}
            </span>
            <span className="text-zinc-300 dark:text-zinc-700">•</span>
            <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              {status}
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            {isNew ? "New Portfolio Project" : title || "Edit Project"}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button 
          type="button" 
          onClick={onPreview} 
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border border-zinc-200 dark:border-zinc-700 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-sm active:scale-[0.98] transition-all"
        >
          <Eye size={15} /> QuickLook Preview
        </button>
        <button 
          type="button"
          onClick={onSave} 
          disabled={saving} 
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 shadow-md disabled:opacity-50 active:scale-[0.98] transition-all"
        >
          {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          <span>{saving ? "Saving..." : "Save Project"}</span>
        </button>
      </div>
    </div>
  );
}
