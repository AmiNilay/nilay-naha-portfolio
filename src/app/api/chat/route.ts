import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { answerQuestion, type ChatReply } from "@/lib/server/chatEngine";
import ChatLog from "@/models/ChatLog";
import { clientIp, isAdminRequest } from "@/lib/adminAuth";
import { hit, tooManyRequests, HOUR } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

// Per-IP rate limit via the shared limiter (@/lib/rateLimit sweeps stale keys;
// the old route-local Map kept one entry per IP forever).
const RATE_LIMIT = 60;

/** Log for Admin → Insights; never fails the reply. Awaited: a serverless freeze drops pending writes. */
async function logQuestion(question: string, answer: ChatReply, ip: string, body: any) {
  const text = question.trim().slice(0, 500);
  const salt = process.env.ADMIN_SECRET || "portfolio";
  await ChatLog.create({
    question: text,
    normalized: text.toLowerCase().replace(/[^\w\sÀ-￿]/g, "").replace(/\s+/g, " ").trim(),
    context: answer.context || "",
    unanswered: answer.emotion === "confused" && !answer.offTopic,
    offTopic: Boolean(answer.offTopic),
    language: typeof body?.language === "string" ? body.language.slice(0, 10) : "",
    path: typeof body?.path === "string" ? body.path.slice(0, 200) : "",
    ipHash: createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 16),
  }).catch(() => {});
}

// Public: answers visitor questions from live portfolio content (src/lib/server/chatEngine.ts).
export async function POST(req: NextRequest) {
  const ip = clientIp(req);
  const wait = hit("chat", ip, RATE_LIMIT, HOUR);
  if (wait) return tooManyRequests(wait, "Too many questions — please try again later.");
  try {
    const body = await req.json();
    const { question, context } = body;
    if (typeof question !== "string" || !question.trim()) {
      return NextResponse.json({ error: "A question is required" }, { status: 400 });
    }
    // Cap input so oversized text can't make the answer engine do unbounded work.
    const q = question.slice(0, 1000);
    const answer = await answerQuestion(q, typeof context === "string" ? context.slice(0, 200) : undefined);
    // The admin's own test questions are not visitor traffic.
    if (!(await isAdminRequest(req))) await logQuestion(q, answer, ip, body);
    return NextResponse.json(answer);
  } catch (error) {
    console.error("Chat engine error:", error);
    return NextResponse.json({ error: "Assistant unavailable" }, { status: 500 });
  }
}
