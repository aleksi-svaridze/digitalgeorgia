import assert from "node:assert/strict";
import { test } from "node:test";
import { isRateLimited } from "./rate-limit.ts";

const SECOND = 1000;
const MINUTE = 60 * SECOND;

test("blocks the sixth request in a minute for 15 minutes", () => {
  for (let i = 0; i < 5; i++) assert.equal(isRateLimited("a", i * SECOND), false);
  assert.equal(isRateLimited("a", 5 * SECOND), true);
  assert.equal(isRateLimited("b", 5 * SECOND), false, "others are not affected");
  assert.equal(isRateLimited("a", 15 * MINUTE + 4 * SECOND), true);
  // Attempts during the block do not make it longer.
  assert.equal(isRateLimited("a", 15 * MINUTE + 5 * SECOND), false);
});

test("allows five requests in every minute", () => {
  for (let i = 0; i < 30; i++) assert.equal(isRateLimited("slow", i * 12 * SECOND), false);
});

test("stays bounded", () => {
  for (let i = 0; i < 10_100; i++) isRateLimited(`many-${i}`, 0);
  const { rateLimits } = globalThis as unknown as { rateLimits: Map<string, unknown> };
  assert.ok(rateLimits.size <= 10_000);
});
