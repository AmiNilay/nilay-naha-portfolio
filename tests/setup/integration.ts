import mongoose from "mongoose";
import { afterAll, beforeAll, beforeEach, inject, vi } from "vitest";

// Always overwrite: a MONGODB_URI left in the shell must never reach the tests.
process.env.MONGODB_URI = inject("mongoUri");
process.env.ADMIN_SECRET = "test-secret-at-least-16-chars";
process.env.ADMIN_EMAIL = "admin@example.com";
process.env.ADMIN_PASSWORD = "correct-horse-battery";

// Next.js request-time APIs don't exist outside a running server.
vi.mock("next/cache", () => ({
  unstable_cache: (fn: () => unknown) => fn,
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));
// Never touch the real assets repository.
vi.mock("@/lib/server/githubUpload", () => ({
  uploadToGithub: vi.fn(async () => "https://raw.githubusercontent.com/test/assets/main/file.png"),
  deleteFromGithub: vi.fn(async () => {}),
  uploadFailedResponse: () => new Response(null, { status: 502 }),
}));

beforeAll(async () => {
  const { connectToDB } = await import("@/lib/server/connectToDB");
  await connectToDB();
});

beforeEach(async () => {
  // Build unique indexes (slugs), then start every test from an empty database.
  for (const model of Object.values(mongoose.models)) {
    await model.init();
    await model.deleteMany({});
  }
  const { invalidateKnowledge } = await import("@/lib/server/chatEngine");
  invalidateKnowledge();
});

afterAll(async () => {
  await mongoose.disconnect();
});
