import { NextRequest } from "next/server";
import { SESSION_COOKIE, createSessionToken } from "@/lib/adminAuth";

const BASE = "http://localhost:3000";
let lastIp = 0;

/** A fresh client address, so one test's rate limit never affects another. */
export const newIp = () => `10.0.0.${++lastIp}`;

export const adminCookie = async () => `${SESSION_COOKIE}=${await createSessionToken()}`;

interface Options {
  method?: string;
  json?: unknown;
  form?: Record<string, string>;
  cookie?: string;
  ip?: string;
}

export function request(path: string, { method = "GET", json, form, cookie, ip = newIp() }: Options = {}) {
  const headers: Record<string, string> = { "x-forwarded-for": ip };
  if (cookie) headers.cookie = cookie;
  let body: BodyInit | undefined;
  if (json !== undefined) {
    headers["content-type"] = "application/json";
    body = JSON.stringify(json);
  } else if (form) {
    const data = new FormData();
    for (const [key, value] of Object.entries(form)) data.set(key, value);
    body = data;
  }
  return new NextRequest(BASE + path, { method, headers, body });
}
