"use client";

import type { Dispatch, SetStateAction } from "react";
import { AlertCircle, Crop, Loader2, Monitor, RefreshCw, Trash2, Upload } from "lucide-react";
import { SafeEmbed } from "@/components/ui/MediaFrame";
import type { ProjectForm } from "./form";

/** Frame style, the cover image and the Google Drive fallback. */
export default function MediaCard({ formData, setFormData, previewUrl, fileError, extracting, onFileChange, onOpenCropper, onRemove, onExtract }: {
  formData: ProjectForm;
  setFormData: Dispatch<SetStateAction<ProjectForm>>;
  previewUrl: string | null;
  fileError: string | null;
  extracting: boolean;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onOpenCropper: () => void;
  onRemove: () => void;
  onExtract: () => void;
}) {
  return (
    <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Monitor size={16} className="text-cyan-500" />
          <div>
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Visual Media & Mockup Frame</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Upload any ratio image (PNG, JPG, WebP) or configure a Google Drive embed</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold tracking-wider text-zinc-500 dark:text-zinc-400 uppercase">Frame Style:</span>
          <div className="flex p-0.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/60">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, frameStyle: "Browser" })}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                formData.frameStyle === "Browser" 
                  ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-sm" 
                  : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
              }`}
            >
              macOS Browser
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, frameStyle: "None" })}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                formData.frameStyle === "None" 
                  ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-sm" 
                  : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
              }`}
            >
              Borderless
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Direct Upload & Fitted Preview */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-wider text-zinc-500 dark:text-zinc-400 uppercase">Primary Cover Image</span>
            <label 
              htmlFor="image-upload" 
              className="cursor-pointer px-3.5 py-1.5 rounded-xl text-xs font-bold bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 shadow-sm active:scale-95 transition-all"
            >
              Choose Media
            </label>
            <input id="image-upload" type="file" accept=".jpg,.jpeg,.png,.gif,image/*" className="hidden" onChange={onFileChange} />
          </div>

          {fileError && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-medium">
              <AlertCircle size={14} /> {fileError}
            </div>
          )}

          {/* Fitted Preview Container: Shows any ratio without cutting */}
          <div className="w-full aspect-[16/10] rounded-2xl border-2 border-dashed border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center relative overflow-hidden group p-3">
            {previewUrl ? (
              <div className="relative w-full h-full flex items-center justify-center">
                {/* Ambient blurred backdrop for letterboxing */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-25 dark:opacity-15 scale-110 pointer-events-none select-none"
                />
                {/* 100% UN-CUT Fitted Image */}
                <div className="relative z-10 w-full h-full flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Cover Preview"
                    className="w-full h-full object-contain rounded-xl drop-shadow-sm select-none"
                  />
                </div>
                {/* Overlay Action Buttons */}
                <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5 opacity-90 group-hover:opacity-100 transition-opacity">
                  <button 
                    type="button" 
                    onClick={onOpenCropper} 
                    className="px-2.5 py-1.5 rounded-xl bg-zinc-900/90 hover:bg-zinc-900 text-white text-[11px] font-bold shadow-md backdrop-blur-sm flex items-center gap-1 transition-all"
                    title="Crop or Reframe image"
                  >
                    <Crop size={12} /> Crop / Reframe
                  </button>
                  <button 
                    type="button" 
                    onClick={onRemove} 
                    className="p-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-md backdrop-blur-sm transition-all"
                    title="Remove Image"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center p-6 text-zinc-400">
                <Upload className="w-8 h-8 mb-2 opacity-40" />
                <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">No Image Uploaded</span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">Supports any ratio (Square, 4:3, 16:9, Portrait) without cut</span>
              </div>
            )}
          </div>
        </div>

        {/* Google Drive Fallback & Auto-Extract */}
        <div className="space-y-3">
          <span className="text-[11px] font-semibold tracking-wider text-zinc-500 dark:text-zinc-400 uppercase">Google Drive Fallback / Embed</span>
          <div className="flex gap-2">
            <input 
              type="text" 
              value={formData.gDriveImage} 
              onChange={(e) => setFormData({ ...formData, gDriveImage: e.target.value })} 
              placeholder="Paste Google Drive share URL or <iframe> embed..." 
              className="flex-1 px-4 py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 text-xs font-mono outline-none focus:ring-2 focus:ring-blue-500/20" 
            />
            <button 
              type="button" 
              onClick={onExtract}
              disabled={!formData.gDriveImage || extracting}
              className="px-4 py-2.5 rounded-2xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 font-bold text-xs border border-zinc-200 dark:border-zinc-700 disabled:opacity-40 flex items-center gap-1.5 transition-colors"
            >
              {extracting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
              Extract
            </button>
          </div>

          {/* G-Drive Fitted Preview */}
          <div className="w-full aspect-[16/10] rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center relative overflow-hidden p-3">
            {formData.gDriveImage ? (
              formData.gDriveImage.includes("<iframe") ? (
                <SafeEmbed className="w-full h-full [&>iframe]:w-full [&>iframe]:h-full pointer-events-none" html={formData.gDriveImage} />
              ) : (
                <div className="relative w-full h-full flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={formData.gDriveImage}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-20 dark:opacity-10 scale-110 pointer-events-none select-none"
                  />
                  <div className="relative z-10 w-full h-full flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={formData.gDriveImage}
                      alt="G-Drive fallback"
                      className="w-full h-full object-contain rounded-xl drop-shadow-sm select-none"
                    />
                  </div>
                </div>
              )
            ) : (
              <span className="text-xs text-zinc-400 font-medium">G-Drive thumbnail preview will appear here</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
