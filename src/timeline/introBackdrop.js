const smooth = (value) => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;
function grainY(line, x) {
  const base = 5 + line * 14;
  const knots = [
    [310, 450, 180, 130],
    [1310, 180, 110, 75],
  ];
  let y =
    base +
    9 * Math.sin(x / 180 + line * 0.055) +
    3 * Math.sin(x / 55 + line * 0.12);
  for (const [cx, cy, spread, bend] of knots)
    y +=
      bend *
      Math.exp(-(((x - cx) / spread) ** 2)) *
      Math.tanh((base - cy) / 70);
  return y;
}
function circuitY(line, x) {
  const base = 5 + line * 14;
  const offset = ((line % 7) - 3) * 18;
  const start = 100 + (line % 8) * 53;
  const turn = Math.max(0, Math.min(Math.abs(offset), x - start));
  const returnTurn = Math.max(
    0,
    Math.min(Math.abs(offset), x - (1000 + (line % 6) * 67)),
  );
  return base + Math.sign(offset) * (turn - returnTurn);
}
const lines = Array.from({ length: 64 }, (_, line) =>
  Array.from({ length: 81 }, (_, i) => {
    const x = -80 + i * 22;
    return { x, grain: grainY(line, x), circuit: circuitY(line, x) };
  }),
);
export function materialFrame(elapsed, reducedMotion = false) {
  const circuit = reducedMotion ? 1 : smooth((elapsed - 700) / 2400);
  const points = lines.map((line) =>
    line.map((p) => ({ x: p.x, y: mix(p.grain, p.circuit, circuit) })),
  );
  return {
    phase: elapsed >= 3900 ? "branches" : elapsed >= 1400 ? "circuit" : "wood",
    points,
    paths: points.map((line) =>
      line.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y.toFixed(1)}`).join(" "),
    ),
    color: `rgb(${[203, 160, 105].map((v, i) => Math.round(mix(v, [112, 166, 188][i], circuit))).join(" ")})`,
    opacity: 0.14 + circuit * 0.12,
    knotOpacity: (1 - circuit) * 0.32,
    nodeOpacity: circuit * 0.65,
    nodes: Array.from({ length: 64 }, (_, line) => {
      const x = line % 2 ? 1360 : 240;
      return { x, y: circuitY(line, x) };
    }),
    chips: [
      { x: 180, y: 170 },
      { x: 1280, y: 560 },
      { x: 1120, y: 120 },
      { x: 270, y: 710 },
    ],
  };
}
