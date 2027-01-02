import { safeUrl } from "@/lib/utils";
import { Section, Row, ROW_META, ROW_TITLE, TEXT_LINK } from "./Section";
import type { Certification } from "./types";

export default function CertificationsSection({ certifications }: { certifications: Certification[] }) {
  return (
    <Section id="about-certifications" title="Certifications">
      {certifications.map((cert, idx) => (
        <Row key={idx} label={<p className={ROW_META}>{cert.date}</p>}>
          <h3 className={ROW_TITLE}>{cert.name}</h3>
          <p className={ROW_META}>{cert.issuer}</p>
          {safeUrl(cert.url) && (
            <a href={safeUrl(cert.url)} target="_blank" rel="noopener noreferrer" className={`${TEXT_LINK} text-sm`}>
              Verify credential
            </a>
          )}
        </Row>
      ))}
    </Section>
  );
}
