import { describe, expect, it, vi } from "vitest";
import { POST as chat } from "@/app/api/chat/route";
import { POST as addRule } from "@/app/api/chatbot/route";
import { POST as subscribe } from "@/app/api/push/subscribe/route";
import { matchJobDescription } from "@/lib/server/jobMatch";
import About from "@/models/About";
import ChatLog from "@/models/ChatLog";
import Project from "@/models/Project";
import Subscription from "@/models/Subscription";
import { request } from "./helpers";

const ask = async (question: unknown) => chat(request("/api/chat", { method: "POST", json: { question } }));
const seed = async () => {
  await About.create({ skills: ["Python", "React"] });
  await Project.create({ title: "SpeedTest", slug: "speed", description: "Speed meter", tags: ["React"] });
  await Project.create({ title: "Secret Tool", slug: "secret", description: "Unreleased", status: "Draft" });
};

describe("POST /api/chat", () => {
  it("answers from the database and logs the question", async () => {
    await seed();
    const { reply } = await (await ask("Tell me about SpeedTest")).json();
    expect(reply).toContain("Speed meter");
    await vi.waitFor(async () => expect(await ChatLog.countDocuments({ unanswered: false, offTopic: false })).toBe(1));
  });

  it("logs an off-topic question separately from content gaps", async () => {
    await ask("What's the weather today?");
    await vi.waitFor(async () => expect(await ChatLog.countDocuments({ offTopic: true, unanswered: false })).toBe(1));
  });

  it("never reveals a draft project", async () => {
    await seed();
    const { reply } = await (await ask("Tell me about Secret Tool")).json();
    expect(reply).not.toContain("Unreleased");
  });

  it("rejects an empty question", async () => {
    expect((await ask("  ")).status).toBe(400);
  });
});

describe("POST /api/chatbot", () => {
  it("stores a rule without unsafe links, and the assistant uses it", async () => {
    const res = await addRule(
      request("/api/chatbot", {
        method: "POST",
        json: {
          keywords: "teamwork",
          answer: "He enjoys pairing.",
          links: [{ label: "Bad", url: "javascript:alert(1)" }, { label: "About", url: "/about" }],
        },
      })
    );
    const { rule } = await res.json();
    expect(rule.links.map((l: any) => l.url)).toEqual(["/about"]);
    expect((await (await ask("How is his teamwork?")).json()).reply).toBe("He enjoys pairing.");
  });
});

describe("job matching", () => {
  it("separates skills the portfolio shows from those it doesn't", async () => {
    await seed();
    const result = await matchJobDescription("We need React and Kubernetes experience.");
    expect(result.matchedSkills.map((m) => m.skill)).toEqual(["React"]);
    expect(result.missingSkills).toEqual(["Kubernetes"]);
  });
});

describe("POST /api/push/subscribe", () => {
  const send = (endpoint: string) =>
    subscribe(request("/api/push/subscribe", { method: "POST", json: { endpoint, keys: { p256dh: "k", auth: "a" } } }));

  it("saves a browser push endpoint once", async () => {
    await send("https://fcm.googleapis.com/fcm/send/abc");
    expect((await send("https://fcm.googleapis.com/fcm/send/abc")).status).toBe(201);
    expect(await Subscription.countDocuments()).toBe(1);
  });

  it("refuses any other host", async () => {
    expect((await send("https://internal.example/hook")).status).toBe(400);
  });
});
