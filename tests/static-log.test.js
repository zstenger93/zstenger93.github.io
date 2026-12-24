import assert from "node:assert/strict";
import test from "node:test";
import { staticLog } from "../scripts/lib/static-log.mjs";
import { commits } from "../src/timeline/data.js";

test("the no-JavaScript log lists every commit, newest first", () => {
  const html = staticLog(commits);
  assert.equal(html.match(/<li>/g).length, commits.length);
  assert.ok(html.indexOf("age++;") < html.indexOf("git pushed to the life branch"));
});

test("the no-JavaScript log escapes content and keeps project links", () => {
  const html = staticLog([
    { x: 1, title: "<b>\ntitle", date: "2026", summary: 'a & "b"', website: "https://example.com/?a=1&b=2", linkLabel: "View source" },
  ]);
  assert.ok(html.includes("&lt;b&gt; title"));
  assert.ok(html.includes("a &amp; &quot;b&quot;"));
  assert.ok(html.includes('href="https://example.com/?a=1&amp;b=2">View source</a>'));
});
