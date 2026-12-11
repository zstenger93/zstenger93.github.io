import assert from "node:assert/strict";
import { statSync } from "node:fs";
import test from "node:test";
import { commits } from "../src/timeline/data.js";
import { detailsFor } from "../src/timeline/details.js";
import { commitPhotos } from "../src/timeline/photos.js";

test("all commits have details, while photos belong only to the supplied three races", () => {
  assert.deepEqual(Object.keys(commitPhotos).sort(), [
    "heartbeat-ultra",
    "ironman-leipzig",
    "ironman-thun",
  ]);
  for (const commit of commits) {
    const details = detailsFor(commit);
    assert.ok(Array.isArray(details.facts));
    assert.equal(
      Boolean(details.photo),
      Object.hasOwn(commitPhotos, commit.id),
    );
  }
});

test("responsive race photo variants exist and small AVIFs remain within a compact transfer budget", () => {
  for (const photo of Object.values(commitPhotos)) {
    assert.ok(photo.alt.length > 30);
    assert.ok(photo.width > 0 && photo.height > 0);
    for (const srcset of [photo.srcset, photo.avifSrcset]) {
      const variants = srcset.split(", ").map((value) => value.split(" "));
      assert.equal(variants.length, 3);
      assert.equal(variants[0][1], "480w");
      for (const [src, width] of variants) {
        assert.ok(Number.parseInt(width) <= photo.width);
        assert.ok(
          statSync(new URL("../public" + src, import.meta.url)).size <
            1024 * 1024,
        );
      }
    }
    const smallestAVIF = photo.avifSrcset.split(" ")[0];
    assert.ok(
      statSync(new URL("../public" + smallestAVIF, import.meta.url)).size <
        110 * 1024,
    );
  }
});
