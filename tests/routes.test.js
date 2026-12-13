import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  legProgress,
  pointAt,
  revealedPath,
  routeView,
} from "../src/maps/routes.js";
const data = JSON.parse(
  readFileSync(new URL("../public/routes/thun.json", import.meta.url)),
);

test("Thun uses three official GPX sources with ordered distance and real elevation samples", () => {
  assert.deepEqual(
    data.legs.map((leg) => leg.id),
    ["swim", "bike", "run"],
  );
  for (const leg of data.legs) {
    assert.match(
      leg.source,
      /^https:\/\/www.ironman.com\/sites\/default\/files\/.*\.gpx$/,
    );
    assert.ok(leg.points.length > 10);
    assert.equal(leg.points[0][3], 0);
    for (let i = 0; i < leg.points.length; i++) {
      assert.ok(leg.points[i].every(Number.isFinite));
      if (i) assert.ok(leg.points[i][3] >= leg.points[i - 1][3]);
    }
    assert.ok(Math.abs(leg.points.at(-1)[3] / 1000 - leg.distance) < 0.5);
  }
  assert.ok(Math.max(...data.legs[1].points.map((point) => point[2])) > 850);
});

test("all course legs fit the map at phone and desktop widths; focusing a leg increases detail", () => {
  for (const width of [280, 390, 600]) {
    for (const selected of ["all", "swim", "bike", "run"]) {
      const view = routeView(data, selected, width);
      for (const leg of view.legs)
        for (const point of leg.mapPoints) {
          assert.ok(point.x >= 11 && point.x <= width - 11);
          assert.ok(point.y >= 11 && point.y <= 229);
        }
      assert.ok(view.maxElevation > view.minElevation);
    }
    assert.ok(
      routeView(data, "swim", width).location.zoom >
        routeView(data, "all", width).location.zoom,
    );
  }
});

test("route and elevation advance by the same distance fraction, independent of screen geometry", () => {
  const points = [
    { x: 0, y: 0, distance: 0 },
    { x: 100, y: 10, distance: 0.2 },
    { x: 110, y: 30, distance: 1 },
  ];
  assert.deepEqual(pointAt(points, 0.6), { x: 105, y: 20 });
  assert.equal(revealedPath(points, 0), "");
  assert.equal(
    revealedPath(points, 0.6),
    "M0.00,0.00 L100.00,10.00 L105.00,20.00",
  );
  assert.equal(legProgress(0.1, "swim", "all"), 0.5);
  assert.equal(legProgress(0.1, "bike", "all"), 0);
  assert.equal(legProgress(0.8, "bike", "all"), 1);
  assert.equal(legProgress(0.4, "run", "run"), 0.4);
});

test("every race except the unmeasured Hockenheim event has a usable local course", async () => {
  const { races } = await import("../src/timeline/races.js");
  for (const [id, race] of Object.entries(races)) {
    if (id === "hockenheim-secret") {
      assert.equal(race.route, undefined);
      continue;
    }
    const course = JSON.parse(
      readFileSync(new URL("../public/" + race.route, import.meta.url)),
    );
    assert.equal(course.legs.length, race.triathlon ? 3 : 1, id);
    const view = routeView(course, "all", 340);
    const xs = view.legs.flatMap((leg) =>
      leg.mapPoints.map((point) => point.x),
    );
    const ys = view.legs.flatMap((leg) =>
      leg.mapPoints.map((point) => point.y),
    );
    const occupancy = Math.max(
      (Math.max(...xs) - Math.min(...xs)) / (340 - 24),
      (Math.max(...ys) - Math.min(...ys)) / (240 - 24),
    );
    assert.ok(Math.abs(occupancy - 1) < 1e-6, id + ": fits tightly");
    for (const leg of course.legs) {
      assert.ok(leg.points.length >= 2, id);
      assert.ok(
        leg.points.every((point) => point.every(Number.isFinite)),
        id,
      );
      assert.ok(leg.points.at(-1)[3] > 1000, id);
    }
  }
  const heartbeat = JSON.parse(
    readFileSync(
      new URL("../public/routes/heartbeat-ultra.json", import.meta.url),
    ),
  );
  assert.equal(heartbeat.legs[0].laps, 19);
  assert.equal(heartbeat.legs[0].distance, 117);
  assert.ok(heartbeat.legs[0].points.at(-1)[3] > 117000);
});

test("Thun notes use distance within the selected leg and separate nearby map targets", async () => {
  const { routeAnnotations } = await import("../src/maps/routes.js");
  for (const width of [280, 342, 440]) {
    const view = routeView(data, "all", width);
    const notes = routeAnnotations(data, view);
    assert.deepEqual(
      notes.map((note) => [note.leg, note.km]),
      [
        ["swim", 0.2],
        ["bike", 80],
        ["run", 1],
      ],
    );
    assert.equal(notes[1].fraction, 80 / 180);
    for (const note of notes) {
      assert.deepEqual(
        note.profilePoint,
        pointAt(
          view.legs.find((leg) => leg.id === note.leg).profilePoints,
          note.fraction,
        ),
      );
      assert.ok(note.pin.x >= 18 && note.pin.x <= width - 18);
      assert.ok(note.pin.y >= 18 && note.pin.y <= 204);
    }
    for (let i = 0; i < notes.length; i++)
      for (let j = i + 1; j < notes.length; j++)
        assert.ok(
          Math.hypot(
            notes[i].pin.x - notes[j].pin.x,
            notes[i].pin.y - notes[j].pin.y,
          ) >= 36,
        );
    assert.deepEqual(
      routeAnnotations(data, routeView(data, "bike", width)).map(
        (note) => note.id,
      ),
      ["bike-confidence"],
    );
  }
});

test("Heartbeat annotations describe moments across the full 19-lap distance", async () => {
  const { routeAnnotations } = await import("../src/maps/routes.js");
  const heartbeat = JSON.parse(
    readFileSync(
      new URL("../public/routes/heartbeat-ultra.json", import.meta.url),
    ),
  );
  for (const width of [280, 342]) {
    const notes = routeAnnotations(
      heartbeat,
      routeView(heartbeat, "all", width),
    );
    assert.equal(notes.length, 6);
    assert.deepEqual(
      notes.map((note) => note.km),
      [0, 28, 60, 70, 92.37, 110.84],
    );
    assert.equal(notes[4].lap, 16);
    assert.equal(notes[5].lap, 19);
    assert.match(notes[5].text, /willing to quit/);
    for (let i = 0; i < notes.length; i++)
      for (let j = i + 1; j < notes.length; j++)
        assert.ok(
          Math.hypot(
            notes[i].pin.x - notes[j].pin.x,
            notes[i].pin.y - notes[j].pin.y,
          ) >= 36,
        );
  }
});
