import { Code2, Compass, Layers, Zap } from "lucide-react";
import type { AboutData } from "./types";

export default function AtAGlance({
  data,
}: {
  data: AboutData;
}) {
  return (
    <section className="mb-28">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-6 rounded-3xl bg-zinc-50/70 dark:bg-zinc-900/30 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm flex flex-col justify-between">
          <div className="p-3 w-fit rounded-2xl bg-cyan-500/10 text-cyan-500 mb-4">
            <Code2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-zinc-900 dark:text-white mb-1">
              Core Specialization
            </h3>
            <p className="text-xs text-zinc-500 leading-relaxed font-medium">
              FastAPI, Python Asyncio, Node.js, and modern Next.js 14 architecture.
            </p>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-zinc-50/70 dark:bg-zinc-900/30 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm flex flex-col justify-between">
          <div className="p-3 w-fit rounded-2xl bg-emerald-500/10 text-emerald-500 mb-4">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-zinc-900 dark:text-white mb-1">
              Systems & Data
            </h3>
            <p className="text-xs text-zinc-500 leading-relaxed font-medium">
              MongoDB, SQL optimization, Docker containerization, REST API designs.
            </p>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-zinc-50/70 dark:bg-zinc-900/30 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm flex flex-col justify-between">
          <div className="p-3 w-fit rounded-2xl bg-sky-500/10 text-sky-500 mb-4">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-zinc-900 dark:text-white mb-1">
              Engineering Philosophy
            </h3>
            <p className="text-xs text-zinc-500 leading-relaxed font-medium">
              Resilient security, zero dead-weight abstractions, and fluid ergonomics.
            </p>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-zinc-50/70 dark:bg-zinc-900/30 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm flex flex-col justify-between">
          <div className="p-3 w-fit rounded-2xl bg-purple-500/10 text-purple-500 mb-4">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-zinc-900 dark:text-white mb-1">
              Availability
            </h3>
            <p className="text-xs text-zinc-500 leading-relaxed font-medium">
              {data.availability || "Open to Full-Stack & Backend Engineering Roles."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
