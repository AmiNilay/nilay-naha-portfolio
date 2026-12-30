import "server-only";
import Post from "@/models/Post";
import Project from "@/models/Project";
import Hero from "@/models/Hero";
import About from "@/models/About";
import Testimonial from "@/models/Testimonial";
import Chatbot from "@/models/Chatbot";
import { deleteFromGithub } from "@/lib/server/githubUpload";

// Every model whose content can hold a link; each document is searched whole, so new fields are
// covered too. Visitor data and logs stay out (the audit log records every upload URL).
const CONTENT_MODELS: any[] = [Post, Project, Hero, About, Testimonial, Chatbot];

/**
 * Deletes a replaced or removed asset from GitHub, unless some content still points at it
 * (the same URL can be pasted into another post or project). Call it after the save.
 */
export async function deleteUnusedAsset(url?: string | null) {
  if (!url || !url.includes("raw.githubusercontent.com")) return;
  // Match on the file name, so other spellings of the link (?raw=true, /refs/heads/) count too.
  const name = url.split(/[?#]/)[0].split("/").pop();
  if (!name) return;
  try {
    for (const model of CONTENT_MODELS) {
      const docs = await model.find().lean();
      if (JSON.stringify(docs).includes(name)) return;
    }
  } catch (error) {
    // Keeping a spare file is safer than deleting one that may be in use.
    console.error("Asset reference check failed:", error);
    return;
  }
  await deleteFromGithub(url);
}
