import { NextRequest, NextResponse } from "next/server";
import { connectToDB } from "@/lib/server/connectToDB";
import Post from "@/models/Post";
import { clientIp } from "@/lib/adminAuth";
import { hit, rateLimit, HOUR, MINUTE } from "@/lib/rateLimit";
import { PUBLISHED_POST } from "@/lib/server/visibility";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  // One view per post per IP per 30 min keeps counters honest.
  const limited = rateLimit(req, "views", 60, HOUR);
  if (limited) return limited;
  try {
    const body = await req.json();
    // String-only slug: an object like {"$ne": null} would otherwise match any post.
    const slug = typeof body?.slug === "string" ? body.slug.slice(0, 200) : "";
    if (!slug) return NextResponse.json({ error: "Slug is required" }, { status: 400 });
    if (hit("view-slug", `${clientIp(req)}:${slug}`, 1, 30 * MINUTE)) return NextResponse.json({ success: true });
    await connectToDB();

    // Increment views on published posts only — drafts are never public, so
    // guessed draft slugs neither gain views nor reveal a view count.
    const updatedPost = await Post.findOneAndUpdate(
      { slug, ...PUBLISHED_POST },
      { $inc: { views: 1 } },
      { new: true }
    );

    return NextResponse.json({ success: true, views: updatedPost?.views || 0 });
  } catch (error) {
    console.error("Failed to update views:", error);
    return NextResponse.json({ error: "Failed to update views" }, { status: 500 });
  }
}
