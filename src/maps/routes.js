function project(latitude, longitude) {
  const radians = (latitude * Math.PI) / 180;
  return [
    (longitude + 180) / 360,
    (1 - Math.asinh(Math.tan(radians)) / Math.PI) / 2,
  ];
}
const path = (points) =>
  points
    .map(
      (point, index) =>
        `${index ? "L" : "M"}${point.x.toFixed(2)},${point.y.toFixed(2)}`,
    )
    .join(" ");
export function routeView(data, selected, width, height = 240) {
  const legs = data.legs.filter(
    (leg) => selected === "all" || leg.id === selected,
  );
  const projected = legs.map((leg) =>
    leg.points.map((p) => project(p[0], p[1])),
  );
  const all = projected.flat();
  const xs = all.map((p) => p[0]),
    ys = all.map((p) => p[1]);
  const minX = Math.min(...xs),
    maxX = Math.max(...xs),
    minY = Math.min(...ys),
    maxY = Math.max(...ys);
  const zoom = Math.max(
    0,
    Math.min(
      18,
      Math.log2(
        Math.min(
          (width - 24) / (256 * (maxX - minX || 1e-8)),
          (height - 24) / (256 * (maxY - minY || 1e-8)),
        ),
      ),
    ),
  );
  const scale = 256 * 2 ** zoom,
    centerX = (minX + maxX) / 2,
    centerY = (minY + maxY) / 2;
  const location = {
    latitude:
      (Math.atan(Math.sinh(Math.PI * (1 - 2 * centerY))) * 180) / Math.PI,
    longitude: centerX * 360 - 180,
    zoom,
  };
  const elevations = legs.flatMap((leg) => leg.points.map((p) => p[2]));
  const minElevation = Math.floor(Math.min(...elevations) / 10) * 10;
  const maxElevation = Math.max(
    minElevation + 10,
    Math.ceil(Math.max(...elevations) / 10) * 10,
  );
  const totalDistance = legs.reduce((total, leg) => total + leg.distance, 0);
  let offset = 0;
  const views = legs.map((leg, index) => {
    const measured = leg.points.at(-1)[3];
    const mapPoints = projected[index].map(([x, y], i) => ({
      x: (x - centerX) * scale + width / 2,
      y: (y - centerY) * scale + height / 2,
      distance: leg.points[i][3] / measured,
    }));
    const profilePoints = leg.points.map((p) => ({
      x:
        32 +
        ((width - 44) * (offset + (leg.distance * p[3]) / measured)) /
          totalDistance,
      y: 12 + (80 * (maxElevation - p[2])) / (maxElevation - minElevation),
      distance: p[3] / measured,
    }));
    offset += leg.distance;
    return {
      ...leg,
      mapPoints,
      profilePoints,
      mapPath: path(mapPoints),
      profilePath: path(profilePoints),
    };
  });
  return {
    legs: views,
    location,
    minElevation,
    maxElevation,
    totalDistance,
    width,
    height,
  };
}

// Position notes by distance within their own leg, keeping nearby map targets tappable.
export function routeAnnotations(data, view) {
  const placed = [];
  for (const note of data.annotations ?? []) {
    const leg = view.legs.find((leg) => leg.id === note.leg);
    if (!leg) continue;
    const fraction = Math.max(0, Math.min(1, note.km / leg.distance));
    const mapPoint = pointAt(leg.mapPoints, fraction);
    const profilePoint = pointAt(leg.profilePoints, fraction);
    const candidates = [0, -38, 38, -76, 76]
      .flatMap((dx) =>
        [0, -38, 38].map((dy) => ({
          x: Math.max(18, Math.min(view.width - 18, mapPoint.x + dx)),
          y: Math.max(18, Math.min(view.height - 36, mapPoint.y + dy)),
        })),
      )
      .sort(
        (a, b) =>
          Math.hypot(a.x - mapPoint.x, a.y - mapPoint.y) -
          Math.hypot(b.x - mapPoint.x, b.y - mapPoint.y),
      );
    const pin =
      candidates.find((candidate) =>
        placed.every(
          (other) =>
            Math.hypot(candidate.x - other.pin.x, candidate.y - other.pin.y) >=
            36,
        ),
      ) ?? candidates[0];
    placed.push({
      ...note,
      number: (data.annotations ?? []).indexOf(note) + 1,
      fraction,
      color: leg.color,
      legName: leg.name,
      mapPoint,
      profilePoint,
      pin,
    });
  }
  return placed;
}
export function legProgress(progress, id, selected) {
  if (selected !== "all") return progress;
  const windows = { swim: [0, 0.2], bike: [0.2, 0.7], run: [0.7, 1] };
  const [start, end] = windows[id];
  return Math.max(0, Math.min(1, (progress - start) / (end - start)));
}
export function pointAt(points, progress) {
  const end = points.findIndex((point) => point.distance >= progress);
  if (end <= 0) return end === 0 ? points[0] : points.at(-1);
  const a = points[end - 1],
    b = points[end];
  const mix = (progress - a.distance) / (b.distance - a.distance || 1);
  return { x: a.x + (b.x - a.x) * mix, y: a.y + (b.y - a.y) * mix };
}
// Clip a route by travelled distance instead of screen length: hills and map stay synchronised.
export function revealedPath(points, progress) {
  if (progress <= 0) return "";
  if (progress >= 1) return path(points);
  return path([
    ...points.filter((p) => p.distance < progress),
    pointAt(points, progress),
  ]);
}
