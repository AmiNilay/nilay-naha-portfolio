import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { ArrowRight, Download, Sparkles } from "lucide-react";

export default function ContactCta({
  sectionVariant,
  displayResume,
}: {
  sectionVariant: Variants;
  displayResume: string | undefined;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={sectionVariant}
      className="relative rounded-[36px] overflow-hidden p-8 sm:p-12 md:p-16 text-center max-w-4xl mx-auto bg-gradient-to-b from-zinc-100 via-zinc-100 to-zinc-200/80 dark:from-zinc-900/80 dark:via-zinc-900/60 dark:to-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80 shadow-[0_20px_60px_rgba(0,0,0,0.06)] dark:shadow-[0_24px_70px_rgba(0,0,0,0.5)]"
    >
      {/* Subtle Ambient Radial Glow */}
      <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-cyan-500/10 via-sky-500/5 to-transparent pointer-events-none" />

      <div className="relative z-10">
        <div className="w-12 h-12 rounded-2xl bg-white dark:bg-zinc-800 shadow-md border border-zinc-200/60 dark:border-zinc-700 flex items-center justify-center mx-auto mb-6 text-cyan-500">
          <Sparkles className="w-6 h-6" />
        </div>

        <h2 className="text-3xl sm:text-4xl font-black text-zinc-900 dark:text-white mb-4 tracking-tight">
          Let&apos;s Build Something Exceptional.
        </h2>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto mb-8 leading-relaxed font-normal">
          Interested in collaborating on high-throughput backend systems, secure APIs, or distributed services? I&apos;m actively open to engineering roles.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-sm font-bold shadow-xl shadow-zinc-950/10 hover:opacity-95 active:scale-97 transition-all"
          >
            Get In Touch <ArrowRight className="w-4 h-4" />
          </Link>

          {displayResume && (
            <a
              href={displayResume}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200/80 dark:border-zinc-700 text-sm font-bold hover:bg-zinc-50 dark:hover:bg-zinc-700/80 active:scale-97 transition-all"
            >
              <Download className="w-4 h-4" /> View Resume
            </a>
          )}
        </div>
      </div>
    </motion.div>
  );
}
