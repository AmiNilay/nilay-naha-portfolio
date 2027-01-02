import CompanyLogo from "@/components/ui/CompanyLogo";
import { safeUrl } from "@/lib/utils";
import { Section, Row, ROW_META, ROW_TEXT, ROW_TITLE, TEXT_LINK } from "./Section";
import type { Experience } from "./types";

export default function ExperienceSection({ experience }: { experience: Experience[] }) {
  return (
    <Section id="about-experience" title="Experience">
      {experience.map((exp, idx) => (
        <Row key={idx} label={<p className={ROW_META}>{exp.duration}</p>}>
          <div className="flex items-start gap-3">
            {exp.companyLogo && <CompanyLogo src={exp.companyLogo} company={exp.company} size="sm" />}
            <div className="min-w-0">
              <h3 className={ROW_TITLE}>{exp.role}</h3>
              <p className={ROW_META}>
                {safeUrl(exp.companyLinkedin) ? (
                  <a href={safeUrl(exp.companyLinkedin)} target="_blank" rel="noopener noreferrer" className={TEXT_LINK}>
                    {exp.company}
                  </a>
                ) : (
                  exp.company
                )}
              </p>
            </div>
          </div>
          {exp.description && <p className={`${ROW_TEXT} mt-1.5 whitespace-pre-wrap`}>{exp.description}</p>}
        </Row>
      ))}
    </Section>
  );
}
