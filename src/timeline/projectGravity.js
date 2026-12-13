// Arbitrary display units. Equal point masses; close encounters are softened by 2 units.
export const GRAVITY = 280000;
export const SOFTENING = 2;
export function balancedPair() {
  const radius = 65,
    distance = 2 * radius;
  const speed = Math.sqrt(
    (GRAVITY * distance * radius) /
      Math.pow(distance ** 2 + SOFTENING ** 2, 1.5),
  );
  return [
    { x: -radius, y: 0, vx: 0, vy: -speed, mass: 1 },
    { x: radius, y: 0, vx: 0, vy: speed, mass: 1 },
  ];
}
function acceleration(bodies) {
  const values = bodies.map(() => ({ x: 0, y: 0 }));
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const dx = bodies[j].x - bodies[i].x,
        dy = bodies[j].y - bodies[i].y;
      const force = GRAVITY / Math.pow(dx * dx + dy * dy + SOFTENING ** 2, 1.5);
      values[i].x += dx * force * bodies[j].mass;
      values[i].y += dy * force * bodies[j].mass;
      values[j].x -= dx * force * bodies[i].mass;
      values[j].y -= dy * force * bodies[i].mass;
    }
  }
  return values;
}
// Velocity Verlet: symmetric half-kicks around a drift, with fixed small steps.
export function advanceGravity(bodies, dt, held) {
  const before = acceleration(bodies);
  bodies.forEach((body, i) => {
    if (i === held) return;
    body.vx += (before[i].x * dt) / 2;
    body.vy += (before[i].y * dt) / 2;
    body.x += body.vx * dt;
    body.y += body.vy * dt;
  });
  const after = acceleration(bodies);
  bodies.forEach((body, i) => {
    if (i === held) return;
    body.vx += (after[i].x * dt) / 2;
    body.vy += (after[i].y * dt) / 2;
  });
}
