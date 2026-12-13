const TILE_SIZE = 256;
export const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const coordinateNumber = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 4,
  maximumFractionDigits: 4,
  useGrouping: false,
});
export function formatCoordinates({ latitude, longitude, approximate }) {
  const formatter = approximate
    ? new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
        useGrouping: false,
      })
    : coordinateNumber;
  return `${formatter.format(Math.abs(latitude))}° ${latitude < 0 ? "S" : "N"} · ${formatter.format(Math.abs(longitude))}° ${longitude < 0 ? "W" : "E"}`;
}
export function mapURL({ latitude, longitude, query, label, regional }) {
  const place =
    !regional && Number.isFinite(latitude) && Number.isFinite(longitude)
      ? `${latitude},${longitude}`
      : (query ?? label);
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
}
// Web Mercator placement, keeping the location at the centre at any card width.
export function mapTiles({ latitude, longitude, zoom = 13 }, width, height) {
  const tileZoom = Math.ceil(zoom);
  const scale = 2 ** tileZoom;
  const tileSize = TILE_SIZE * 2 ** (zoom - tileZoom);
  const radians =
    (Math.max(-85.05112878, Math.min(85.05112878, latitude)) * Math.PI) / 180;
  const centerX = ((longitude + 180) / 360) * scale * tileSize;
  const centerY =
    ((1 - Math.asinh(Math.tan(radians)) / Math.PI) / 2) * scale * tileSize;
  const left = centerX - width / 2,
    top = centerY - height / 2;
  const tiles = [];
  for (
    let x = Math.floor(left / tileSize);
    x <= Math.floor((left + width - 1) / tileSize);
    x++
  ) {
    for (
      let y = Math.floor(top / tileSize);
      y <= Math.floor((top + height - 1) / tileSize);
      y++
    ) {
      if (y < 0 || y >= scale) continue;
      const wrappedX = ((x % scale) + scale) % scale;
      tiles.push({
        key: `${zoom}/${x}/${y}`,
        src: TILE_URL.replace("{z}", tileZoom)
          .replace("{x}", wrappedX)
          .replace("{y}", y),
        size: tileSize,
        left: x * tileSize - left,
        top: y * tileSize - top,
      });
    }
  }
  return tiles;
}

// Fit named travel stops together without implying a route between them.
export function placeMapView(location, width, height) {
  const points = location.points;
  if (!points?.length) return { center: location, pins: [] };
  const projected = points.map((point) => ({
    ...point,
    x: (point.longitude + 180) / 360,
    y:
      (1 - Math.asinh(Math.tan((point.latitude * Math.PI) / 180)) / Math.PI) /
      2,
  }));
  const xs = projected.map((point) => point.x);
  const ys = projected.map((point) => point.y);
  const minX = Math.min(...xs),
    maxX = Math.max(...xs);
  const minY = Math.min(...ys),
    maxY = Math.max(...ys);
  const x = (minX + maxX) / 2,
    y = (minY + maxY) / 2;
  const zoom = Math.max(
    0,
    Math.min(
      14,
      Math.log2(Math.max(1, width - 72) / (256 * Math.max(maxX - minX, 1e-8))),
      Math.log2(Math.max(1, height - 88) / (256 * Math.max(maxY - minY, 1e-8))),
    ),
  );
  const scale = 256 * 2 ** zoom;
  const pins = [];
  for (const point of projected) {
    const anchorLeft = width / 2 + (point.x - x) * scale;
    const anchorTop = height / 2 + (point.y - y) * scale;
    // Offset crowded labels, retaining the real position with a leader line.
    const shifts = [0, 28, -28, 56, -56, 84, -84, 112, -112];
    const candidates = shifts
      .flatMap((dx) => shifts.map((dy) => ({ dx, dy })))
      .sort((a, b) => a.dx ** 2 + a.dy ** 2 - b.dx ** 2 - b.dy ** 2);
    const offset = candidates.find(({ dx, dy }) => {
      const left = anchorLeft + dx,
        top = anchorTop + dy;
      return (
        left >= 35.99 &&
        left <= width - 35.99 &&
        top >= 43.99 &&
        top <= height - 43.99 &&
        pins.every((pin) => Math.hypot(pin.left - left, pin.top - top) >= 27.99)
      );
    }) ?? { dx: 0, dy: 0 };
    pins.push({
      ...point,
      anchorLeft,
      anchorTop,
      left: anchorLeft + offset.dx,
      top: anchorTop + offset.dy,
    });
  }
  return {
    center: {
      longitude: x * 360 - 180,
      latitude: (Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180) / Math.PI,
      zoom,
    },
    pins,
  };
}
