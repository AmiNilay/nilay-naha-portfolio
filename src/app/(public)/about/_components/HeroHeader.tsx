import { motion, type Variants } from "framer-motion";

export default function HeroHeader({
  sectionVariant,
}: {
  sectionVariant: Variants;
}) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={sectionVariant}
      className="mb-14 text-center md:text-left"
    >
      {/* Eyebrow Pill */}
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800 text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-600 dark:text-zinc-400 mb-6 shadow-sm">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
        Executive Profile & Philosophy
      </div>

      <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-zinc-900 dark:text-white leading-[1.08] mb-6">
        Engineering Systems with{" "}
        <span className="bg-gradient-to-r from-cyan-500 via-sky-500 to-emerald-500 bg-clip-text text-transparent">
          Precision & Purpose.
        </span>
      </h1>

      <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 max-w-3xl leading-relaxed font-normal">
        Specialized in architecting high-concurrency backend services, asynchronous APIs, and full-stack software applications with clean ergonomics and resilient data layers.
      </p>
    </motion.div>
  );
}
