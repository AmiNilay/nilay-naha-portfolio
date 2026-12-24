import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hit, peek, resetHits } from "@/lib/rateLimit";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("rate limiter", () => {
  it("blocks over the limit and frees up after the window", () => {
    expect(hit("a", "ip", 2, 1000)).toBe(0);
    expect(hit("a", "ip", 2, 1000)).toBe(0);
    expect(hit("a", "ip", 2, 1000)).toBe(1);
    vi.advanceTimersByTime(1001);
    expect(hit("a", "ip", 2, 1000)).toBe(0);
  });

  it("keeps callers separate, peeks without counting and can reset", () => {
    expect(peek("b", "ip", 1, 1000)).toBe(0);
    expect(hit("b", "ip", 1, 1000)).toBe(0);
    expect(hit("b", "other", 1, 1000)).toBe(0);
    expect(peek("b", "ip", 1, 1000)).toBeGreaterThan(0);
    resetHits("b", "ip");
    expect(peek("b", "ip", 1, 1000)).toBe(0);
  });
});
