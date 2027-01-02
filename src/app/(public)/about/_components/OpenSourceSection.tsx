"use client";

import { useEffect, useState } from "react";
import { motion, type Variants } from "framer-motion";
import { GitMerge, ExternalLink, Sparkles } from "lucide-react";
import { fetchWithSessionCache } from "@/lib/clientCache";

interface MergedPr {
  project: string;
  title: string;
  number: number;
  url: string;
  mergedAt: string;
}

/**
 * Merged pull requests only, loaded live from /api/open-source (GitHub search,
 * refreshed hourly), so new merged PRs appear without any edit. The list below
 * is shown only if GitHub cannot be reached; it comes from the owner's
 * contribution log (open-source-contributions.html).
 */
const FALLBACK: MergedPr[] = [
  { project: "ultimate-ai-engineering-guide", title: "Three Python examples", number: 75, url: "https://github.com/mchittineni/ultimate-ai-engineering-guide/pull/75", mergedAt: "2027-01-01T13:49:00Z" },
  { project: "guideprint", title: "Divide by zero on a 0pt wide line", number: 290, url: "https://github.com/martinfrancois/guideprint/pull/290", mergedAt: "2027-01-01T08:03:00Z" },
  { project: "guideprint", title: "--lang had no effect", number: 289, url: "https://github.com/martinfrancois/guideprint/pull/289", mergedAt: "2027-01-01T08:03:00Z" },
  { project: "guideprint", title: "TIFF conversion crash", number: 287, url: "https://github.com/martinfrancois/guideprint/pull/287", mergedAt: "2027-01-01T06:02:00Z" },
];

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export default function OpenSourceSection({
  sectionRef,
  sectionVariant,
}: {
  sectionRef: React.RefObject<HTMLDivElement>;
  sectionVariant: Variants;
}) {
  const [items, setItems] = useState<MergedPr[]>(FALLBACK);

  useEffect(() => {
    fetchWithSessionCache<{ items?: MergedPr[] }>("open_source_prs", "/api/open-source")
      .then((res) => {
        if (res?.items?.length) setItems(res.items);
      })
      .catch(() => {});
  }, []);

  return (
    <section ref={sectionRef} className="mb-28 scroll-mt-32">
      <div className="flex items-center gap-3 mb-10">
        <div className="p-2.5 rounded-2xl bg-violet-500/10 text-violet-500">
          <GitMerge className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
            Open Source Contributions
          </h2>
          <p className="text-xs text-zinc-400 font-medium">
            Merged pull requests. Each one was AI-assisted.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {items.map((item) => (
          <motion.div
            key={item.url}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={sectionVariant}
            className="rounded-3xl p-6 sm:p-7 bg-white dark:bg-zinc-900/50 backdrop-blur-xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm hover:shadow-xl hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-2">
                <h3 className="text-base font-bold text-zinc-900 dark:text-white tracking-tight">
                  {item.title}
                </h3>
                <GitMerge className="w-5 h-5 text-violet-500 shrink-0 mt-0.5" />
              </div>
              <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-4">
                {item.project}
              </p>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 mb-4">
                <Sparkles className="w-3 h-3" /> AI-assisted
              </span>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-zinc-100 dark:border-zinc-800/80">
              <span className="text-xs font-bold text-zinc-400">
                Merged {formatDate(item.mergedAt)}
              </span>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:underline active:scale-95 transition-transform"
              >
                PR #{item.number} <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
