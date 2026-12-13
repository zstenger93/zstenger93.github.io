import { test } from "node:test";
import assert from "node:assert/strict";
import {
  balancedPair,
  advanceGravity,
  GRAVITY,
  SOFTENING,
} from "../src/timeline/projectGravity.js";
function energy(bodies) {
  let value = bodies.reduce(
    (sum, b) => sum + (b.mass * (b.vx ** 2 + b.vy ** 2)) / 2,
    0,
  );
  for (let i = 0; i < bodies.length; i++)
    for (let j = i + 1; j < bodies.length; j++)
      value -=
        (GRAVITY * bodies[i].mass * bodies[j].mass) /
        Math.sqrt(
          (bodies[i].x - bodies[j].x) ** 2 +
            (bodies[i].y - bodies[j].y) ** 2 +
            SOFTENING ** 2,
        );
  return value;
}
test("balanced pair remains circular without wall forces or momentum drift", () => {
  const bodies = balancedPair(),
    initial = energy(bodies);
  for (let i = 0; i < 240 * 60; i++) advanceGravity(bodies, 1 / 240);
  assert.ok(Math.abs(Math.hypot(bodies[0].x, bodies[0].y) - 65) < 0.001);
  assert.ok(Math.abs((energy(bodies) - initial) / initial) < 0.000001);
  assert.ok(Math.abs(bodies[0].vx + bodies[1].vx) < 1e-10);
});
test("third project perturbs the binary while conserving total momentum", () => {
  const bodies = [
    ...balancedPair(),
    { x: 0, y: -145, vx: 42, vy: 12, mass: 1 },
  ];
  for (let i = 0; i < 240 * 20; i++) advanceGravity(bodies, 1 / 240);
  assert.ok(
    Math.abs(bodies.reduce((sum, b) => sum + b.mass * b.vx, 0) - 42) < 1e-8,
  );
  assert.ok(
    Math.abs(bodies.reduce((sum, b) => sum + b.mass * b.vy, 0) - 12) < 1e-8,
  );
  assert.ok(
    Math.abs(
      Math.hypot(bodies[0].x - bodies[1].x, bodies[0].y - bodies[1].y) - 130,
    ) > 10,
  );
  assert.ok(bodies.every((b) => Object.values(b).every(Number.isFinite)));
});
