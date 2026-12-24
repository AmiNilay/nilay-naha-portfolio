import { motion, type Variants } from "framer-motion";
import { Briefcase, Calendar, Linkedin, MapPin } from "lucide-react";
import CompanyLogo from "@/components/ui/CompanyLogo";
import { safeUrl } from "@/lib/utils";
import type { Experience } from "./types";

export default function ExperienceSection({
  sectionRef,
  sectionVariant,
  experience,
}: {
  sectionRef: React.RefObject<HTMLDivElement>;
  sectionVariant: Variants;
  experience: Experience[];
}) {
  return (
    <section ref={sectionRef} className="mb-28 scroll-mt-32">
      <div className="flex items-center gap-3 mb-10">
        <div className="p-2.5 rounded-2xl bg-cyan-500/10 text-cyan-500">
          <Briefcase className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
            Work Experience
          </h2>
          <p className="text-xs text-zinc-400 font-medium">
            Industry roles, internships, and engineering contributions.
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {experience.map((exp, idx) => (
          <motion.div
            key={idx}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={sectionVariant}
            className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-zinc-900/50 backdrop-blur-xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm hover:shadow-xl hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-300 group"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
              <div className="flex items-center gap-4 min-w-0">
                <CompanyLogo src={exp.companyLogo} company={exp.company} />
                <div className="min-w-0">
                  <h3 className="text-xl font-bold text-zinc-900 dark:text-white tracking-tight group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                    {exp.role}
                  </h3>
                  <p className="text-sm font-semibold text-zinc-500 dark:text-zinc-400 mt-1 flex items-center gap-1.5 flex-wrap">
                    <MapPin className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                    {safeUrl(exp.companyLinkedin) ? (
                      <a
                        href={safeUrl(exp.companyLinkedin)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 hover:text-[#0A66C2] transition-colors"
                      >
                        {exp.company}
                        <Linkedin className="w-3.5 h-3.5" aria-label="LinkedIn" />
                      </a>
                    ) : (
                      exp.company
                    )}
                  </p>
                </div>
              </div>

              {exp.duration && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/60 dark:border-zinc-700/60 text-xs font-bold text-zinc-700 dark:text-zinc-300 w-fit">
                  <Calendar className="w-3.5 h-3.5 text-cyan-500" />
                  {exp.duration}
                </div>
              )}
            </div>

            {exp.description && (
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed whitespace-pre-wrap font-normal">
                {exp.description}
              </p>
            )}
          </motion.div>
        ))}
      </div>
    </section>
  );
}
