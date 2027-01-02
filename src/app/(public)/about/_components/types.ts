export interface EducationEntry {
  degree: string;
  institution: string;
  year: string;
  relevantCoursework: string[];
  cgpa: string;
  percentage: string;
  institutionLinkedin?: string;
  location?: string;
  image?: string;
}

export interface Experience {
  role: string;
  company: string;
  duration: string;
  description: string;
  companyLogo?: string;
  companyLinkedin?: string;
}

export interface Certification {
  name: string;
  issuer: string;
  date: string;
  url: string;
}

export interface AboutData {
  bio: string;
  bioHtml?: string;
  gDriveProfilePic?: string; // About page's own image/GIF/video (Drive link or URL)
  image?: string; // legacy

  location?: string;
  availability?: string;
  skills: string[];
  education: EducationEntry[];
  experience?: Experience[];
  certifications?: Certification[];
}

export type SectionId = "story" | "experience" | "education" | "skills" | "certifications" | "openSource";
