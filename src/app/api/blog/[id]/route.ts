import { NextResponse } from "next/server";
import { connectToDB } from "@/lib/server/connectToDB";
import { revalidatePublicPages } from "@/lib/server/revalidate";
import { audit, isObjectId } from "@/lib/server/audit";
import { readMinutes } from "@/lib/content";
import Post from "@/models/Post";
import { uploadToGithub, uploadFailedResponse } from "@/lib/server/githubUpload";
import { deleteUnusedAsset } from "@/lib/server/assets";
import { includeDrafts, isPublicPost } from "@/lib/server/visibility";

// 1. GET Single Blog Post
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // Malformed ids would throw a CastError (500); treat them as not found.
    if (!isObjectId(params.id)) {
      return NextResponse.json({ error: "Blog post not found" }, { status: 404 });
    }
    await connectToDB();
    const post = await Post.findById(params.id);

    if (!post || (!isPublicPost(post) && !(await includeDrafts(request)))) {
      return NextResponse.json({ error: "Blog post not found" }, { status: 404 });
    }

    return NextResponse.json({ post });
  } catch (error) {
    console.error("GET Blog Error:", error);
    return NextResponse.json({ error: "Failed to fetch blog post" }, { status: 500 });
  }
}

// 2. PUT (Update) Blog Post
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  let uploaded = ""; // removed again if the save fails
  try {
    if (!isObjectId(params.id)) {
      return NextResponse.json({ error: "Blog post not found" }, { status: 404 });
    }
    await connectToDB();
    const post = await Post.findById(params.id);
    if (!post) return NextResponse.json({ error: "Blog post not found" }, { status: 404 });

    const formData = await request.formData();
    // Partial update: only fields present in the form change. Previously every
    // missing field was written as null, wiping title/slug/content/cover image.
    const text = (key: string) => {
      const v = formData.get(key);
      return typeof v === "string" ? v : undefined;
    };

    const title = text("title");
    const slug = text("slug");
    const content = text("content");
    // Admin forms send `excerpt`; accept legacy `description` too.
    const excerpt = text("excerpt") ?? text("description");

    // Required fields may be changed but not blanked.
    const blank = Object.entries({ title, slug, content }).find(([, v]) => v !== undefined && !v.trim());
    if (blank) return NextResponse.json({ error: `The ${blank[0]} cannot be empty.` }, { status: 400 });
    if (title !== undefined) post.title = title;
    if (slug !== undefined) post.slug = slug;
    if (content !== undefined) {
      post.content = content;
      post.readTime = readMinutes(content);
    }
    if (excerpt !== undefined) post.excerpt = excerpt;

    // Cover image: a new upload replaces (and deletes) the old GitHub asset;
    // an explicit `coverImage` string sets it; otherwise it is kept.
    const oldCover = post.coverImage;
    const imageFile = formData.get("image");
    if (imageFile && typeof imageFile !== "string" && imageFile.size > 0) {
      const uploadedUrl = await uploadToGithub(imageFile);
      if (!uploadedUrl) return uploadFailedResponse();
      post.coverImage = uploaded = uploadedUrl;
    } else if (text("coverImage") !== undefined) {
      post.coverImage = text("coverImage");
    }

    const updatedPost = await post.save();
    // Delete the replaced cover only after the new state is saved.
    if (oldCover && oldCover !== post.coverImage) await deleteUnusedAsset(oldCover);

    revalidatePublicPages();
    await audit(request, { actor: "admin", action: "post.update" });
    return NextResponse.json({ message: "Blog post updated", post: updatedPost });

  } catch (error) {
    console.error("UPDATE Blog Error:", error);
    await deleteUnusedAsset(uploaded);
    if ((error as any)?.code === 11000) return NextResponse.json({ error: "Slug already exists." }, { status: 400 });
    return NextResponse.json({ error: "Failed to update blog post" }, { status: 500 });
  }
}

// 3. DELETE Single Blog Post (FIXED)
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    if (!isObjectId(params.id)) {
      return NextResponse.json({ error: "Blog post not found" }, { status: 404 });
    }
    await connectToDB();

    // STEP 1: Find the post first (so we can get the image URL)
    const postToDelete = await Post.findById(params.id);

    if (!postToDelete) {
      return NextResponse.json({ error: "Blog post not found" }, { status: 404 });
    }

    // STEP 2: Delete from Database
    await Post.findByIdAndDelete(params.id);

    // STEP 3: Delete the Cover Image from GitHub, only once the post is gone
    if (postToDelete.coverImage && postToDelete.coverImage.includes("githubusercontent")) {
      await deleteUnusedAsset(postToDelete.coverImage);
    }

    revalidatePublicPages();
    await audit(request, { actor: "admin", action: "post.delete" });
    return NextResponse.json({ message: "Blog post and image deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("DELETE Blog Error:", error);
    return NextResponse.json({ error: "Failed to delete blog post" }, { status: 500 });
  }
}