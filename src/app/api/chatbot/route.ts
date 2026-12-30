import { NextRequest, NextResponse } from "next/server";
import { connectToDB } from "@/lib/server/connectToDB";
import { invalidateKnowledge } from "@/lib/server/chatEngine";
import Chatbot from "@/models/Chatbot";
import { audit, isObjectId } from "@/lib/server/audit";

// Without this, Next builds the no-argument GET as a static page and answers every write with 405.
export const dynamic = "force-dynamic";

export async function GET() {
  await connectToDB();
  const rules = await Chatbot.find();
  return NextResponse.json({ rules });
}

/** Coerces untrusted rule input into plain strings (blocks NoSQL operator objects). */
function parseRule(body: any) {
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
  const keywords = str(body?.keywords, 2000).split(",").map((k) => k.trim().toLowerCase()).filter(Boolean);
  const quickReplies = str(body?.quickReplies, 2000).split(",").map((k) => k.trim()).filter(Boolean);
  const links = Array.isArray(body?.links)
    ? body.links.slice(0, 10).map((l: any) => ({ label: str(l?.label, 100), url: str(l?.url, 500).trim() }))
        // Only site-relative or http(s) links (blocks javascript:/data: URLs).
        .filter((l: any) => l.label && (/^\/(?!\/)/.test(l.url) || /^https?:\/\//i.test(l.url)))
    : [];
  return { keywords, answer: str(body?.answer, 5000), quickReplies, links };
}

export async function POST(req: NextRequest) {
  await connectToDB();
  const data = parseRule(await req.json().catch(() => ({})));
  if (!data.keywords.length || !data.answer) return NextResponse.json({ error: "Keywords and answer are required" }, { status: 400 });
  const rule = await Chatbot.create(data);
  invalidateKnowledge();
  await audit(req, { actor: "admin", action: "chatbot.create", target: String(rule._id) });
  return NextResponse.json({ success: true, rule });
}

export async function PUT(req: NextRequest) {
  await connectToDB();
  const body = await req.json().catch(() => ({}));
  if (!isObjectId(body?.id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  const data = parseRule(body);
  if (!data.keywords.length || !data.answer.trim()) return NextResponse.json({ error: "Keywords and answer are required" }, { status: 400 });
  const rule = await Chatbot.findByIdAndUpdate(body.id, data, { new: true });
  if (!rule) return NextResponse.json({ error: "This rule no longer exists" }, { status: 404 });
  invalidateKnowledge();
  await audit(req, { actor: "admin", action: "chatbot.update", target: body.id });
  return NextResponse.json({ success: true, rule });
}

export async function DELETE(req: NextRequest) {
  await connectToDB();
  const id = req.nextUrl.searchParams.get("id");
  if (!isObjectId(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  if (!(await Chatbot.findByIdAndDelete(id))) return NextResponse.json({ error: "Not found" }, { status: 404 });
  invalidateKnowledge();
  await audit(req, { actor: "admin", action: "chatbot.delete", target: id });
  return NextResponse.json({ success: true });
}
