import { resolveLogoUrl } from "@/components/ui/CompanyLogo";
import { safeUrl } from "@/lib/utils";
import { Section, Row, ROW_META, ROW_TEXT, ROW_TITLE, TEXT_LINK } from "./Section";
import type { EducationEntry } from "./types";

export default function EducationSection({ education }: { education: EducationEntry[] }) {
  return (
    <Section id="about-education" title="Education">
      {education.map((edu, idx) => {
        const coursework = (edu.relevantCoursework || []).map((c) => c.trim()).filter(Boolean);
        const scores = [edu.cgpa && `CGPA ${edu.cgpa}`, edu.percentage && `Score ${edu.percentage}`].filter(Boolean);
        return (
          <Row key={idx} label={<p className={ROW_META}>{edu.year}</p>}>
            <h3 className={ROW_TITLE}>{edu.degree}</h3>
            <p className={ROW_META}>
              {safeUrl(edu.institutionLinkedin) ? (
                <a href={safeUrl(edu.institutionLinkedin)} target="_blank" rel="noopener noreferrer" className={TEXT_LINK}>
                  {edu.institution}
                </a>
              ) : (
                edu.institution
              )}
              {edu.location && `, ${edu.location}`}
            </p>
            {scores.length > 0 && <p className={ROW_META}>{scores.join(", ")}</p>}
            {coursework.length > 0 && <p className={`${ROW_TEXT} mt-1.5`}>Coursework: {coursework.join(", ")}</p>}
            {edu.image && (
              // eslint-disable-next-line @next/next/no-img-element -- admin-entered URLs can be any host
              <img
                src={resolveLogoUrl(edu.image)}
                alt={`${edu.institution || "College"} campus`}
                loading="lazy"
                className="mt-3 aspect-video w-full max-w-sm rounded-2xl bg-muted object-cover"
              />
            )}
          </Row>
        );
      })}
    </Section>
  );
}
