import "server-only";
import { connectToDB } from "@/lib/server/connectToDB";
import { cachedPublic } from "@/lib/server/publicCache";
import Hero from "@/models/Hero";

export interface MergedPr {
  project: string;
  title: string;
  number: number;
  url: string;
  mergedAt: string;
}

const FALLBACK_USER = "AmiNilay";

/** Username from Hero.socialGithub, else the fallback. */
async function githubUser(): Promise<string> {
  try {
    await connectToDB();
    const hero: any = await Hero.findOne({}, "socialGithub").lean();
    const match = String(hero?.socialGithub || "").match(/github\.com\/([A-Za-z0-9-]+)/i);
    if (match) return match[1];
  } catch {}
  return FALLBACK_USER;
}

/**
 * Merged pull requests the GitHub user sent to repositories they do not own
 * (free GitHub search API). Held in the shared data cache, so visitors get the
 * last list at once while it refreshes behind them. Throws when GitHub fails:
 * a failure is never cached, and an older list keeps being served.
 * GITHUB_TOKEN (if set) only raises the rate limit.
 */
export const getMergedPrs = cachedPublic("open-source", async () => {
  const user = await githubUser();
  const headers: Record<string, string> = { Accept: "application/vnd.github+json", "User-Agent": "nilay-portfolio" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const q = encodeURIComponent(`is:pr is:merged author:${user} -user:${user}`);
  // No `cache: "no-store"` here: Next.js rejects it while building a page. Inside
  // cachedPublic the fetch is already left uncached.
  const res = await fetch(`https://api.github.com/search/issues?q=${q}&sort=updated&order=desc&per_page=50`, { headers });
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  const json = await res.json();

  const items: MergedPr[] = ((json.items as any[]) || [])
    .filter((i) => i.pull_request?.merged_at && /^https:\/\/github\.com\//.test(i.html_url || ""))
    .map((i) => ({
      project: String(i.repository_url || "").split("/").pop() || "",
      title: String(i.title || ""),
      number: i.number,
      url: i.html_url,
      mergedAt: i.pull_request.merged_at,
    }))
    .sort((a, b) => b.mergedAt.localeCompare(a.mergedAt));

  return { user, items };
});

/** For pages: null instead of an error, so a GitHub outage never breaks a build. */
export const getMergedPrsOrNull = () =>
  getMergedPrs().catch((error) => {
    console.error("Open source contributions error:", error);
    return null;
  });
