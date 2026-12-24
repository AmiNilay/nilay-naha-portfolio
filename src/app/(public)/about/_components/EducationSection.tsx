import type { Variants } from "framer-motion";
import { BookOpen } from "lucide-react";
import EducationCard from "./EducationCard";
import type { EducationEntry } from "./types";

export default function EducationSection({
  sectionRef,
  sectionVariant,
  education,
}: {
  sectionRef: React.RefObject<HTMLDivElement>;
  sectionVariant: Variants;
  education: EducationEntry[];
}) {
  return (
    <section ref={sectionRef} className="mb-28 scroll-mt-32">
      <div className="flex items-center gap-3 mb-10">
        <div className="p-2.5 rounded-2xl bg-purple-500/10 text-purple-500">
          <BookOpen className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
            Education Journey
          </h2>
          <p className="text-xs text-zinc-400 font-medium">
            Academic qualifications, coursework, and performance milestones.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {education.map((edu, idx) => (
          <EducationCard key={idx} edu={edu} sectionVariant={sectionVariant} />
        ))}
      </div>
    </section>
  );
}
