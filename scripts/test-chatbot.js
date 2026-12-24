/**
 * Question-and-answer checks for the portfolio assistant, run on made-up CMS
 * data (no database): `npm run test:chatbot`.
 */
const fs = require("fs");
const path = require("path");
const ts = require("typescript");

const SRC = path.join(__dirname, "..", "src");

function load(file, stubs) {
  const js = ts.transpileModule(fs.readFileSync(path.join(SRC, file), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
  }).outputText;
  const mod = { exports: {} };
  new Function("require", "module", "exports", js)((name) => stubs[name] || {}, mod, mod.exports);
  return mod.exports;
}

const data = {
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
};

const query = (value) => ({ lean: async () => value, sort: () => query(value) });
const model = (value) => ({ __esModule: true, default: { find: () => query(value), findOne: () => query(value) } });

const skillNames = [...fs.readFileSync(path.join(SRC, "lib/skillData.ts"), "utf8").matchAll(/\{ name: "([^"]+)"/g)];
const stubs = {
  "@/lib/skillData": { ALL_SKILLS: skillNames.map((m) => ({ name: m[1] })) },
  "@/lib/server/chatScope": load("lib/server/chatScope.ts", {}),
  "@/lib/server/connectToDB": { connectToDB: async () => {} },
  "@/lib/server/visibility": { isPublicPost: () => true, isPublicProject: () => true },
};
for (const [name, value] of Object.entries(data)) stubs[`@/models/${name}`] = model(value);
const { answerQuestion } = load("lib/server/chatEngine.ts", stubs);

// [question, expected in the reply, previous context]
const OFF = /can't help with|outside what I can help|don't write code/;
const CASES = [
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

(async () => {
  let failed = 0;
  for (const [question, expected, context] of CASES) {
    const { reply } = await answerQuestion(question, context);
    if (expected.test(reply)) continue;
    failed += 1;
    console.log(`FAIL ${question}\n     expected ${expected}\n     got: ${reply.replace(/\n+/g, " | ").slice(0, 200)}`);
  }
  console.log(`${CASES.length - failed}/${CASES.length} passed`);
  process.exit(failed ? 1 : 0);
})();
