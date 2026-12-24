import type { CaseStudyHTML, ProjectEvaluation, ProjectMetric } from "@/components/projects/ProjectCaseStudy";

export interface Project {
  _id: string;
  title: string;
  slug: string;
  description: string;
  content?: string;
  image?: string;
  gDriveImage?: string;
  githubLink?: string;
  liveLink?: string;
  appLink?: string;
  role?: string;
  status?: string;
  featured?: boolean;
  frameStyle?: string;
  publishDate?: string;
  createdAt?: string;
  relatedBlog?: string;
  demoEmbed?: string;
  tags?: string[];
  metrics?: ProjectMetric[];
  evaluation?: ProjectEvaluation;
  techStack?: string[] | string;
}

export interface LinkedBlog {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  coverImage?: string;
  gDriveImage?: string;
  readTime?: number | string;
}

/** What the server page passes to the client component. */
export interface ProjectDetailsData {
  project: Project;
  prevProject: Project | null;
  nextProject: Project | null;
  processedHTML: string;
  caseStudyHTML?: CaseStudyHTML;
  linkedBlog: LinkedBlog | null;
}
