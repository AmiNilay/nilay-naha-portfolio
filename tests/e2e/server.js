/**
 * Builds and serves the site for the browser tests. Every secret is replaced, so
 * the real database, assets repository and push service are never reached.
 * (Next.js does not overwrite variables that are already set from .env.local.)
 */
const fs = require("fs");
const path = require("path");
const { spawn, spawnSync } = require("child_process");
const { MongoMemoryServer } = require("mongodb-memory-server-core");

const root = path.join(__dirname, "..", "..");
const next = require.resolve("next/dist/bin/next");

(async () => {
  const db = await MongoMemoryServer.create({ instance: { port: 27999 } });
  const env = {
    ...process.env,
    MONGODB_URI: db.getUri(),
    ADMIN_SECRET: "e2e-secret-1234567890-abcdef",
    ADMIN_EMAIL: "admin@example.com",
    ADMIN_PASSWORD: "e2e-password",
    MCP_TOKEN: "e2e-mcp-token",
    GITHUB_TOKEN: "",
    VAPID_PRIVATE_KEY: "",
  };
  // Cached data from an earlier run must not show up in this one.
  fs.rmSync(path.join(root, ".next", "cache", "fetch-cache"), { recursive: true, force: true });
  const build = spawnSync(process.execPath, [next, "build"], { cwd: root, env, stdio: "inherit" });
  if (build.status !== 0) process.exit(build.status || 1);
  const app = spawn(process.execPath, [next, "start", "-p", "3124"], { cwd: root, env, stdio: "inherit" });
  app.on("exit", async (code) => {
    await db.stop();
    process.exit(code || 0);
  });
})();
