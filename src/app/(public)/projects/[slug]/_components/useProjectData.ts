"use client";

import { useState, useEffect, useCallback } from "react";
import type { LinkedBlog, Project, ProjectDetailsData } from "./types";

/** Uses the server-rendered project, or fetches it in the browser when the server lookup failed. */
export function useProjectData(slug: string, initialData: ProjectDetailsData | null) {
  const [project, setProject] = useState<Project | null>(initialData?.project || null);
  const [prevProject, setPrevProject] = useState<Project | null>(initialData?.prevProject || null);
  const [nextProject, setNextProject] = useState<Project | null>(initialData?.nextProject || null);
  const [linkedBlog, setLinkedBlog] = useState<LinkedBlog | null>(initialData?.linkedBlog || null);
  const [processedHTML, setProcessedHTML] = useState(initialData?.processedHTML || "");
  const [loading, setLoading] = useState(!initialData?.project);
  const [error, setError] = useState<string | null>(null);

  // Fetch project data if not already provided by server
  const fetchProjectData = useCallback(async () => {
    if (!slug || initialData?.project) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/projects`);
      if (!res.ok) throw new Error("Failed to load project database");

      const data = await res.json();
      const projects: Project[] = data.projects || [];
      const currentIndex = projects.findIndex((p) => p.slug === slug);

      if (currentIndex !== -1) {
        const currentProject = projects[currentIndex];
        setProject(currentProject);
        setPrevProject(currentIndex > 0 ? projects[currentIndex - 1] : null);
        setNextProject(currentIndex < projects.length - 1 ? projects[currentIndex + 1] : null);

        // Fallback path (server-side rendering normally already supplies
        // `initialData.processedHTML` — this only runs if that's missing).
        // Markdown processing stays server-only (large pipeline), so ask the
        // API for the sanitized HTML. Raw content is never injected: it is
        // unprocessed Markdown and bypasses the sanitizer.
        try {
          const htmlRes = await fetch(`/api/projects?slug=${encodeURIComponent(currentProject.slug)}&render=1`);
          const htmlData = htmlRes.ok ? await htmlRes.json() : null;
          setProcessedHTML(typeof htmlData?.html === "string" ? htmlData.html : "");
        } catch {
          setProcessedHTML("");
        }

        // Fetch linked blog publication if available
        if (currentProject.relatedBlog) {
          fetch(`/api/blog?id=${currentProject.relatedBlog}`)
            .then((r) => r.json())
            .then((bData) => {
              if (bData.post) setLinkedBlog(bData.post);
            })
            .catch((err) => console.error("Linked blog lookup failed:", err));
        }
      } else {
        setProject(null);
      }
    } catch (err: any) {
      console.error("Error loading project:", err);
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        setError("Network connection offline. Please check your internet connection.");
      } else {
        setError("Unable to load case study. The server might be momentarily unavailable.");
      }
    } finally {
      setLoading(false);
    }
  }, [slug, initialData?.project]);

  useEffect(() => {
    if (!initialData?.project) {
      fetchProjectData();
    } else {
      setLoading(false);
    }
  }, [fetchProjectData, initialData?.project]);

  return { project, prevProject, nextProject, linkedBlog, processedHTML, loading, error, fetchProjectData };
}
