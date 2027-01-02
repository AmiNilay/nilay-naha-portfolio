import { NextResponse } from "next/server";
import { getMergedPrs } from "@/lib/server/openSource";
import { rateLimit, HOUR } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

/**
 * Public: merged pull requests for the "Open source" section on About. Fully
 * automatic: merge a PR and it appears once the cache refreshes (5 minutes).
 */
export async function GET(req: Request) {
  const limited = rateLimit(req, "open-source", 60, HOUR);
  if (limited) return limited;

  try {
    return NextResponse.json(await getMergedPrs());
  } catch (error) {
    console.error("Open source contributions error:", error);
    return NextResponse.json({ items: [], error: "Contributions unavailable" }, { status: 200 });
  }
}
