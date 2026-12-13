import assert from "node:assert/strict";
import test from "node:test";
import { previewSummary } from "../src/timeline/previews.js";

test("hover teasers use one sentence and signal omitted detail", () => {
  assert.equal(
    previewSummary("My first triathlon. Rain. Wind. Cold."),
    "My first triathlon…",
  );
  assert.equal(
    previewSummary("One complete thought."),
    "One complete thought.",
  );
  assert.equal(
    previewSummary("  First sentence.\n Another sentence.  "),
    "First sentence…",
  );
  assert.equal(previewSummary(""), "");
});
test("a long opening sentence is trimmed at a word boundary", () => {
  const text =
    "Learning to make things and finding increasingly specific ways to get stuck ".repeat(
      4,
    );
  const teaser = previewSummary(text);
  assert.ok(teaser.length <= 160);
  assert.ok(teaser.endsWith("…"));
  assert.ok(!teaser.endsWith(" …"));
  assert.ok(text.startsWith(teaser.slice(0, -1)));
});
