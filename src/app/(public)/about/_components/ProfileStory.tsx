import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import HtmlContent from "@/components/ui/HtmlContent";
import { Check, Copy, Download, GraduationCap, Mail, MapPin, Terminal, User } from "lucide-react";
import MediaFrame from "@/components/ui/MediaFrame";
import type { AboutData } from "./types";

export default function ProfileStory({
  sectionRef,
  sectionVariant,
  data,
  rawImage,
  displayResume,
  copiedEmail,
  handleCopyEmail,
}: {
  sectionRef: React.RefObject<HTMLDivElement>;
  sectionVariant: Variants;
  data: AboutData;
  rawImage: string | undefined;
  displayResume: string | undefined;
  copiedEmail: boolean;
  handleCopyEmail: () => void;
}) {
  return (
    <section ref={sectionRef} className="mb-28 scroll-mt-32">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: 3D Squircle Portrait Card (4 cols) */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={sectionVariant}
          className="lg:col-span-5 flex flex-col gap-6"
        >
          <div className="relative rounded-[32px] overflow-hidden bg-gradient-to-b from-zinc-100 via-zinc-100 to-zinc-200 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-950 border border-zinc-200/80 dark:border-zinc-800 shadow-[0_20px_50px_rgba(0,0,0,0.12),0_1px_2px_rgba(0,0,0,0.06)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.6)] aspect-square p-2 group">
            <div className="w-full h-full rounded-[26px] overflow-hidden bg-zinc-200 dark:bg-zinc-800 relative">
              {rawImage ? (
                <MediaFrame
                  src={rawImage}
                  alt="Nilay Naha"
                  width={1000}
                  className="transition-transform duration-700 ease-out group-hover:scale-105"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-zinc-400 gap-2">
                  <User className="w-10 h-10" />
                  <span className="text-xs font-semibold">No Image Available</span>
                </div>
              )}

              {/* Frosted Activity Status Badge (Overlaid) */}
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
                <div className="px-3 py-1.5 rounded-full bg-white/85 dark:bg-zinc-950/85 backdrop-blur-xl border border-white/60 dark:border-zinc-800/80 shadow-md flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <span className="text-xs font-bold text-zinc-800 dark:text-zinc-100 tracking-tight">
                    {data.availability || "Open to Opportunities"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Status Meta Cards */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 block">
                  Location
                </span>
                <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                  {data.location || "Siliguri, India"}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
                <GraduationCap className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 block">
                  Academics
                </span>
                <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                  Class of 2026
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right: Detailed Biography & Direct Actions (7 cols) */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={sectionVariant}
          className="lg:col-span-7 flex flex-col justify-between"
        >
          <div className="rounded-[32px] p-8 md:p-10 bg-white dark:bg-zinc-900/50 backdrop-blur-xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-[0_16px_40px_rgba(0,0,0,0.04)] dark:shadow-[0_20px_48px_rgba(0,0,0,0.3)] mb-6">
            <div className="flex items-center gap-2 mb-6 text-xs font-bold tracking-widest uppercase text-cyan-600 dark:text-cyan-400">
              <Terminal className="w-4 h-4" /> Background & Vision
            </div>

            <HtmlContent
              className="rich-content prose prose-base sm:prose-lg dark:prose-invert max-w-none text-zinc-600 dark:text-zinc-300 leading-relaxed prose-headings:font-bold prose-headings:tracking-tight prose-a:text-cyan-600 dark:prose-a:text-cyan-400 prose-a:font-semibold hover:prose-a:underline prose-strong:text-zinc-900 dark:prose-strong:text-white"
              html={data.bioHtml || data.bio || "<p>Software developer dedicated to reliable software design.</p>"}
            />
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {displayResume && (
              <a
                href={displayResume}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-sm font-bold shadow-lg shadow-zinc-950/10 hover:opacity-95 active:scale-97 transition-all"
              >
                <Download className="w-4 h-4" /> Download Resume
              </a>
            )}

            <Link
              href="/contact"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 border border-zinc-200/80 dark:border-zinc-800 text-sm font-bold hover:bg-zinc-200/80 dark:hover:bg-zinc-800/80 active:scale-97 transition-all"
            >
              <Mail className="w-4 h-4 text-cyan-500" /> Send a Message
            </Link>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-2 px-4 py-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200/70 dark:border-zinc-800 text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-all active:scale-95"
            >
              {copiedEmail ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" /> Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copy Email
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
