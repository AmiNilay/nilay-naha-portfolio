import { test as base, expect, type Page } from "@playwright/test";
import { MongoClient, type Db } from "mongodb";

const ORIGIN = "http://localhost:3124";

interface Admin {
  db: Db;
  /** Signs the page's browser in as the admin. */
  signIn: (page: Page) => Promise<void>;
  /** Writes through the API (which also refreshes the public cache). */
  form: (url: string, method: "POST" | "PUT", fields: Record<string, string>) => Promise<any>;
  json: (url: string, data: unknown, method?: "POST" | "PUT") => Promise<any>;
}

export const test = base.extend<{ admin: Admin }>({
  admin: async ({ playwright }, use) => {
    const client = await MongoClient.connect("mongodb://127.0.0.1:27999/?directConnection=true");
    const db = client.db("portfolio");
    for (const c of await db.collections()) await c.deleteMany({});

    const api = await playwright.request.newContext({ baseURL: ORIGIN, extraHTTPHeaders: { origin: ORIGIN } });
    const login = await api.post("/api/auth/login", { data: { email: "admin@example.com", password: "e2e-password" } });
    expect(login.ok()).toBe(true);
    const token = login.headers()["set-cookie"].match(/admin_token=([^;]+)/)![1];
    const headers = { cookie: `admin_token=${token}` };
    const ok = async (res: import("@playwright/test").APIResponse) => {
      expect(res.ok(), `${res.url()} → ${res.status()}`).toBe(true);
      return res.json();
    };

    await use({
      db,
      signIn: (page) => page.context().addCookies([{ name: "admin_token", value: token, url: ORIGIN }]),
      form: async (url, method, fields) => ok(await api.fetch(url, { method, headers, multipart: fields })),
      json: async (url, data, method = "POST") => ok(await api.fetch(url, { method, headers, data })),
    });
    await api.dispose();
    await client.close();
  },
});

export { expect };
