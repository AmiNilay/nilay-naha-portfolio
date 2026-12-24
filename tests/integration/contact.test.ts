import { describe, expect, it } from "vitest";
import { DELETE, GET, PATCH, POST } from "@/app/api/contact/route";
import Contact from "@/models/Contact";
import { adminCookie, newIp, request } from "./helpers";

const message = { name: "Sam", email: "sam@example.com", message: "Hello there" };
const send = (body: object, ip?: string) => POST(request("/api/contact", { method: "POST", json: body, ip }));

describe("/api/contact", () => {
  it("saves a valid message", async () => {
    expect((await send(message)).status).toBe(200);
    expect((await Contact.findOne())?.email).toBe("sam@example.com");
  });

  it.each([
    ["a bad email", { ...message, email: "sam" }],
    ["a missing message", { name: "Sam", email: "sam@example.com" }],
    ["a query operator instead of text", { ...message, name: { $ne: null } }],
  ])("rejects %s", async (_, body) => {
    expect((await send(body)).status).toBe(400);
    expect(await Contact.countDocuments()).toBe(0);
  });

  it.each([
    ["the hidden field is filled", { ...message, website: "spam.example" }],
    ["the form was sent too fast", { ...message, elapsedMs: 100 }],
  ])("silently drops bots when %s", async (_, body) => {
    expect((await send(body)).status).toBe(200);
    expect(await Contact.countDocuments()).toBe(0);
  });

  it("limits one address to three messages an hour", async () => {
    const ip = newIp();
    for (let i = 0; i < 3; i++) await send(message, ip);
    expect((await send(message, ip)).status).toBe(429);
  });

  it("keeps messages private and lets the admin manage them", async () => {
    await send(message);
    expect((await GET(request("/api/contact"))).status).toBe(401);

    const cookie = await adminCookie();
    const { messages } = await (await GET(request("/api/contact", { cookie }))).json();
    expect(messages).toHaveLength(1);

    const id = messages[0]._id;
    await PATCH(request("/api/contact", { method: "PATCH", cookie, json: { id, read: true } }));
    expect((await Contact.findById(id))?.read).toBe(true);

    await DELETE(request(`/api/contact?id=${id}`, { method: "DELETE", cookie }));
    expect(await Contact.countDocuments()).toBe(0);
  });
});
