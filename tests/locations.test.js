import assert from "node:assert/strict";
import test from "node:test";
import {
  formatCoordinates,
  mapTiles,
  mapURL,
  placeMapView,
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

test("real places expand maps while fictional software locations remain unmapped", async () => {
  const { commits } = await import("../src/timeline/data.js");
  const { placeFor } = await import("../src/timeline/places.js");
  for (const commit of commits) {
    const place = placeFor(commit);
    if (!place) continue;
    if (place.virtual) {
      assert.equal(place.label, "In the Matrix");
      assert.equal(place.latitude, undefined);
      assert.equal(place.longitude, undefined);
      continue;
    }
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

test("multi-stop travel maps fit every named destination on phone and desktop", async () => {
  const { placeFor } = await import("../src/timeline/places.js");
  for (const [id, count] of [
    ["travel-jordan", 5],
    ["travel-egypt", 7],
    ["first-travels", 3],
    ["travel-norway", 2],
    ["peace-house", 6],
    ["downtown-kyoto", 2],
    ["english-club", 3],
    ["nature-resort", 3],
    ["evergreen-hostel", 9],
    ["living-in-tokyo", 2],
    ["germany", 8],
    ["travel-croatia", 2],
    ["travel-morocco-2019", 2],
    ["travel-morocco-2024", 2],
  ]) {
    const place = placeFor({ id });
    assert.equal(place.points.length, count);
    for (const width of [280, 640]) {
      const view = placeMapView(place, width, 210);
      assert.equal(view.pins.length, count);
      assert.ok(view.center.zoom > 0);
      for (let i = 0; i < view.pins.length; i++)
        for (let j = i + 1; j < view.pins.length; j++)
          assert.ok(
            Math.hypot(
              view.pins[i].left - view.pins[j].left,
              view.pins[i].top - view.pins[j].top,
            ) >= 27.99,
          );
      for (const pin of view.pins) {
        assert.ok(pin.left >= 35.99 && pin.left <= width - 35.99);
        assert.ok(pin.top >= 43.9 && pin.top <= 166.1);
        assert.equal(
          new URL(mapURL(pin)).searchParams.get("query"),
          `${pin.latitude},${pin.longitude}`,
        );
      }
    }
  }
  const desert = placeFor({ id: "travel-morocco-2019" });
  assert.equal(new URL(mapURL(desert)).searchParams.get("query"), "Morocco");
});
