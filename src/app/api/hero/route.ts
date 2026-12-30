import { NextResponse } from "next/server";
import { connectToDB } from "@/lib/server/connectToDB";
import { revalidatePublicPages } from "@/lib/server/revalidate";
import { cachedPublic } from "@/lib/server/publicCache";
import Hero from "@/models/Hero";
import { audit } from "@/lib/server/audit";
import { uploadToGithub, uploadFailedResponse } from "@/lib/server/githubUpload";
import { deleteUnusedAsset } from "@/lib/server/assets";
import { sanitizeHeroHtml } from "@/lib/server/markdownProcessor";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// Helper to extract clean G-Drive URL
const formatGDriveUrl = (url: string | null) => {
  if (!url) return "";
  const match = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  return match ? `https://drive.google.com/file/d/${match[1]}/preview` : url;
};

// Served from the data cache; purged on every CMS write, so the admin still sees fresh data.
const getPublicHero = cachedPublic("hero", async () => {
  await connectToDB();
  // Badge/subtitle render as raw HTML: sanitize on read too (covers stored data).
  return sanitizeHeroHtml((await Hero.findOne().lean()) || {});
});

export async function GET( ) {
  const hero = await getPublicHero();
  return NextResponse.json(hero, {
    headers: { "Cache-Control": "no-store, no-cache" }
  });
}

export async function PUT(req: Request) {
  try {
    await connectToDB();
    const formData = await req.formData();

    let currentHero = await Hero.findOne();
    if (!currentHero) currentHero = new Hero({});

    const updateData: any = {};
    
    const textFields = [
      "badge", "title", "subtitle", 
      "siteTitle", "siteSubtitle",
      "badgeText", "showAvailability", 
      "line1Bold", "line1Accent", "line2Bold", "line2Accent",
      "socialGithub", "socialLinkedin", "socialTwitter", "socialInstagram", "socialEmail", "bookingUrl",
      "techStack", "techMarqueeSpeed",
      "stat1Value", "stat1Label", 
      "stat2Value", "stat2Label", 
      "stat3Value", "stat3Label",
      "portfolioLastUpdated"
    ];
    
    textFields.forEach((field) => {
      if (formData.has(field)) {
        if (field === "showAvailability") {
          updateData[field] = formData.get(field) === "true";
        } else if (field === "techMarqueeSpeed") {
          const secs = Number(formData.get(field));
          if (Number.isFinite(secs)) updateData[field] = Math.min(240, Math.max(5, secs));
        } else {
          updateData[field] = formData.get(field);
        }
      }
    });

    const gDriveProfilePic = formData.get("gDriveProfilePic") as string;
    if (gDriveProfilePic !== null) {
      // Stored as pasted (incl. #gif / #video hints); the client converts Drive
      // links via @/lib/driveMedia so GIFs stay animated and videos play.
      updateData.gDriveProfilePic = gDriveProfilePic.trim();
    }

    const gDriveResume = formData.get("gDriveResume" ) as string;
    if (gDriveResume !== null) updateData.gDriveResume = formatGDriveUrl(gDriveResume);

    // The uploaded file takes priority on the site, so a newly pasted Drive link replaces it.
    const pasted = (key: "gDriveProfilePic" | "gDriveResume") => updateData[key] && updateData[key] !== currentHero[key];
    if (pasted("gDriveProfilePic")) updateData.profilePic = "";
    if (pasted("gDriveResume")) updateData.resumeUrl = "";

    // Handle Image Removal
    if (formData.get("removeImage") === "true") {
      updateData.profilePic = "";
    }

    // ✅ NEW: Handle Resume Removal
    if (formData.get("removeResume") === "true") {
      updateData.resumeUrl = "";
    }

    const imageFile = formData.get("image") as File;
    if (imageFile && imageFile.size > 0) {
      const newUrl = await uploadToGithub(imageFile);
      if (!newUrl) return uploadFailedResponse();
      updateData.profilePic = newUrl;
    }

    const resumeFile = formData.get("resume") as File;
    if (resumeFile && resumeFile.size > 0) {
      const newUrl = await uploadToGithub(resumeFile);
      if (!newUrl) return uploadFailedResponse();
      updateData.resumeUrl = newUrl;
    }

    const updatedHero = await Hero.findOneAndUpdate(
      {}, 
      { $set: sanitizeHeroHtml(updateData) },
      { new: true, upsert: true }
    );

    // Delete replaced/removed assets only after the new state is saved.
    for (const key of ["profilePic", "resumeUrl"] as const) {
      const old = currentHero[key];
      if (old && updateData[key] !== undefined && updateData[key] !== old) await deleteUnusedAsset(old);
    }

    revalidatePublicPages();
    await audit(req, { actor: "admin", action: "hero.update", target: Object.keys(updateData).join(",") });
    return NextResponse.json(updatedHero);
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ error: "Update Failed" }, { status: 500 });
  }
}
