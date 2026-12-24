import { motion, type Variants } from "framer-motion";
import { Award, Calendar, GraduationCap, Linkedin, MapPin } from "lucide-react";
import { resolveLogoUrl } from "@/components/ui/CompanyLogo";
import { safeUrl } from "@/lib/utils";
import type { EducationEntry } from "./types";

export default function EducationCard({
  edu,
  sectionVariant,
}: {
  edu: EducationEntry;
  sectionVariant: Variants;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={sectionVariant}
      className="rounded-3xl overflow-hidden bg-white dark:bg-zinc-900/50 backdrop-blur-xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm hover:shadow-xl hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-300 flex flex-col"
    >
      {edu.image && (
        <div className="relative w-full aspect-video bg-zinc-100 dark:bg-zinc-800">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={resolveLogoUrl(edu.image)}
            alt={`${edu.institution || "College"} campus`}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>
      )}
      <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <h3 className="text-lg font-bold text-zinc-900 dark:text-white tracking-tight">
            {edu.degree}
          </h3>
          {edu.year && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-[11px] font-bold text-zinc-600 dark:text-zinc-300 whitespace-nowrap">
              <Calendar className="w-3 h-3 text-cyan-500" />
              {edu.year}
            </span>
          )}
        </div>

        {edu.institution && (
          <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200 flex items-center gap-1.5 mb-1.5">
            <GraduationCap className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
            {edu.institution}
          </p>
        )}
        {(edu.location || edu.institutionLinkedin) && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mb-5 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            {edu.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                {edu.location}
              </span>
            )}
            {safeUrl(edu.institutionLinkedin) && (
              <a
                href={safeUrl(edu.institutionLinkedin)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#0A66C2] dark:text-[#5AA9F0] hover:underline"
              >
                <Linkedin className="w-3.5 h-3.5" />
                LinkedIn
              </a>
            )}
          </div>
        )}
        {!edu.location && !edu.institutionLinkedin && edu.institution && <div className="mb-4" />}

        {/* Scores & CGPA */}
        {(edu.cgpa || edu.percentage) && (
          <div className="flex flex-wrap gap-2.5 mb-6">
            {edu.cgpa && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                <Award className="w-3.5 h-3.5" />
                <span>CGPA: {edu.cgpa}</span>
              </div>
            )}
            {edu.percentage && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 text-xs font-bold">
                <Award className="w-3.5 h-3.5" />
                <span>Score: {edu.percentage}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Coursework Chips */}
      {edu.relevantCoursework &&
        edu.relevantCoursework.filter((c) => c.trim()).length > 0 && (
          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/80">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-2.5">
              Relevant Coursework
            </span>
            <div className="flex flex-wrap gap-1.5">
              {edu.relevantCoursework
                .filter((c) => c.trim())
                .map((course, cIdx) => (
                  <span
                    key={cIdx}
                    className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                  >
                    {course.trim()}
                  </span>
                ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
