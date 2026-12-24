import type { Metadata } from "next";
import { driveImageUrl } from "@/lib/driveMedia";
import { cache } from "react";
import BlogPostClient from "./BlogPostClient";
import { connectToDB } from "@/lib/server/connectToDB";
import { getHeroData } from "@/lib/server/publicData";
import Post from "@/models/Post";
import { processContent } from "@/lib/server/markdownProcessor";
import { notFound } from "next/navigation";
import { PUBLISHED_POST } from "@/lib/server/visibility";

// Cached and regenerated at most once a minute; CMS saves purge it immediately
// via revalidatePublicPages().
export const revalidate = 60;

// Pre-render every existing post at build time; new slugs are rendered on
// first visit and cached (dynamicParams defaults to true).
export async function generateStaticParams() {
  try {
    await connectToDB();
    const posts = await Post.find(PUBLISHED_POST, { slug: 1 }).lean();
    return posts.filter((p: any) => p.slug).map((p: any) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

// Shared by generateMetadata and the page so each render queries once.
// null = no published post with this slug (drafts included); undefined = lookup
// failed, in which case the client retries instead of showing a 404.
const getPost = cache(async (slug: string) => {
  try {
    await connectToDB();
    const post = await Post.findOne({ slug, ...PUBLISHED_POST }).lean();
    return post ? JSON.parse(JSON.stringify(post)) : null;
  } catch (error) {
    console.error("Metadata post lookup error:", error);
    return undefined;
  }
});

async function getHeroAuthor() {
  const hero = await getHeroData();
  if (!hero) return null;
  return {
    profilePic: hero.profilePic || "",
    gDriveProfilePic: hero.gDriveProfilePic || "",
  };
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const post: any = await getPost(params.slug);

  if (!post) {
    return {
      title: "Article Not Found",
      description: "This publication could not be found.",
    };
  }

  const title = post.metaTitle || post.title;
  const description =
    post.metaDescription ||
    post.excerpt ||
    (post.content
      ? post.content.replace(/<[^>]+>/g, "").slice(0, 155)
      : "Read this technical publication by Nilay Naha.");

  const coverUrl = driveImageUrl(post.coverImage || post.gDriveImage, 1200) || "/og-image.png";

  return {
    title, // the root layout template appends the name
    description,
    alternates: { canonical: post.canonicalUrl || `/blog/${params.slug}` },
    openGraph: {
      title,
      description,
      type: "article",
      url: `/blog/${params.slug}`,
      publishedTime: post.publishDate || post.createdAt,
      images: [
        {
          url: coverUrl,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [coverUrl],
    },
  };
}

export default async function Page({ params }: { params: { slug: string } }) {
  const [initialPost, initialHero] = await Promise.all([
    getPost(params.slug),
    getHeroAuthor(),
  ]);
  if (initialPost === null) notFound();

  // Markdown/HTML → sanitized HTML with Drive media embeds, rendered on the server.
  const post = initialPost ? { ...initialPost, content: await processContent(initialPost.content || "") } : null;

  return <BlogPostClient initialPost={post} initialHeroAuthor={initialHero} />;
}