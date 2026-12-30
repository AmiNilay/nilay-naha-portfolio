import "server-only";
import Post from "@/models/Post";
import Project from "@/models/Project";
import Hero from "@/models/Hero";
import About from "@/models/About";
import { deleteFromGithub } from "@/lib/server/githubUpload";

const REFERENCES: [model: any, fields: string[]][] = [
  [Post, ["coverImage", "content"]],
  [Project, ["image", "gDriveImage", "description", "problem", "approach", "results", "evaluation.results"]],
  [Hero, ["profilePic", "resumeUrl"]],
  [About, ["image", "bio", "aiWorkflow", "education.image", "experience.companyLogo", "experience.description"]],
];

/**
 * Deletes a replaced or removed asset from GitHub, unless some content still points at it
 * (the same URL can be pasted into another post or project). Call it after the save.
 */
export async function deleteUnusedAsset(url?: string | null) {
  if (!url || !url.includes("raw.githubusercontent.com")) return;
  const pattern = new RegExp(url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  try {
    for (const [model, fields] of REFERENCES) {
      if (await model.exists({ $or: fields.map((field) => ({ [field]: pattern })) })) return;
    }
  } catch (error) {
    // Keeping a spare file is safer than deleting one that may be in use.
    console.error("Asset reference check failed:", error);
    return;
  }
  await deleteFromGithub(url);
}
