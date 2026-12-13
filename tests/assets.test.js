import assert from "node:assert/strict";
import test from "node:test";
import { assetURL, assetSrcset } from "../src/timeline/assets.js";

test("public assets resolve under both a root domain and GitHub project Pages", () => {
  assert.equal(
    assetURL("/images/races/thun.webp", "/"),
    "/images/races/thun.webp",
  );
  assert.equal(
    assetURL("/images/races/thun.webp", "/portfolio_website/"),
    "/portfolio_website/images/races/thun.webp",
  );
  assert.equal(
    assetURL("images/races/thun.webp", "/portfolio_website/"),
    "/portfolio_website/images/races/thun.webp",
  );
  assert.equal(
    assetURL("https://example.com/photo.webp", "/portfolio_website/"),
    "https://example.com/photo.webp",
  );
});
test("responsive candidates retain their width descriptors and hosting prefix", () => {
  assert.equal(
    assetSrcset(
      "/images/a.webp 480w, /images/b.webp 960w",
      "/portfolio_website/",
    ),
    "/portfolio_website/images/a.webp 480w, /portfolio_website/images/b.webp 960w",
  );
  assert.equal(assetSrcset(undefined, "/portfolio_website/"), undefined);
});
