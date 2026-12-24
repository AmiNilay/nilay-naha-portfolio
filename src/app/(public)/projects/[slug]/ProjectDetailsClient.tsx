"use client";

import { useState, useEffect } from "react";
import { projectImageUrl } from "@/lib/driveMedia";
import { useParams } from "next/navigation";
import Toast from "@/components/ui/Toast";
import ReadingProgress from "@/components/blog/ReadingProgress";
import TopBar from "./_components/TopBar";
import ProjectHeader from "./_components/ProjectHeader";
import ProjectArticle from "./_components/ProjectArticle";
import ProjectSidebar from "./_components/ProjectSidebar";
import { LoadError, LoadingSkeleton, NotFound } from "./_components/ProjectStates";
import { useProjectData } from "./_components/useProjectData";
import { useContentEnhancements } from "./_components/useContentEnhancements";
import type { ProjectDetailsData } from "./_components/types";

interface ProjectDetailsClientProps {
  initialData?: ProjectDetailsData | null;
}

export default function ProjectDetailsClient({ initialData = null }: ProjectDetailsClientProps) {
  const params = useParams();
  const slug = params?.slug as string;
  const { project, prevProject, nextProject, linkedBlog, processedHTML, loading, error, fetchProjectData } =
    useProjectData(slug, initialData);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [copied, setCopied] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [showNavDock, setShowNavDock] = useState(false);
  const contentReady = useContentEnhancements(processedHTML);

  // Scroll listener for sticky floating top action bar
  useEffect(() => {
    const handleScroll = () => {
      setShowNavDock(window.scrollY > 300);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Social and Clipboard Sharing
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setToast({ message: "Case study link copied to clipboard!", type: "success" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setToast({ message: "Failed to copy link.", type: "error" });
    }
  };

  const shareOnTwitter = () => {
    const text = encodeURIComponent(`Architecture & Case Study: ${project?.title}`);
    const url = encodeURIComponent(window.location.href);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, "_blank", "width=600,height=500");
  };

  const shareOnLinkedIn = () => {
    const url = encodeURIComponent(window.location.href);
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, "_blank", "width=600,height=500");
  };

  // Keyboard shortcut listener (Esc exits Focus Mode)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && focusMode) {
        setFocusMode(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [focusMode]);

  if (error) {
    return <LoadError error={error} onRetry={fetchProjectData} />;
  }

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (!project) {
    return <NotFound />;
  }

  const techStack = project.tags || (typeof project.techStack === "string" ? project.techStack.split(",") : project.techStack) || [];
  const displayImage = projectImageUrl(project.image, project.gDriveImage);

  return (
    <div className={`min-h-screen pb-32 transition-colors duration-300 ${focusMode ? "bg-zinc-50 dark:bg-zinc-950" : "bg-transparent"}`}>
      {/* Top Scroll Depth Progress Line */}
      <ReadingProgress />

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* FLOATING TOP READING DOCK (Reveals on Scroll) */}
      <TopBar
        project={project}
        showNavDock={showNavDock}
        focusMode={focusMode}
        setFocusMode={setFocusMode}
        copied={copied}
        handleCopyLink={handleCopyLink}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-20">

        <ProjectHeader
          project={project}
          displayImage={displayImage}
          copied={copied}
          handleCopyLink={handleCopyLink}
          shareOnTwitter={shareOnTwitter}
          shareOnLinkedIn={shareOnLinkedIn}
        />

        {/* MAIN 2-COLUMN ARCHITECTURAL BREAKDOWN */}
        <div className={`mt-14 grid gap-12 transition-all ${focusMode ? "max-w-3xl mx-auto grid-cols-1" : "grid-cols-1 lg:grid-cols-[minmax(0,760px)_320px] lg:justify-center"}`}>

          <ProjectArticle
            project={project}
            processedHTML={processedHTML}
            caseStudyHTML={initialData?.project?.slug === project.slug ? initialData?.caseStudyHTML : undefined}
            prevProject={prevProject}
            nextProject={nextProject}
          />

          {/* SIDEBAR (Hidden in Focus Mode) */}
          {!focusMode && (
            <ProjectSidebar project={project} linkedBlog={linkedBlog} techStack={techStack} contentReady={contentReady} />
          )}

        </div>
      </div>
    </div>
  );
}
