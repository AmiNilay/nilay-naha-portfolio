import { NextResponse } from "next/server";
import { connectToDB } from "@/lib/server/connectToDB";
import { revalidatePublicPages } from "@/lib/server/revalidate";
import { cachedPublic } from "@/lib/server/publicCache";
import { audit, isObjectId, writeErrorResponse } from "@/lib/server/audit";
import { readMinutes } from "@/lib/content";
import Post from "@/models/Post";
import { uploadToGithub, uploadFailedResponse } from "@/lib/server/githubUpload";
import { deleteUnusedAsset } from "@/lib/server/assets";
import { driveImageUrl } from "@/lib/driveMedia";
import { includeDrafts, PUBLISHED_POST } from "@/lib/server/visibility";
import { processContent } from "@/lib/server/markdownProcessor";
import { rateLimit, MINUTE } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// Drive share links → lh3 image URLs (deprecated uc?export=view no longer renders).
// A link with a #gif / #video hint is kept as pasted so the cover keeps its type.
const formatGDriveUrl = (url: string | null) => (!url ? "" : /#(gif|video)$/i.test(url) ? url : driveImageUrl(url));

// Admin editor sends tags as a comma list.
const parseTags = (raw: FormDataEntryValue | null) =>
  typeof raw === "string" ? raw.split(",").map((t) => t.trim()).filter(Boolean) : [];

// Editor's SEO fields; only the ones present in the form, so they can be cleared.
const seoFields = (formData: FormData) => {
  const out: Record<string, string> = {};
  for (const key of ["metaTitle", "metaDescription", "canonicalUrl"] as const) {
    const v = formData.get(key);
    if (typeof v === "string") out[key] = v.trim();
  }
  return out;
};

/** A canonical URL that would be dropped is reported instead. */
const badCanonical = (formData: FormData) => {
  const url = String(formData.get("canonicalUrl") || "").trim();
  return url && !/^https?:\/\//i.test(url)
    ? NextResponse.json({ error: "The canonical URL must start with http:// or https://" }, { status: 400 })
    : null;
};

// Public post list, served from the data cache. Omits the full article body —
// list views only need the card fields (fetch ?slug= / ?id= for content).
const getPublicPosts = cachedPublic("posts", async () => {
  await connectToDB();
  return Post.find(PUBLISHED_POST).select("-content").sort({ publishDate: -1, createdAt: -1 }).lean();
});

export async function GET(req: Request  ) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const slug = searchParams.get("slug");
    // Drafts only for admin screens (?all=1 + admin cookie).
    const drafts = await includeDrafts(req);
    if (!id && !slug && !drafts) return NextResponse.json({ posts: await getPublicPosts() });

    await connectToDB();
    const scope = drafts ? {} : PUBLISHED_POST;

    if (id) {
      const post = /^[0-9a-fA-F]{24}$/.test(id) ? await Post.findOne({ _id: id, ...scope }) : null;
      return post ? NextResponse.json({ post }) : NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    if (slug) {
      const post = await Post.findOne({ slug, ...scope });
      if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });
      // ?render=1 → also return the body as sanitized HTML (same pipeline as the
      // server-rendered page) for the client fallback; never inject raw content.
      if (searchParams.get("render") === "1") {
        const limited = rateLimit(req, "blog-render", 60, MINUTE);
        if (limited) return limited;
        return NextResponse.json({ post, html: await processContent(post.content || "") });
      }
      return NextResponse.json({ post });
    }

    const posts = await Post.find(scope).sort({ publishDate: -1, createdAt: -1 });
    return NextResponse.json({ posts: posts || [] });
  } catch (error: any) {
    console.error("GET Blog Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  let uploaded = ""; // removed again if the save fails
  try {
    await connectToDB();
    const formData = await req.formData();

    const title = formData.get("title") as string;
    const slug = formData.get("slug") as string;
    const excerpt = formData.get("excerpt") as string;
    const content = formData.get("content") as string;
    const publishDate = formData.get("publishDate") as string;
    const gDriveImage = formData.get("gDriveImage") as string;
    const relatedProject = formData.get("relatedProject") as string; // ✅ Extract
    const imageFile = formData.get("image") as File;

    // Validate before uploading so a rejected request leaves no orphaned asset.
    if (!title || !slug || !content) {
      return NextResponse.json({ error: "Title, Slug, and Content are required" }, { status: 400 });
    }

    const rejected = badCanonical(formData);
    if (rejected) return rejected;
    if (await Post.exists({ slug })) return NextResponse.json({ error: "Slug already exists." }, { status: 400 });

    let coverImage = "";
    if (imageFile && typeof imageFile !== "string" && imageFile.size > 0) {
      const uploadedUrl = await uploadToGithub(imageFile);
      if (!uploadedUrl) return uploadFailedResponse();
      coverImage = uploaded = uploadedUrl;
    }

    const newPost = await Post.create({
      title, slug, excerpt, content, coverImage,
      gDriveImage: formatGDriveUrl(gDriveImage),
      relatedProject: relatedProject || "", // ✅ Save
      // Editor's "Publishing State": drafts unless explicitly published.
      published: formData.get("published") === "true",
      featured: formData.get("featured") === "true",
      tags: parseTags(formData.get("tags")),
      publishDate: publishDate ? new Date(publishDate) : new Date(),
      readTime: readMinutes(content),
      ...seoFields(formData),
    });

    revalidatePublicPages();
    await audit(req, { actor: "admin", action: "post.create" });
    return NextResponse.json({ post: newPost }, { status: 201 });
  } catch (error: any) {
    await deleteUnusedAsset(uploaded);
    return writeErrorResponse(error, "Failed to save post", "POST Blog");
  }
}

export async function PUT(req: Request) {
  let uploaded = "";
  try {
    await connectToDB();
    const formData = await req.formData();
    const id = formData.get("id") as string;

    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

    // Required fields may be changed but not blanked: say so instead of keeping the old text.
    const blank = ["title", "slug", "content"].find((k) => formData.has(k) && !String(formData.get(k)).trim());
    if (blank) return NextResponse.json({ error: `The ${blank} cannot be empty.` }, { status: 400 });

    const post = await Post.findById(id);
    if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const rejected = badCanonical(formData);
    if (rejected) return rejected;
    const newSlug = formData.get("slug");
    if (newSlug && newSlug !== post.slug && (await Post.exists({ slug: String(newSlug), _id: { $ne: post._id } }))) {
      return NextResponse.json({ error: "Slug already exists." }, { status: 400 });
    }

    post.title = formData.get("title") || post.title;
    post.slug = formData.get("slug") || post.slug;
    if (formData.has("excerpt")) post.excerpt = (formData.get("excerpt") as string) || ""; // clearable
    const content = formData.get("content");
    if (typeof content === "string" && content.trim()) {
      post.content = content;
      post.readTime = readMinutes(content);
    }

    if (formData.has("relatedProject")) post.relatedProject = formData.get("relatedProject") as string; // ✅ Update
    if (formData.has("published")) post.published = formData.get("published") === "true";
    if (formData.has("featured")) post.featured = formData.get("featured") === "true";
    if (formData.has("tags")) post.tags = parseTags(formData.get("tags"));
    post.set(seoFields(formData));

    const gDriveImage = formData.get("gDriveImage") as string;
    if (gDriveImage !== null) post.gDriveImage = formatGDriveUrl(gDriveImage);

    const publishDate = formData.get("publishDate") as string;
    if (publishDate) post.publishDate = new Date(publishDate);

    const imageFile = formData.get("image") as File;
    const oldCover = post.coverImage;
    if (formData.get("removeCover") === "true") post.coverImage = "";
    if (imageFile && typeof imageFile !== "string" && imageFile.size > 0) {
      const newImageUrl = await uploadToGithub(imageFile);
      if (!newImageUrl) return uploadFailedResponse();
      post.coverImage = uploaded = newImageUrl;
    }

    await post.save();
    // Delete the replaced cover only after the new one is saved.
    if (oldCover && oldCover !== post.coverImage) await deleteUnusedAsset(oldCover);
    revalidatePublicPages();
    await audit(req, { actor: "admin", action: "post.update" });
    return NextResponse.json({ post }, { status: 200 });
  } catch (error: any) {
    await deleteUnusedAsset(uploaded);
    return writeErrorResponse(error, "Failed to update post", "PUT Blog");
  }
}

export async function DELETE(req: Request) {
  try {
    await connectToDB();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
    const deleted = isObjectId(id) ? await Post.findByIdAndDelete(id) : null;
    if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 });
    // Remove the cover from the assets repo too (no-op for non-GitHub URLs).
    if (deleted?.coverImage) await deleteUnusedAsset(deleted.coverImage);

    revalidatePublicPages();
    await audit(req, { actor: "admin", action: "post.delete" });
    return NextResponse.json({ message: "Deleted successfully" }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
