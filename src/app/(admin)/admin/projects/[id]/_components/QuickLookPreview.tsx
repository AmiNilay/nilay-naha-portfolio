"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import { SafeEmbed } from "@/components/ui/MediaFrame";
import RichPreview from "@/components/admin/RichPreview";
import type { ProjectForm } from "./form";

/** Full-screen look at the project as typed, before saving. */
export default function QuickLookPreview({ open, formData, tags, image, onClose }: {
  open: boolean;
  formData: ProjectForm;
  tags: string[];
  image: string;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xl flex flex-col justify-end sm:justify-center p-0 sm:p-6"
        >
          <motion.div 
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            transition={{ type: "spring", stiffness: 350, damping: 30 }}
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-t-3xl sm:rounded-3xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden mx-auto"
          >
            {/* Preview Window Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/80 dark:bg-zinc-900/80 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <button 
                    type="button" 
                    onClick={() => onClose()}
                    className="w-3 h-3 rounded-full bg-rose-500 hover:opacity-80 transition-opacity" 
                    title="Close"
                  />
                  <div className="w-3 h-3 rounded-full bg-amber-500 opacity-60" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500 opacity-60" />
                </div>
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 pl-2">
                  QuickLook Preview — {formData.title || "Untitled Project"}
                </span>
              </div>
              <button 
                type="button" 
                onClick={() => onClose()} 
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Preview Scrollable Body */}
            <div className="p-8 overflow-y-auto space-y-8">
              <div>
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {tags.map((tag, i) => (
                      <span key={i} className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 mb-3">
                  {formData.title || "Project Title"}
                </h1>
                <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  <span>{formData.role || "Role not specified"}</span>
                  <span>•</span>
                  <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                    {formData.status}
                  </span>
                  {formData.featured && (
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-1">
                      <Sparkles size={11} /> Featured
                    </span>
                  )}
                </div>
              </div>

              {image && (
                <div className={`w-full rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950 shadow-lg ${formData.frameStyle === 'Browser' ? 'pt-8 relative' : ''}`}>
                  {formData.frameStyle === 'Browser' && (
                    <div className="absolute top-0 left-0 w-full h-8 bg-zinc-200/80 dark:bg-zinc-800/80 border-b border-zinc-200 dark:border-zinc-700/60 flex items-center px-3 gap-1.5 z-20">
                      <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                      <div className="mx-auto text-[11px] font-mono text-zinc-600 dark:text-zinc-400 px-3 py-0.5 bg-white/70 dark:bg-zinc-900/70 rounded-md">
                        {formData.liveLink || "https://preview.local"}
                      </div>
                    </div>
                  )}

                  {/* Fitted Preview Stage without crop */}
                  <div className="relative h-[320px] sm:h-[420px] w-full flex items-center justify-center p-4 overflow-hidden">
                    {image.includes("<iframe") ? (
                      <SafeEmbed className="w-full aspect-[16/9] [&>iframe]:w-full [&>iframe]:h-full" html={image} />
                    ) : (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={image}
                          alt=""
                          aria-hidden="true"
                          className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-25 dark:opacity-15 scale-110 pointer-events-none select-none"
                        />
                        {/* 100% UN-CUT Fitted Image */}
                        <div className="relative z-10 w-full h-full flex items-center justify-center">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={image}
                            alt="Preview"
                            className="w-full h-full object-contain rounded-xl drop-shadow-md select-none"
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              <RichPreview
                content={formData.description}
                empty="No description provided yet..."
                className="prose prose-zinc dark:prose-invert max-w-none text-zinc-800 dark:text-zinc-200 leading-relaxed"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
