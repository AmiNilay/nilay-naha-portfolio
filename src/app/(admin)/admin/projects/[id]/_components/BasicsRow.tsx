"use client";

import type { Dispatch, SetStateAction } from "react";
import { Calendar, CheckCircle2, Layers, Sparkles, Wand2 } from "lucide-react";
import type { ProjectForm } from "./form";

/** Title and slug, plus state, publish date and the featured switch. */
export default function BasicsRow({ formData, setFormData }: {
  formData: ProjectForm;
  setFormData: Dispatch<SetStateAction<ProjectForm>>;
}) {
  const generateSlug = () => {
    const slug = formData.title.toLowerCase().trim().replace(/[^\w ]+/g, "").replace(/ +/g, "-");
    setFormData({ ...formData, slug });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-2 p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Layers size={16} className="text-blue-600 dark:text-blue-400" />
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Project Identity</h2>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold tracking-wider text-zinc-500 dark:text-zinc-400 uppercase">Project Title</label>
          <input 
            value={formData.title} 
            onChange={(e) => setFormData({ ...formData, title: e.target.value })} 
            className="w-full px-4 py-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all placeholder:text-zinc-400" 
            placeholder="e.g. Autonomous Yield Prediction Engine" 
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <label className="text-[11px] font-semibold tracking-wider text-zinc-500 dark:text-zinc-400 uppercase">URL Slug</label>
            <button 
              type="button" 
              onClick={generateSlug} 
              className="text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              <Wand2 size={11} /> Auto-Generate
            </button>
          </div>
          <div className="flex items-center px-4 py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950 font-mono text-xs text-zinc-700 dark:text-zinc-300">
            <span className="text-zinc-400 select-none">/projects/</span>
            <input 
              value={formData.slug} 
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })} 
              className="flex-1 bg-transparent border-none outline-none text-zinc-900 dark:text-zinc-100" 
              placeholder="yield-prediction-engine" 
            />
          </div>
        </div>
      </div>

      {/* STATUS & PUBLISHING */}
      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm space-y-4 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle2 size={16} className="text-emerald-500" />
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Visibility & Status</h2>
          </div>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold tracking-wider text-zinc-500 dark:text-zinc-400 uppercase">State</label>
              <select 
                value={formData.status} 
                onChange={(e) => setFormData({ ...formData, status: e.target.value })} 
                className="w-full px-4 py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 text-xs font-semibold outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="Published">Published (Live)</option>
                <option value="Draft">Draft (Hidden)</option>
                <option value="Archived">Archived</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold tracking-wider text-zinc-500 dark:text-zinc-400 uppercase flex items-center gap-1.5">
                <Calendar size={12} /> Publication Date
              </label>
              <input 
                type="datetime-local" 
                value={formData.publishDate} 
                onChange={(e) => setFormData({ ...formData, publishDate: e.target.value })} 
                className="w-full px-4 py-2 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 text-xs outline-none focus:ring-2 focus:ring-blue-500/20" 
              />
            </div>
          </div>
        </div>

        <label className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 cursor-pointer select-none">
          <div className="flex items-center gap-2">
            <Sparkles size={15} className={formData.featured ? "text-amber-500" : "text-zinc-400"} />
            <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">Featured Showcase</span>
          </div>
          <input 
            type="checkbox" 
            checked={formData.featured} 
            onChange={(e) => setFormData({ ...formData, featured: e.target.checked })} 
            className="w-4 h-4 rounded-md accent-blue-600 cursor-pointer" 
          />
        </label>
      </div>
    </div>
  );
}
