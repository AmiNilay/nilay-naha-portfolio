import { motion, type Variants } from "framer-motion";
import { BadgeCheck, ExternalLink } from "lucide-react";
import { safeUrl } from "@/lib/utils";
import type { Certification } from "./types";

export default function CertificationsSection({
  sectionRef,
  sectionVariant,
  certifications,
}: {
  sectionRef: React.RefObject<HTMLDivElement>;
  sectionVariant: Variants;
  certifications: Certification[];
}) {
  return (
    <section ref={sectionRef} className="mb-28 scroll-mt-32">
      <div className="flex items-center gap-3 mb-10">
        <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-500">
          <BadgeCheck className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
            Verified Certifications
          </h2>
          <p className="text-xs text-zinc-400 font-medium">
            Official credentials, certifications, and verified achievements.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {certifications.map((cert, idx) => (
          <motion.div
            key={idx}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={sectionVariant}
            className="rounded-3xl p-6 sm:p-7 bg-white dark:bg-zinc-900/50 backdrop-blur-xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm hover:shadow-xl hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-2">
                <h3 className="text-base font-bold text-zinc-900 dark:text-white tracking-tight">
                  {cert.name}
                </h3>
                <BadgeCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
              </div>
              <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-4">
                {cert.issuer}
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-zinc-100 dark:border-zinc-800/80">
              <span className="text-xs font-bold text-zinc-400">
                {cert.date}
              </span>
              {safeUrl(cert.url) && (
                <a
                  href={safeUrl(cert.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:underline active:scale-95 transition-transform"
                >
                  Verify Credential <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
