import assert from "node:assert/strict";
import test from "node:test";
import { isLeaked } from "./leaked-password.ts";

// SHA-1 of "password" is 5BAA6 followed by this.
const REST = "1E4C9B93F3F0682250B6CF8331B7EE68FD8";

test("finds a leaked password, sending only the start of its hash", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response(`${"0".repeat(35)}:3\r\n${REST}:52\r\n`));
  assert.equal(await isLeaked("password"), true);
  assert.equal(fetch.mock.calls[0].arguments[0], "https://api.pwnedpasswords.com/range/5BAA6");
  assert.equal(await isLeaked("another one"), false);
});

test("ignores padding rows and an unreachable service", async (t) => {
  t.mock.method(console, "error", () => {});
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response(`${REST}:0`));
  assert.equal(await isLeaked("password"), false);
  fetch.mock.mockImplementation(async () => new Response("", { status: 503 }));
  assert.equal(await isLeaked("password"), false);
  fetch.mock.mockImplementation(async () => Promise.reject(new Error("offline")));
  assert.equal(await isLeaked("password"), false);
});
