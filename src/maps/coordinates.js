const TILE_SIZE = 256;
export const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const coordinateNumber = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 4,
  maximumFractionDigits: 4,
  useGrouping: false,
});
export function formatCoordinates({ latitude, longitude }) {
  return `${coordinateNumber.format(Math.abs(latitude))}° ${latitude < 0 ? "S" : "N"} · ${coordinateNumber.format(Math.abs(longitude))}° ${longitude < 0 ? "W" : "E"}`;
}
export function mapURL({ latitude, longitude, zoom = 13 }) {
  return `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=${zoom}/${latitude}/${longitude}`;
}
// Web Mercator placement, keeping the location at the centre at any card width.
export function mapTiles({ latitude, longitude, zoom = 13 }, width, height) {
  const scale = 2 ** zoom;
  const radians =
    (Math.max(-85.05112878, Math.min(85.05112878, latitude)) * Math.PI) / 180;
  const centerX = ((longitude + 180) / 360) * scale * TILE_SIZE;
  const centerY =
    ((1 - Math.asinh(Math.tan(radians)) / Math.PI) / 2) * scale * TILE_SIZE;
  const left = centerX - width / 2,
    top = centerY - height / 2;
  const tiles = [];
  for (
    let x = Math.floor(left / TILE_SIZE);
    x <= Math.floor((left + width - 1) / TILE_SIZE);
    x++
  ) {
    for (
      let y = Math.floor(top / TILE_SIZE);
      y <= Math.floor((top + height - 1) / TILE_SIZE);
      y++
    ) {
      if (y < 0 || y >= scale) continue;
      const wrappedX = ((x % scale) + scale) % scale;
      tiles.push({
        key: `${zoom}/${x}/${y}`,
        src: TILE_URL.replace("{z}", zoom)
          .replace("{x}", wrappedX)
          .replace("{y}", y),
        left: x * TILE_SIZE - left,
        top: y * TILE_SIZE - top,
      });
    }
  }
  return tiles;
}
