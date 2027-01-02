import { SKILL_CATEGORIES } from "@/lib/skillData";
import { Section, Row, ROW_TEXT, ROW_TITLE } from "./Section";

/** The skills selected in Admin → About, grouped by catalog category. */
export default function SkillsSection({ skills }: { skills: string[] }) {
  const selected = new Set(skills.map((s) => s.toLowerCase()));
  const groups = SKILL_CATEGORIES.map((c) => ({
    title: c.title,
    names: c.skills.map((s) => s.name).filter((name) => selected.has(name.toLowerCase())),
  })).filter((g) => g.names.length > 0);

  return (
    <Section id="about-skills" title="Skills">
      {groups.map((g) => (
        <Row key={g.title} label={<h3 className={ROW_TITLE}>{g.title}</h3>}>
          <p className={ROW_TEXT}>{g.names.join(", ")}</p>
        </Row>
      ))}
    </Section>
  );
}
