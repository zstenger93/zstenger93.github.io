import assert from "node:assert/strict";
import test from "node:test";
import {
  lineIntersectsRect,
  overlaps,
  placeLabels,
  sampleRails,
} from "../src/timeline/layout.js";
import { createNetwork } from "../src/timeline/network.js";

test("line clipping checks the segment rather than the enclosing box", () => {
  const diagonal = { a: { x: 0, y: 0 }, b: { x: 100, y: 100 } };
  assert.equal(
    lineIntersectsRect(diagonal, { left: 10, top: 70, width: 10, height: 10 }),
    false,
  );
  assert.equal(
    lineIntersectsRect(diagonal, { left: 40, top: 40, width: 20, height: 20 }),
    true,
  );
  assert.equal(
    lineIntersectsRect(
      { a: { x: 0, y: 30 }, b: { x: 200, y: 30 } },
      { left: 20, top: 28, width: 80, height: 15 },
    ),
    true,
  );
});
test("measured labels move around neighbouring labels, rails and quiet commit dots", () => {
  const rails = [
    { a: { x: 0, y: 100 }, b: { x: 600, y: 100 } },
    { a: { x: 0, y: 70 }, b: { x: 600, y: 70 } },
  ];
  const items = [
    { id: "one", anchor: { x: 160, y: 100 }, width: 130, height: 30 },
    { id: "two", anchor: { x: 205, y: 100 }, width: 130, height: 30 },
    {
      id: "three",
      anchor: { x: 320, y: 100 },
      width: 130,
      height: 30,
      below: true,
    },
  ];
  const result = placeLabels(
    items,
    rails,
    [...items.map((item) => item.anchor), { x: 350, y: 130 }],
    600,
    360,
  );
  const boxes = Object.values(result);
  for (const box of boxes) {
    assert.equal(box.clear, true);
    assert.ok(rails.every((rail) => !lineIntersectsRect(rail, box, 3)));
  }
  for (let i = 0; i < boxes.length; i++)
    for (let j = i + 1; j < boxes.length; j++)
      assert.ok(!overlaps(boxes[i], boxes[j], 6));
});
test("sampling includes curved fork and merge geometry", () => {
  const network = createNetwork();
  const segments = sampleRails(network.edges, 0.63, 0.53);
  assert.ok(segments.length > network.edges.length);
  assert.ok(
    segments.every(
      (segment) => Number.isFinite(segment.a.x) && Number.isFinite(segment.b.y),
    ),
  );
});

test("a preferred endpoint caption stays beside its node and falls back when space is blocked", () => {
  const item = {
    id: "head",
    anchor: { x: 800, y: 200 },
    width: 160,
    height: 55,
    placement: "right",
    priority: 11,
  };
  const rails = [{ a: { x: 100, y: 200 }, b: { x: 800, y: 200 } }];
  const right = placeLabels([item], rails, [item.anchor], 1100, 500).head;
  assert.equal(right.left, 816);
  assert.equal(right.top, 172.5);
  assert.equal(right.leader, null);
  assert.equal(right.clear, true);
  const constrained = placeLabels([item], rails, [item.anchor], 850, 500).head;
  assert.ok(constrained.left + constrained.width <= 842);
  assert.equal(constrained.clear, true);
});

test("crowded dots keep captions that read as their own", () => {
  // The hackathon cluster: four dots on one rail, captions far wider than the gaps.
  const items = [
    [308, 111], [348, 82], [388, 121], [500, 198],
  ].map(([x, width], index) => ({ id: index, anchor: { x, y: 200 }, width, height: 16 }));
  const dots = items.map((item) => item.anchor);
  const rails = [{ a: { x: 0, y: 200 }, b: { x: 900, y: 200 } }];
  const layouts = placeLabels(items, rails, dots, 900, 400);
  const reach = (box, dot) =>
    Math.hypot(
      Math.max(box.left - dot.x, 0, dot.x - box.left - box.width),
      Math.max(box.top - dot.y, 0, dot.y - box.top - box.height),
    );
  for (const item of items) {
    const box = layouts[item.id];
    assert.equal(box.clear, true);
    for (const dot of dots) assert.ok(reach(box, dot) >= reach(box, item.anchor) - 1);
  }
});
