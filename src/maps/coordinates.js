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
export function mapURL({ latitude, longitude, query, label }) {
  const place =
    Number.isFinite(latitude) && Number.isFinite(longitude)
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
