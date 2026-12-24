"use client";

import type { Dispatch, SetStateAction } from "react";
import { Github, Globe, Link as LinkIcon } from "lucide-react";
import type { ProjectForm } from "./form";

/** Role, repository, live, download and demo links, and the linked blog post. */
export default function LinksCard({ formData, setFormData, availableBlogs }: {
  formData: ProjectForm;
  setFormData: Dispatch<SetStateAction<ProjectForm>>;
  availableBlogs: { _id: string; title: string }[];
}) {
  return (
    <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Globe size={16} className="text-indigo-600 dark:text-indigo-400" />
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Role & External Connections</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold tracking-wider text-zinc-500 dark:text-zinc-400 uppercase">My Role / Position</label>
          <input 
            value={formData.role} 
            onChange={(e) => setFormData({ ...formData, role: e.target.value })} 
            className="w-full px-4 py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 text-xs font-medium outline-none focus:ring-2 focus:ring-blue-500/20" 
            placeholder="Lead Systems Architect" 
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold tracking-wider text-zinc-500 dark:text-zinc-400 uppercase flex items-center gap-1">
            <Github size={12} /> GitHub Repository
          </label>
          <input 
            value={formData.githubLink} 
            onChange={(e) => setFormData({ ...formData, githubLink: e.target.value })} 
            className="w-full px-4 py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 text-xs font-medium outline-none focus:ring-2 focus:ring-blue-500/20" 
            placeholder="https://github.com/nilaynaha/repo" 
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold tracking-wider text-zinc-500 dark:text-zinc-400 uppercase flex items-center gap-1">
            <Globe size={12} /> Live Production URL
          </label>
          <input 
            value={formData.liveLink} 
            onChange={(e) => setFormData({ ...formData, liveLink: e.target.value })} 
            className="w-full px-4 py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 text-xs font-medium outline-none focus:ring-2 focus:ring-blue-500/20" 
            placeholder="https://app.nilaynaha.dev" 
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="appLink" className="text-[11px] font-semibold tracking-wider text-zinc-500 dark:text-zinc-400 uppercase block">App Download URL</label>
          <input
            id="appLink"
            value={formData.appLink}
            onChange={(e) => setFormData({ ...formData, appLink: e.target.value })}
            className="w-full px-4 py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 text-xs font-medium outline-none focus:ring-2 focus:ring-blue-500/20"
            placeholder="Play Store or installer link"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold tracking-wider text-zinc-500 dark:text-zinc-400 uppercase flex items-center gap-1">
            <LinkIcon size={12} /> Interactive Demo Embed
          </label>
          <input 
            value={formData.demoEmbed} 
            onChange={(e) => setFormData({ ...formData, demoEmbed: e.target.value })} 
            className="w-full px-4 py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 text-xs font-medium outline-none focus:ring-2 focus:ring-blue-500/20" 
            placeholder="StackBlitz, CodeSandbox, CodePen, Hugging Face Space, Replit, YouTube or your deployed app URL" 
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold tracking-wider text-zinc-500 dark:text-zinc-400 uppercase flex items-center gap-1">
            <LinkIcon size={12} /> Linked Blog Post
          </label>
          <select 
            value={formData.relatedBlog} 
            onChange={(e) => setFormData({ ...formData, relatedBlog: e.target.value })}
            className="w-full px-4 py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 text-xs font-medium outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="">-- No Article Linked --</option>
            {availableBlogs.map(blog => (
              <option key={blog._id} value={blog._id}>{blog.title}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
