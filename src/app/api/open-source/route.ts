import { NextResponse } from "next/server";
import { connectToDB } from "@/lib/server/connectToDB";
import Hero from "@/models/Hero";
import { rateLimit, HOUR } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

/**
 * Public: merged pull requests the GitHub user sent to repositories they do not
 * own, for the "Open Source Contributions" section on About. Fully automatic:
 * merge a PR and it appears here within the cache window. Free (GitHub search
 * API). Username comes from Hero.socialGithub (fallback AmiNilay). Cached in
 * memory for an hour; GITHUB_TOKEN (if set) only raises the rate limit.
 */

const TTL_MS = 60 * 60 * 1000;
const FALLBACK_USER = "AmiNilay";
let cache: { at: number; data: { user: string; items: unknown[] } } | null = null;

async function githubUser(): Promise<string> {
  try {
    await connectToDB();
    const hero: any = await Hero.findOne({}, "socialGithub").lean();
    const match = String(hero?.socialGithub || "").match(/github\.com\/([A-Za-z0-9-]+)/i);
    if (match) return match[1];
  } catch {}
  return FALLBACK_USER;
}

export async function GET(req: Request) {
  const limited = rateLimit(req, "open-source", 60, HOUR);
  if (limited) return limited;
  if (cache && Date.now() - cache.at < TTL_MS) return NextResponse.json(cache.data);

  try {
    const user = await githubUser();
    const headers: Record<string, string> = { Accept: "application/vnd.github+json", "User-Agent": "nilay-portfolio" };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const q = encodeURIComponent(`is:pr is:merged author:${user} -user:${user}`);
    const res = await fetch(`https://api.github.com/search/issues?q=${q}&sort=updated&order=desc&per_page=50`, { headers, cache: "no-store" });
    if (!res.ok) throw new Error(`GitHub ${res.status}`);
    const json = await res.json();

    const items = ((json.items as any[]) || [])
      .filter((i) => i.pull_request?.merged_at && /^https:\/\/github\.com\//.test(i.html_url || ""))
      .map((i) => ({
        project: String(i.repository_url || "").split("/").pop() || "",
        title: String(i.title || ""),
        number: i.number,
        url: i.html_url,
        mergedAt: i.pull_request.merged_at,
      }))
      .sort((a, b) => b.mergedAt.localeCompare(a.mergedAt));

    cache = { at: Date.now(), data: { user, items } };
    return NextResponse.json(cache.data);
  } catch (error) {
    console.error("Open source contributions error:", error);
    // Serve stale data rather than nothing when GitHub is rate-limiting.
    if (cache) return NextResponse.json(cache.data);
    return NextResponse.json({ items: [], error: "Contributions unavailable" }, { status: 200 });
  }
}
