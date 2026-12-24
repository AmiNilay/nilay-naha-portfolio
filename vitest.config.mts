import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@": path("./src"),
      // "server-only" throws outside Next.js; tests run server code directly.
      "server-only": path("./tests/stubs/server-only.ts"),
    },
  },
  test: {
    environment: "node",
    testTimeout: 20000,
    // Integration files share one in-memory database, so files run one at a time.
    fileParallelism: false,
    silent: "passed-only", // show server logs only for failing tests
    coverage: { provider: "v8", include: ["src/lib/**", "src/app/api/**", "src/middleware.ts"], reporter: ["text-summary", "html"] },
    projects: [
      { extends: true, test: { name: "unit", include: ["tests/unit/**/*.test.ts"] } },
      {
        extends: true,
        test: {
          name: "integration",
          include: ["tests/integration/**/*.test.ts"],
          globalSetup: ["tests/setup/mongo.global.ts"],
          setupFiles: ["tests/setup/integration.ts"],
          hookTimeout: 60000,
        },
      },
    ],
  },
});
