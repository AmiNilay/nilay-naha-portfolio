"use client";

import { useRef } from "react";
import type { Dispatch, SetStateAction } from "react";
import { FileText, Trash2, Upload } from "lucide-react";
import type { HeroForm } from "./form";

/** Resume PDF: choose/replace/remove, and the Google Drive fallback link. */
export default function ResumeCard({ formData, setFormData, selectedResume, onFileChange, onRemove, onExtract }: {
  formData: HeroForm;
  setFormData: Dispatch<SetStateAction<HeroForm>>;
  selectedResume: File | null;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
  onExtract: () => void;
}) {
  const resumeInputRef = useRef<HTMLInputElement>(null);
  const removeResume = () => {
    onRemove();
    if (resumeInputRef.current) resumeInputRef.current.value = "";
  };

  return (
    <div className="p-6 rounded-[32px] bg-white dark:bg-zinc-900/60 backdrop-blur-xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-[0_16px_40px_rgba(0,0,0,0.04)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.4)]">
      <h3 className="font-bold text-xs text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-4 flex items-center gap-1.5">
        <FileText className="w-3.5 h-3.5 text-cyan-500" /> Resume Document (PDF)
      </h3>

      <input
        type="file"
        ref={resumeInputRef}
        onChange={onFileChange}
        className="hidden"
        accept=".pdf"
      />

      {selectedResume || formData.resumeUrl || formData.gDriveResume ? (
        <div className="p-4 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 rounded-2xl space-y-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-500 shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="overflow-hidden">
              <p className="text-[10px] font-bold text-zinc-400 uppercase">Current Document</p>
              <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200 truncate">
                {selectedResume
                  ? selectedResume.name
                  : formData.resumeUrl
                  ? formData.resumeUrl.split("/").pop()
                  : "G-Drive Document Linked"}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            {(formData.resumeUrl || formData.gDriveResume) && !selectedResume && (
              <a
                href={
                  formData.resumeUrl ||
                  (formData.gDriveResume.match(/\/file\/d\/([a-zA-Z0-9_-]+)/)
                    ? `https://drive.google.com/file/d/${
                        formData.gDriveResume.match(/\/file\/d\/([a-zA-Z0-9_-]+)/)?.[1]
                      }/preview`
                    : formData.gDriveResume)
                }
                target="_blank"
                className="flex-1 text-center bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-bold py-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors"
              >
                View ↗
              </a>
            )}
            <button
              onClick={() => resumeInputRef.current?.click()}
              className="flex-1 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs font-bold py-2 rounded-xl hover:opacity-90 transition-opacity"
            >
              Replace
            </button>
            <button
              onClick={removeResume}
              className="px-2.5 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-xl hover:bg-rose-100 dark:hover:bg-rose-900/60 transition-colors"
              title="Remove Resume"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => resumeInputRef.current?.click()}
          className="w-full p-8 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl hover:border-cyan-500 transition-all flex flex-col items-center gap-2 group bg-zinc-50/50 dark:bg-zinc-850/50"
        >
          <Upload className="w-6 h-6 text-zinc-400 group-hover:text-cyan-500" />
          <span className="text-xs font-bold text-zinc-600 dark:text-zinc-300 group-hover:text-cyan-500">
            Upload PDF Resume
          </span>
        </button>
      )}

      {/* G-Drive Resume Fallback */}
      <div className="mt-5 w-full text-left border-t border-zinc-100 dark:border-zinc-800/80 pt-4">
        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
          Google Drive Resume Fallback URL
        </label>
        <div className="flex gap-1.5">
          <input
            value={formData.gDriveResume}
            onChange={(e) =>
              setFormData({ ...formData, gDriveResume: e.target.value })
            }
            className="flex-1 p-2 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 rounded-xl text-xs text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/20"
            placeholder="Paste G-Drive PDF link..."
          />
          <button
            onClick={onExtract}
            className="px-3 py-2 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs font-bold rounded-xl hover:opacity-90 transition-opacity"
          >
            Extract
          </button>
        </div>
      </div>
    </div>
  );
}
