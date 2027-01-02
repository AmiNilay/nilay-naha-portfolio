"use client";

import { useState, useEffect, useRef } from "react";
import { fetchWithSessionCache } from "@/lib/clientCache";
import Testimonials from "@/components/sections/Testimonials";
import GitHubActivity from "@/components/sections/GitHubActivity";
import { useReducedMotion, type Variants } from "framer-motion";
import { Cpu, GraduationCap, BadgeCheck, Briefcase, Sparkles, GitMerge } from "lucide-react";
import LoadingScreen from "./_components/LoadingScreen";
import LoadFailedScreen from "./_components/LoadFailedScreen";
import NotConfiguredScreen from "./_components/NotConfiguredScreen";
import HeroHeader from "./_components/HeroHeader";
import SectionNav from "./_components/SectionNav";
import ProfileStory from "./_components/ProfileStory";
import AtAGlance from "./_components/AtAGlance";
import ExperienceSection from "./_components/ExperienceSection";
import EducationSection from "./_components/EducationSection";
import SkillsSection from "./_components/SkillsSection";
import CertificationsSection from "./_components/CertificationsSection";
import OpenSourceSection from "./_components/OpenSourceSection";
import ContactCta from "./_components/ContactCta";
import type { AboutData } from "./_components/types";

export default function AboutClient() {
  const [data, setData] = useState<AboutData | null>(null);
  const [heroData, setHeroData] = useState<{
    profilePic?: string;
    resumeUrl?: string;
    gDriveProfilePic?: string;
    gDriveResume?: string;
    socialEmail?: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("story");
  const [copiedEmail, setCopiedEmail] = useState(false);

  const shouldReduceMotion = useReducedMotion();

  // References for sticky sub-nav jump scrolling
  const sectionRefs = {
    story: useRef<HTMLDivElement>(null),
    experience: useRef<HTMLDivElement>(null),
    education: useRef<HTMLDivElement>(null),
    skills: useRef<HTMLDivElement>(null),
    certifications: useRef<HTMLDivElement>(null),
    openSource: useRef<HTMLDivElement>(null),
  };

  useEffect(() => {
    Promise.all([
      fetchWithSessionCache<any>("about_data", "/api/about"),
      fetchWithSessionCache<any>("hero_data", "/api/hero").catch(() => null),
    ])
      .then(([aboutRes, heroRes]) => {
        if (aboutRes && (aboutRes.bio || aboutRes.education?.length > 0)) {
          setData(aboutRes);
        }
        if (heroRes) setHeroData(heroRes);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Fetch error:", err);
        setLoadFailed(true);
        setLoading(false);
      });
  }, []);

  // Apple-style smooth scroll to section on tab click
  const scrollToSection = (id: keyof typeof sectionRefs) => {
    setActiveTab(id);
    // scrollIntoView scrolls whichever ancestor actually scrolls (the Home slide
    // container or the window); sections carry scroll-mt-32 for the sticky bar.
    sectionRefs[id]?.current?.scrollIntoView({
      behavior: shouldReduceMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  // Scroll-spy: highlight the tab for the section currently in view.
  useEffect(() => {
    if (loading) return;
    const entries = Object.entries(sectionRefs) as [keyof typeof sectionRefs, React.RefObject<HTMLDivElement>][];
    const observer = new IntersectionObserver(
      (observed) => {
        const visible = observed
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (!visible) return;
        const match = entries.find(([, ref]) => ref.current === visible.target);
        if (match) setActiveTab(match[0]);
      },
      { rootMargin: "-140px 0px -55% 0px" }
    );
    entries.forEach(([, ref]) => ref.current && observer.observe(ref.current));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, data]);

  const handleCopyEmail = () => {
    // Same address and fallback as the Contact screen.
    navigator.clipboard.writeText(heroData?.socialEmail || "niloynaha2003@gmail.com");
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  if (loading) return <LoadingScreen />;
  if (loadFailed) return <LoadFailedScreen />;
  if (!data) return <NotConfiguredScreen />;

  // About has its own image; the Home avatar is only a fallback when it's empty.
  const rawImage = data.gDriveProfilePic || data.image || heroData?.profilePic || heroData?.gDriveProfilePic;
  const displayResume = heroData?.resumeUrl || heroData?.gDriveResume;

  // Active navigation tabs
  const navTabs = [
    { id: "story" as const, label: "Overview", icon: Sparkles },
    ...(data.experience && data.experience.length > 0
      ? [{ id: "experience" as const, label: "Experience", icon: Briefcase }]
      : []),
    ...(data.education && data.education.length > 0
      ? [{ id: "education" as const, label: "Education", icon: GraduationCap }]
      : []),
    { id: "skills" as const, label: "Technical Arsenal", icon: Cpu },
    ...(data.certifications && data.certifications.length > 0
      ? [{ id: "certifications" as const, label: "Credentials", icon: BadgeCheck }]
      : []),
    { id: "openSource" as const, label: "Open Source", icon: GitMerge },
  ];

  // Motion variants with strong cubic-bezier ease-out (animate skill recipe)
  const sectionVariant: Variants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 28 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: [0.23, 1, 0.32, 1],
      },
    },
  };

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 selection:bg-cyan-500/20 selection:text-cyan-800 dark:selection:text-cyan-200">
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

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 max-w-6xl">
        {/* =============================================================== */}
        {/* 1. EXECUTIVE EDITORIAL HERO (Apple Keynote Display Hierarchy)  */}
        {/* =============================================================== */}
        <HeroHeader sectionVariant={sectionVariant} />

        {/* =============================================================== */}
        {/* 2. STICKY APPLE SEGMENTED CONTROL SUB-NAV                      */}
        {/* =============================================================== */}
        <SectionNav navTabs={navTabs} activeTab={activeTab} scrollToSection={scrollToSection} />

        {/* =============================================================== */}
        {/* 3. PROFILE & STORY SECTION (Bento Grid)                        */}
        {/* =============================================================== */}
        <ProfileStory
          sectionRef={sectionRefs.story}
          sectionVariant={sectionVariant}
          data={data}
          rawImage={rawImage}
          displayResume={displayResume}
          copiedEmail={copiedEmail}
          handleCopyEmail={handleCopyEmail}
        />

        {/* =============================================================== */}
        {/* 4. AT A GLANCE BENTO METRICS                                    */}
        {/* =============================================================== */}
        <AtAGlance data={data} />

        {/* =============================================================== */}
        {/* 5. EXPERIENCE TIMELINE (Apple Career Journey)                  */}
        {/* =============================================================== */}
        {data.experience && data.experience.length > 0 && (
          <ExperienceSection sectionRef={sectionRefs.experience} sectionVariant={sectionVariant} experience={data.experience} />
        )}

        {/* =============================================================== */}
        {/* 6. EDUCATION JOURNEY (Academic Excellence)                     */}
        {/* =============================================================== */}
        {data.education && data.education.length > 0 && (
          <EducationSection sectionRef={sectionRefs.education} sectionVariant={sectionVariant} education={data.education} />
        )}

        {/* =============================================================== */}
        {/* 7. TECHNICAL ARSENAL (Studio Hardware Keypad Showcase)         */}
        {/* =============================================================== */}
        <SkillsSection sectionRef={sectionRefs.skills} data={data} />

        {/* =============================================================== */}
        {/* 8. CERTIFICATIONS & CREDENTIALS                                */}
        {/* =============================================================== */}
        {data.certifications && data.certifications.length > 0 && (
          <CertificationsSection
            sectionRef={sectionRefs.certifications}
            sectionVariant={sectionVariant}
            certifications={data.certifications}
          />
        )}

        {/* Merged open-source pull requests */}
        <OpenSourceSection sectionRef={sectionRefs.openSource} sectionVariant={sectionVariant} />

        {/* Recommendations (managed in /admin/testimonials) */}
        <Testimonials />

        {/* Live public GitHub activity (/api/github) */}
        <GitHubActivity />

        {/* =============================================================== */}
        {/* 9. BOTTOM APPLE STUDIO CTA                                     */}
        {/* =============================================================== */}
        <ContactCta sectionVariant={sectionVariant} displayResume={displayResume} />
      </div>
    </div>
  );
}
