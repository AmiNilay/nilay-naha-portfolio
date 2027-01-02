"use client";

import { useState, useEffect } from "react";
import { fetchWithSessionCache } from "@/lib/clientCache";
import Testimonials from "@/components/sections/Testimonials";
import LoadingScreen from "./_components/LoadingScreen";
import LoadFailedScreen from "./_components/LoadFailedScreen";
import NotConfiguredScreen from "./_components/NotConfiguredScreen";
import ProfileRail from "./_components/ProfileRail";
import Intro from "./_components/Intro";
import ProjectsSection from "./_components/ProjectsSection";
import OpenSourceSection from "./_components/OpenSourceSection";
import ExperienceSection from "./_components/ExperienceSection";
import SkillsSection from "./_components/SkillsSection";
import CertificationsSection from "./_components/CertificationsSection";
import EducationSection from "./_components/EducationSection";
import ContactCta from "./_components/ContactCta";
import type { AboutData, AboutProject, SectionLink } from "./_components/types";
import type { MergedPr } from "@/lib/server/openSource";

export default function AboutClient({ initialPrs }: { initialPrs?: MergedPr[] }) {
  const [data, setData] = useState<AboutData | null>(null);
  const [heroData, setHeroData] = useState<{
    profilePic?: string;
    resumeUrl?: string;
    gDriveProfilePic?: string;
    gDriveResume?: string;
    socialEmail?: string;
  } | null>(null);
  const [projects, setProjects] = useState<AboutProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    Promise.all([
      fetchWithSessionCache<any>("about_data", "/api/about"),
      fetchWithSessionCache<any>("hero_data", "/api/hero").catch(() => null),
      fetchWithSessionCache<{ projects?: AboutProject[] }>("projects_catalog", "/api/projects").catch(() => null),
    ])
      .then(([aboutRes, heroRes, projectsRes]) => {
        if (aboutRes && (aboutRes.bio || aboutRes.education?.length > 0)) {
          setData(aboutRes);
        }
        if (heroRes) setHeroData(heroRes);
        setProjects(projectsRes?.projects || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Fetch error:", err);
        setLoadFailed(true);
        setLoading(false);
      });
  }, []);

  if (loading) return <LoadingScreen />;
  if (loadFailed) return <LoadFailedScreen />;
  if (!data) return <NotConfiguredScreen />;

  // About has its own image; the Home avatar is only a fallback when it's empty.
  const rawImage = data.gDriveProfilePic || data.image || heroData?.profilePic || heroData?.gDriveProfilePic;
  const displayResume = heroData?.resumeUrl || heroData?.gDriveResume;
  const { experience = [], skills = [], certifications = [], education = [] } = data;

  const links: SectionLink[] = [
    ...(projects.length ? [{ id: "about-projects", label: "What I've built" }] : []),
    { id: "about-open-source", label: "Open source" },
    ...(experience.length ? [{ id: "about-experience", label: "Experience" }] : []),
    ...(skills.length ? [{ id: "about-skills", label: "Skills" }] : []),
    ...(certifications.length ? [{ id: "about-certifications", label: "Certifications" }] : []),
    ...(education.length ? [{ id: "about-education", label: "Education" }] : []),
  ];

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      {/* Rich-text alignment styles */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .ql-align-justify { text-align: justify !important; }
        .ql-align-center { text-align: center !important; }
        .ql-align-right { text-align: right !important; }
      `,
        }}
      />

      {/* Ambient glow, as on Home and Contact: teal in light mode, a faint amber in dark */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[320px] w-[320px] rounded-full bg-[#0F766E]/[0.07] blur-[90px] md:h-[600px] md:w-[600px] md:blur-[130px] dark:bg-transparent" />
        <div className="absolute -right-36 top-1/3 h-[480px] w-[480px] rounded-full bg-transparent blur-[120px] dark:bg-[#F59E0B]/[0.05]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1120px] px-5 pb-24 pt-24 md:grid md:grid-cols-[232px_minmax(0,1fr)] md:gap-10 md:pl-8 md:pr-14 md:pt-[120px] xl:pr-8 lg:grid-cols-[272px_minmax(0,1fr)] lg:gap-20">
        <ProfileRail data={data} rawImage={rawImage} displayResume={displayResume} links={links} />

        <div className="mt-9 min-w-0 md:mt-0">
          <Intro data={data} />
          {projects.length > 0 && <ProjectsSection projects={projects} />}
          <OpenSourceSection initialItems={initialPrs} />
          {experience.length > 0 && <ExperienceSection experience={experience} />}
          {skills.length > 0 && <SkillsSection skills={skills} />}
          {certifications.length > 0 && <CertificationsSection certifications={certifications} />}
          {education.length > 0 && <EducationSection education={education} />}

          {/* Recommendations (managed in /admin/testimonials); nothing until one is published */}
          <div className="mt-14 md:mt-[72px] empty:hidden [&>section]:mb-0">
            <Testimonials />
          </div>

          {/* Same address and fallback as the Contact screen. */}
          <ContactCta email={heroData?.socialEmail || "niloynaha2003@gmail.com"} />
        </div>
      </div>
    </div>
  );
}
