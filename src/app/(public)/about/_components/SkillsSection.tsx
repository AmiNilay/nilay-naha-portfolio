import { Cpu } from "lucide-react";
import SkillKeyboard from "@/components/features/SkillKeyboard";
import type { AboutData } from "./types";

export default function SkillsSection({
  sectionRef,
  data,
}: {
  sectionRef: React.RefObject<HTMLDivElement>;
  data: AboutData;
}) {
  return (
    <section ref={sectionRef} className="mb-28 scroll-mt-32">
      <div className="flex items-center gap-3 mb-10">
        <div className="p-2.5 rounded-2xl bg-sky-500/10 text-sky-500">
          <Cpu className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
            Technical Arsenal
          </h2>
          <p className="text-xs text-zinc-400 font-medium">
            Core technologies, database engines, cloud services, and developer workflows.
          </p>
        </div>
      </div>

      <div className="rounded-[36px] bg-gradient-to-b from-zinc-50 via-zinc-50 to-zinc-100/60 dark:from-zinc-900/40 dark:via-zinc-900/30 dark:to-zinc-950/80 border border-zinc-200/80 dark:border-zinc-800/80 p-8 md:p-12 shadow-[0_20px_50px_rgba(0,0,0,0.04)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.4)]">
        <SkillKeyboard activeSkills={data.skills} />
      </div>
    </section>
  );
}
