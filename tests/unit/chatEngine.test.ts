import { describe, expect, it, vi } from "vitest";
import { answerQuestion } from "@/lib/server/chatEngine";

/** Question-and-answer checks for the portfolio assistant on made-up CMS data. */
const { model } = vi.hoisted(() => {
  const query = (value: unknown): any => ({ lean: async () => value, sort: () => query(value) });
  return { model: (value: unknown) => ({ default: { find: () => query(value), findOne: () => query(value) } }) };
});
const data = vi.hoisted(() => ({
  Hero: { socialEmail: "a@example.com", socialGithub: "https://github.com/x", socialLinkedin: "https://linkedin.com/x" },
  About: {
    location: "Siliguri",
    availability: "Open to work",
    bio: "Engineer who builds APIs.",
    skills: ["Python", "C", "Java", "JavaScript", "React", "Node.js", "Go"],
    experience: [{ role: "SDE", company: "Acme Labs", duration: "2025 - Present", description: "Builds APIs." }],
    education: [{ degree: "B.Tech CSE", institution: "XYZ University", year: "2025", cgpa: "8.5" }],
    certifications: [{ name: "AWS Cloud", issuer: "AWS" }],
  },
  Project: [
    { slug: "speed", title: "SpeedTest", description: "Measures internet speed with React. Mobile friendly.", techStack: ["React"] },
    { slug: "weather", title: "Weather Station", description: "Shows readings from sensors.", techStack: ["Python"] },
    { slug: "site", title: "My Portfolio", description: "This website, with its own CMS.", techStack: ["Next.js"] },
  ],
  Post: [{ slug: "p1", title: "Scaling APIs", excerpt: "Notes on scaling.", published: true }],
  Testimonial: [],
  Chatbot: [],
}));

vi.mock("@/lib/server/connectToDB", () => ({ connectToDB: async () => {} }));
vi.mock("@/models/Hero", () => model(data.Hero));
vi.mock("@/models/About", () => model(data.About));
vi.mock("@/models/Project", () => model(data.Project));
vi.mock("@/models/Post", () => model(data.Post));
vi.mock("@/models/Testimonial", () => model(data.Testimonial));
vi.mock("@/models/Chatbot", () => model(data.Chatbot));

// [question, expected in the reply, previous context]
const OFF = /can't help with|outside what I can help|don't write code/;
const CASES: [string, RegExp, string?][] = [
  // Unrelated: declined
  ["What's the weather today?", OFF],
  ["What's the weather like? I like it", OFF, "project:speed"],
  ["What time is it?", OFF],
  ["What is 25 x 18?", OFF],
  ["Who won the cricket match?", OFF],
  ["Write me a Python program", /don't write code.*with Python/],
  ["Tell me a joke", OFF],
  ["What is photosynthesis?", OFF],
  ["How can I use this site?", /outside what I can help|Did you mean/],
  // About the portfolio: answered
  ["Did he build a weather app?", /Weather Station/],
  ["Tell me about Weather Station", /Weather Station/],
  ["How are you?", /doing well/],
  ["Does he know Java?", /Java/],
  ["Does he know ReactJS?", /Yes — \*\*React/],
  ["Does he know Rust?", /isn't listed/],
  ["What is his CGPA?", /8\.5/],
  ["Great projects! What is his CGPA?", /8\.5/],
  ["cool, how do I contact him?", /contact form/],
  ["Is he available to join now?", /Open to work/],
  ["What has he written about?", /Scaling APIs/],
  ["Show me his porjects", /SpeedTest/],
  ["Where does he work and what did he study?", /Acme Labs[\s\S]*B\.Tech/],
  ["what did he build with it?", /SpeedTest\*\* is built with React/, "project:speed"],
  ["tell me more", /More about \*\*SpeedTest/, "project:speed"],
  ["What is his favourite colour?", /Did you mean/],
  ["What is this website built with?", /My Portfolio/],
  ["Did he make any mobile app?", /don't see a mobile app/],
  ["Is he a fresher?", /Acme Labs/],
];

describe("portfolio assistant", () => {
  it.each(CASES)("%s", async (question, expected, context) => {
    expect((await answerQuestion(question, context)).reply).toMatch(expected);
  });
});
