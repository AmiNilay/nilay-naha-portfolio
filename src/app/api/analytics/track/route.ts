import { NextRequest, NextResponse } from "next/server";
import { connectToDB } from "@/lib/server/connectToDB";
import PageVisit, { ensurePageVisitRetention } from "@/models/PageVisit";
import { rateLimit, HOUR } from "@/lib/rateLimit";

export async function POST(req: NextRequest) {
  const limited = rateLimit(req, "track", 300, HOUR);
  if (limited) return limited;
  try {
    const body = await req.json();
    const { sessionId, path, referrerPath } = body ?? {};

    if (typeof sessionId !== "string" || !sessionId || typeof path !== "string" || !path) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    await connectToDB();
    void ensurePageVisitRetention(); // once per instance; never delays or fails the request
    await PageVisit.create({
      sessionId: sessionId.slice(0, 64),
      path: path.slice(0, 200),
      referrerPath: typeof referrerPath === "string" && referrerPath ? referrerPath.slice(0, 200) : null,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Failed to record page visit:", err);
    return NextResponse.json({ error: "Failed to record visit" }, { status: 500 });
  }
}
