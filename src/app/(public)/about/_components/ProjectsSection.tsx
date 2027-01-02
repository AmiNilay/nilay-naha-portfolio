import Link from "next/link";
import { plainText } from "@/lib/content";
import { Section, Row, ROW_TITLE, ROW_TEXT } from "./Section";
import type { AboutProject } from "./types";

/** "NetPulse v2.0 - Internet Speed Meter" → "NetPulse v2.0": the row's text says the rest. */
const shortTitle = (title: string) => title.replace(/\s*\([^)]*\)\s*$/, "").split(/\s[-–—]\s|:\s/)[0] || title;

/** First sentence of the description; "v2.0" and "Next.js" don't end one. */
const firstSentence = (text: string) => plainText(text).split(/(?<=[.!?])\s+(?=[A-Z])/)[0];

/** Published projects from the CMS, each linked to its case study. */
export default function ProjectsSection({ projects }: { projects: AboutProject[] }) {
  return (
    <Section id="about-projects" title="What I've built">
      {projects.map((p) => (
        <Row
          key={p.slug}
          label={
            <h3 className={ROW_TITLE}>
              <Link href={`/projects/${p.slug}`} className="hover:text-primary hover:underline underline-offset-4">
                {shortTitle(p.title)}
              </Link>
            </h3>
          }
        >
          <p className={`${ROW_TEXT} line-clamp-5`}>{firstSentence(p.description || "")}</p>
        </Row>
      ))}
    </Section>
  );
}
