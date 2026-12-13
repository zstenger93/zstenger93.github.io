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
  assert.equal(url.searchParams.get("mlat"), String(location.latitude));
  assert.equal(url.searchParams.get("mlon"), String(location.longitude));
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
