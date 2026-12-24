"use client";

import { useRef } from "react";
import type { Dispatch, SetStateAction } from "react";
import { Camera, Trash2, Upload } from "lucide-react";
import MediaFrame from "@/components/ui/MediaFrame";
import type { HeroForm } from "./form";

/** Profile avatar: preview, upload/remove, and the Google Drive fallback link. */
export default function ProfilePhotoCard({ formData, setFormData, previewUrl, onFileChange, onRemove, onExtract }: {
  formData: HeroForm;
  setFormData: Dispatch<SetStateAction<HeroForm>>;
  previewUrl: string | null;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
  onExtract: () => void;
}) {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const removePhoto = () => {
    onRemove();
    if (imageInputRef.current) imageInputRef.current.value = "";
  };

  return (
    <div className="p-6 rounded-[32px] bg-white dark:bg-zinc-900/60 backdrop-blur-xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-[0_16px_40px_rgba(0,0,0,0.04)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.4)] flex flex-col items-center text-center">
      <h3 className="font-bold text-xs text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-6 flex items-center gap-1.5">
        <Camera className="w-3.5 h-3.5 text-cyan-500" /> Profile Avatar
      </h3>

      <div className="relative w-44 h-44 rounded-full overflow-hidden border-4 border-zinc-100 dark:border-zinc-800 shadow-md bg-zinc-50 dark:bg-zinc-800 mb-6 group">
        {previewUrl ? (
          <MediaFrame src={previewUrl} alt="Preview" width={600} />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-zinc-400">
            <Upload className="w-8 h-8" />
          </div>
        )}
      </div>

      <input
        type="file"
        ref={imageInputRef}
        onChange={onFileChange}
        className="hidden"
        accept="image/jpeg, image/png, image/webp, image/gif, video/mp4, video/webm"
      />

      <div className="flex gap-2 w-full">
        <button
          onClick={() => imageInputRef.current?.click()}
          className="flex-1 py-2.5 px-4 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white font-bold text-xs transition-colors"
        >
          {previewUrl ? "Change Photo" : "Upload Photo"}
        </button>
        {previewUrl && (
          <button
            onClick={removePhoto}
            className="px-3 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-xl hover:bg-rose-100 dark:hover:bg-rose-900/60 transition-colors"
            title="Remove Photo"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
      <p className="text-[10px] text-zinc-400 mt-2">Image, GIF or MP4/WebM video. Shown on the Home page only.</p>

      {/* G-Drive Fallback */}
      <div className="mt-5 w-full text-left border-t border-zinc-100 dark:border-zinc-800/80 pt-4">
        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">
          Google Drive Link (image, GIF or video)
        </label>
        <p className="text-[10px] text-zinc-400 mb-1.5">Share as &quot;Anyone with the link&quot;. Add <code>#gif</code> for an animated GIF or <code>#video</code> for a video at the end of the link.</p>
        <div className="flex gap-1.5">
          <input
            value={formData.gDriveProfilePic}
            onChange={(e) =>
              setFormData({ ...formData, gDriveProfilePic: e.target.value })
            }
            className="flex-1 p-2 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 rounded-xl text-xs text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/20"
            placeholder="Paste G-Drive link..."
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
