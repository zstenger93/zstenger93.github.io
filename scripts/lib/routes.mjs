import { readFileSync } from "node:fs";
import { resolve } from "node:path";
function metres(a, b) {
  const radians = Math.PI / 180;
  const lat = (b[0] - a[0]) * radians,
    lon = (b[1] - a[1]) * radians;
  return (
    12742000 *
    Math.asin(
      Math.min(
        1,
        Math.sqrt(
          Math.sin(lat / 2) ** 2 +
            Math.cos(a[0] * radians) *
              Math.cos(b[0] * radians) *
              Math.sin(lon / 2) ** 2,
        ),
      ),
    )
  );
}
// Retain bends and elevation changes independently, so a straight road can still have hills.
function simplify(points, tolerance) {
  const keep = new Set([0, points.length - 1]);
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [start, end] = stack.pop(),
      a = points[start],
      b = points[end];
    let max = tolerance ** 2,
      chosen = -1;
    for (let i = start + 1; i < end; i++) {
      const p = points[i],
        dx = b[0] - a[0],
        dy = b[1] - a[1];
      const t = Math.max(
        0,
        Math.min(
          1,
          ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1),
        ),
      );
      const distance =
        (p[0] - a[0] - t * dx) ** 2 + (p[1] - a[1] - t * dy) ** 2;
      if (distance > max) {
        max = distance;
        chosen = i;
      }
    }
    if (chosen >= 0) {
      keep.add(chosen);
      stack.push([start, chosen], [chosen, end]);
    }
  }
  return keep;
}

export function prepareCourse(course, sourceDir) {
  const legs = course.legs.map((leg) => {
    const file = readFileSync(resolve(sourceDir, leg.file), "utf8");
    let input;
    if (leg.file.endsWith(".json")) input = JSON.parse(file);
    else
      input = [
        ...file.matchAll(
          /<(?:trkpt|rtept)\b([^>]*)>([\s\S]*?)<\/(?:trkpt|rtept)>/g,
        ),
      ].map((match) => [
        Number(match[1].match(/\blat="([^"]+)"/)?.[1]),
        Number(match[1].match(/\blon="([^"]+)"/)?.[1]),
        Number(match[2].match(/<ele>([^<]+)<\/ele>/)?.[1]),
      ]);
    if (
      input.length < 2 ||
      input.some((p) => p.length < 3 || !p.slice(0, 3).every(Number.isFinite))
    )
      throw new Error(`${course.id}/${leg.id}: invalid track`);
    if (leg.laps > 1)
      input = Array.from({ length: leg.laps }, (_, i) =>
        i ? input.slice(1) : input,
      ).flat();
    let distance = 0;
    const points = input.map((point, i) => {
      if (i) distance += metres(input[i - 1], point);
      return [...point.slice(0, 3), distance];
    });
    const geometry = points.map((p) => [
      p[1] * 111320 * Math.cos((p[0] * Math.PI) / 180),
      p[0] * 111320,
    ]);
    const profile = points.map((p) => [p[3], p[2]]);
    const retained = new Set([
      ...simplify(geometry, 7),
      ...simplify(profile, 1.5),
    ]);
    return {
      id: leg.id,
      name: leg.name,
      color: leg.color,
      distance: leg.distance,
      source: leg.source,
      ...(leg.laps > 1 ? { laps: leg.laps } : {}),
      points: points
        .filter((_, i) => retained.has(i))
        .map((p) => [
          Number(p[0].toFixed(5)),
          Number(p[1].toFixed(5)),
          Number(p[2].toFixed(1)),
          Math.round(p[3]),
        ]),
    };
  });
  const metadata = Object.fromEntries(
    Object.entries(course).filter(([key]) => !["id", "legs"].includes(key)),
  );
  return { ...metadata, legs };
}
