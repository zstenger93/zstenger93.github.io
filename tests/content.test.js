import assert from "node:assert/strict";
import test from "node:test";
import { validateContent } from "../scripts/lib/validate-content.mjs";
const content = () => ({
  branches: [{ id: "life" }],
  commits: [
    {
      id: "origin",
      branch: "life",
      title: "Origin",
      date: "1993",
      summary: "A beginning.",
      x: 100,
    },
  ],
  merges: [],
  stories: {},
  photos: {},
  positions: { origin: 100 },
});
test("content validation accepts a connected minimal history", () => {
  assert.deepEqual(validateContent(content()), []);
});
test("content validation reports duplicates, orphan records and broken references together", () => {
  const data = content();
  data.commits.push({ ...data.commits[0], branch: "unknown", x: undefined });
  data.stories.missing = [];
  data.merges.push({
    id: "broken",
    from: "unknown",
    to: "life",
    x1: 200,
    x2: 100,
  });
  const errors = validateContent(data).join("\n");
  for (const message of [
    "duplicate",
    "unknown branch",
    "invalid graph position",
    "orphan",
    "forward",
    "matching merge commit",
  ])
    assert.ok(errors.includes(message), message);
});
test("image validation catches missing files, duplicate photos and accidental upscaling", () => {
  const data = content();
  const photo = {
    src: "/images/missing.webp",
    srcset: "/images/missing.webp 1440w",
    avifSrcset: "/images/missing.avif 480w",
    width: 960,
    height: 640,
    alt: "Example image",
  };
  data.photos.origin = [photo, photo];
  const errors = validateContent(data, () => false).join("\n");
  for (const message of [
    "missing or invalid image",
    "duplicate gallery",
    "invalid image width",
  ])
    assert.ok(errors.includes(message), message);
});
