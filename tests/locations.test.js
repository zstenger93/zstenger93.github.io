import assert from "node:assert/strict";
import test from "node:test";
import {
  formatCoordinates,
  mapTiles,
  mapURL,
} from "../src/maps/coordinates.js";
test("coordinates retain hemisphere and link to the same pinned location", () => {
  const location = { latitude: -46.73946, longitude: 7.63205, zoom: 13 };
  assert.equal(formatCoordinates(location), "46.7395° S · 7.6321° E");
  const url = new URL(mapURL(location));
  assert.equal(url.origin, "https://www.google.com");
  assert.equal(url.searchParams.get("api"), "1");
  assert.equal(
    url.searchParams.get("query"),
    `${location.latitude},${location.longitude}`,
  );
});
test("map tiles cover the viewport with the known equator origin centred", () => {
  const tiles = mapTiles({ latitude: 0, longitude: 0, zoom: 1 }, 256, 256);
  assert.equal(tiles.length, 4);
  assert.deepEqual(
    tiles.map(({ left, top }) => [left, top]),
    [
      [-128, -128],
      [-128, 128],
      [128, -128],
      [128, 128],
    ],
  );
});
test("tile requests stay valid across the dateline and at polar limits", () => {
  for (const latitude of [-90, 90]) {
    for (const tile of mapTiles(
      { latitude, longitude: 179.99, zoom: 2 },
      800,
      210,
    )) {
      const [, x, y] = new URL(tile.src).pathname.match(
        /\/2\/(\d+)\/(\d+)\.png/,
      );
      assert.ok(Number(x) >= 0 && Number(x) < 4);
      assert.ok(Number(y) >= 0 && Number(y) < 4);
    }
  }
});

test("approximate place references show rounded coordinates and all located commits can expand a map", async () => {
  const { commits } = await import("../src/timeline/data.js");
  const { placeFor } = await import("../src/timeline/places.js");
  for (const commit of commits) {
    const place = placeFor(commit);
    if (!place) continue;
    assert.ok(
      Number.isFinite(place.latitude) && Number.isFinite(place.longitude),
      commit.id,
    );
    assert.ok(place.zoom >= 0 && place.zoom <= 19, commit.id);
  }
  assert.equal(
    formatCoordinates({
      latitude: 49.142291,
      longitude: 9.218655,
      approximate: true,
    }),
    "49.14° N · 9.22° E",
  );
});

test("fractional map zoom keeps native tile requests integral and positions them at the display scale", () => {
  const zoom = 9.65,
    location = { latitude: 46.74, longitude: 7.63, zoom };
  const tiles = mapTiles(location, 350, 240);
  assert.ok(tiles.length < 20);
  for (const tile of tiles) {
    assert.match(new URL(tile.src).pathname, /^\/10\/\d+\/\d+\.png$/);
    assert.ok(Math.abs(tile.size - 256 * 2 ** (zoom - 10)) < 1e-8);
  }
});
