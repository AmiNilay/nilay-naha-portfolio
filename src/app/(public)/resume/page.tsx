import { redirect } from "next/navigation";
import { getHeroData } from "@/lib/server/publicData";

// Resolve on every request so a résumé replaced in the CMS applies immediately.
export const dynamic = "force-dynamic";

/**
 * /resume → the live résumé managed in Admin → Home: the uploaded PDF, else the
 * Google Drive link (the same source the chatbot's résumé trigger uses).
 * Falls back to the one-page résumé generated from portfolio content.
 * Previously this page embedded /resume.pdf, an empty placeholder file.
 */
export default async function ResumePage() {
  const hero = await getHeroData();
  const uploaded = typeof hero?.resumeUrl === "string" && /^https:\/\//.test(hero.resumeUrl) ? hero.resumeUrl : "";
  const drive = typeof hero?.gDriveResume === "string" ? hero.gDriveResume : "";
  const driveId = drive.includes("drive.google.com") ? drive.match(/[-\w]{25,}/)?.[0] : undefined;
  redirect(uploaded || (driveId ? `https://drive.google.com/file/d/${driveId}/view` : "") || "/resume/tailored");
}
