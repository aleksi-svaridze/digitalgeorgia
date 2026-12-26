import assert from "node:assert/strict";
import test from "node:test";
import { likePattern, quoted } from "./like.ts";

test("a search text cannot add conditions or wildcards", () => {
  assert.equal(likePattern("50%_a"), String.raw`%50\%\_a%`);
  assert.equal(quoted('x",status.eq.sold'), String.raw`"x\",status.eq.sold"`);
  assert.equal(quoted(likePattern("a_b")), String.raw`"%a\\_b%"`);
});
