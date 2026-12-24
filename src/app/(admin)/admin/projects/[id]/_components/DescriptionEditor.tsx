"use client";

import type { Dispatch, SetStateAction } from "react";
import { useState } from "react";
import { Code, Eye, Table as TableIcon } from "lucide-react";
import RichPreview, { ContentSyntaxHint } from "@/components/admin/RichPreview";
import type { ProjectForm } from "./form";

/** The long description: write the source, insert a table, or see it rendered. */
export default function DescriptionEditor({ formData, setFormData, onTableInserted }: {
  formData: ProjectForm;
  setFormData: Dispatch<SetStateAction<ProjectForm>>;
  onTableInserted: () => void;
}) {
  const [editorTab, setEditorTab] = useState<"write" | "preview">("write");

  const insertTableTemplate = () => {
    const tableHtml = `
<table style="width: 100%; border-collapse: collapse; margin-bottom: 1.5rem; border: 1px solid rgba(150, 150, 150, 0.2); border-radius: 8px; overflow: hidden;">
  <thead>
    <tr style="background-color: rgba(120, 120, 120, 0.08);">
      <th style="border: 1px solid rgba(150, 150, 150, 0.2); padding: 12px; font-weight: 600; text-align: left;">Feature</th>
      <th style="border: 1px solid rgba(150, 150, 150, 0.2); padding: 12px; font-weight: 600; text-align: left;">Technology</th>
      <th style="border: 1px solid rgba(150, 150, 150, 0.2); padding: 12px; font-weight: 600; text-align: left;">Status</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="border: 1px solid rgba(150, 150, 150, 0.2); padding: 12px;">Core Engine</td>
      <td style="border: 1px solid rgba(150, 150, 150, 0.2); padding: 12px;">Next.js & TypeScript</td>
      <td style="border: 1px solid rgba(150, 150, 150, 0.2); padding: 12px;">Production</td>
    </tr>
  </tbody>
</table>
`;
    setFormData(prev => ({ ...prev, description: prev.description + "\n" + tableHtml + "\n" }));
    onTableInserted();
  };

  return (
    <div className="rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm overflow-hidden flex flex-col">
      {/* Segmented Control Bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-950/70">
        <div className="flex items-center gap-2 p-1 rounded-xl bg-zinc-200/80 dark:bg-zinc-800">
          <button 
            type="button" 
            onClick={() => setEditorTab("write")} 
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              editorTab === "write" 
                ? "bg-white dark:bg-zinc-900 text-zinc-950 dark:text-white shadow-sm" 
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
            }`}
          >
            <Code size={14} /> Write Source
          </button>
          <button 
            type="button" 
            onClick={() => setEditorTab("preview")} 
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              editorTab === "preview" 
                ? "bg-white dark:bg-zinc-900 text-zinc-950 dark:text-white shadow-sm" 
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
            }`}
          >
            <Eye size={14} /> Rendered View
          </button>
        </div>

        {editorTab === "write" && (
          <button 
            type="button" 
            onClick={insertTableTemplate} 
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border border-zinc-200 dark:border-zinc-700 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 transition-colors"
          >
            <TableIcon size={14} /> Insert Table Spec
          </button>
        )}
      </div>

      {/* Editor Body */}
      <div className="p-6">
        {editorTab === "write" ? (<>
          <textarea 
            value={formData.description} 
            onChange={(e) => setFormData({ ...formData, description: e.target.value })} 
            className="w-full h-[440px] p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-950 text-zinc-100 font-mono text-xs leading-relaxed outline-none focus:ring-2 focus:ring-blue-500/20 resize-y" 
            placeholder="<h2>Architectural Blueprint</h2>&#10;<p>Describe system design, trade-offs, benchmarks and interactive capabilities here...</p>" 
          />
          <ContentSyntaxHint />
        </>
        ) : (
          <RichPreview 
            className="w-full min-h-[440px] p-6 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50 dark:bg-zinc-950 prose prose-zinc dark:prose-invert max-w-none text-zinc-800 dark:text-zinc-200 overflow-y-auto"
            content={formData.description} empty="Nothing to preview yet. Switch back to Write Source to start typing."
          />
        )}
      </div>
    </div>
  );
}
