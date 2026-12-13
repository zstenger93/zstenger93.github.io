import assert from "node:assert/strict";
import test from "node:test";
import { upsertPhoto } from "../scripts/lib/media.mjs";

test("refreshing a race image retains certificate order and other galleries", () => {
  const race = { src: "/race.webp", caption: "old" };
  const certificate = { src: "/certificate.webp" };
  const other = { src: "/other.webp" };
  const original = { race: [race, certificate], other };
  const updated = upsertPhoto(original, "race", {
    ...race,
    caption: "refreshed",
  });
  assert.deepEqual(
    updated.race.map((photo) => photo.src),
    [race.src, certificate.src],
  );
  assert.equal(updated.race[0].caption, "refreshed");
  assert.equal(updated.other, other);
  assert.equal(original.race[0].caption, "old");
});
test("adding another image promotes a single image to a gallery without losing it", () => {
  const first = { src: "/first.webp" },
    second = { src: "/second.webp" };
  assert.deepEqual(upsertPhoto({ race: first }, "race", second).race, [
    first,
    second,
  ]);
  assert.deepEqual(upsertPhoto({}, "race", first).race, first);
});
