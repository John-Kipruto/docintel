import { test } from "node:test";
import assert from "node:assert/strict";
import { chunks, localEmbedding, overlapScore, classify } from "../src/ai-core";
test("chunk overlap", () =>
  assert.deepEqual(chunks("a b c d e f", 3, 1), ["a b c", "c d e", "e f"]));
test("normalized deterministic vectors", () => {
  const a = localEmbedding("annual leave");
  assert.equal(a.length, 1536);
  assert.deepEqual(a, localEmbedding("annual leave"));
  assert.ok(Math.abs(Math.hypot(...a) - 1) < 1e-10);
});
test("classification and recall", () => {
  assert.equal(classify("employee leave"), "HR");
  assert.equal(overlapScore("annual leave", "annual leave policy"), 2 / 3);
});
