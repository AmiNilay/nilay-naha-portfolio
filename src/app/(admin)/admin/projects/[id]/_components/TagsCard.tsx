"use client";

import { useState } from "react";
import { X } from "lucide-react";
import TopicChips from "@/components/admin/TopicChips";

/** Technologies and tags: type and press Enter, or pick a topic. */
export default function TagsCard({ tags, setTags }: {
  tags: string[];
  setTags: (tags: string[]) => void;
}) {
  const [tagInput, setTagInput] = useState("");

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()]);
      }
      setTagInput("");
    }
  };

  // A typed tag is kept even without Enter.
  const commitTag = () => {
    const tag = tagInput.trim();
    if (tag && !tags.includes(tag)) setTags([...tags, tag]);
    setTagInput("");
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  return (
    <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm space-y-3">
      <label className="text-[11px] font-semibold tracking-wider text-zinc-500 dark:text-zinc-400 uppercase">
        Technologies & Tags (Type and press Enter)
      </label>
      <div className="p-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 flex flex-wrap gap-2 items-center focus-within:ring-2 focus-within:ring-blue-500/20">
        {tags.map((tag, i) => (
          <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
            {tag}
            <button type="button" onClick={() => removeTag(tag)} className="hover:text-rose-500 transition-colors">
              <X size={12} />
            </button>
          </span>
        ))}
        <input 
          value={tagInput} 
          onChange={(e) => setTagInput(e.target.value)} 
          onKeyDown={handleTagKeyDown} 
          onBlur={commitTag}
          placeholder="e.g. Next.js, PyTorch, GraphQL..." 
          className="flex-1 min-w-[140px] px-2 py-1 bg-transparent text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 outline-none" 
        />
      </div>
      <TopicChips tags={tags} onChange={setTags} />
    </div>
  );
}
