// Run with: node scripts/prepare-race-photos.mjs /path/to/originals
// Requires avifenc, cwebp and macOS sips. Originals stay outside the repository.
import { execFileSync } from "node:child_process";
import { commitPhotos } from "../src/timeline/photos.js";
import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { resolve } from "node:path";
import { tmpdir } from "node:os";

const sourceDir = process.argv[2];
if (!sourceDir)
  throw new Error(
    "Provide the directory containing the three original photos.",
  );
const output = new URL("../public/images/races/", import.meta.url);
mkdirSync(output, { recursive: true });
const photos = [
  {
    id: "ironman-leipzig",
    file: "763740853.JPG",
    name: "leipzig",
    alt: "Zsolt running through the illuminated Ironman 70.3 Leipzig finish area.",
    caption: "Ironman 70.3 Leipzig · August 2026",
  },
  {
    id: "ironman-thun",
    file: "profpic.jpg",
    name: "thun",
    alt: "Zsolt beside the water in Thun, holding his Ironman Switzerland finisher medal.",
    caption: "Ironman Thun · July 2026",
  },
  {
    id: "heartbeat-ultra",
    file: "hbf.jpeg",
    name: "heartbeat",
    alt: "Zsolt smiling after Heartbeat Ultra, wearing his medal and a headlamp.",
    caption: "Heartbeat Ultra · November 2026",
  },
];
// Refresh the races without discarding manually added photos on other commits.
const manifest = Object.fromEntries(
  Object.entries(commitPhotos).filter(
    ([id]) => !photos.some((photo) => photo.id === id),
  ),
);
for (const photo of photos) {
  const original = resolve(sourceDir, photo.file);
  const dimensions = execFileSync(
    "sips",
    ["-g", "pixelWidth", "-g", "pixelHeight", original],
    { encoding: "utf8" },
  );
  const width = Number(dimensions.match(/pixelWidth: (\d+)/)[1]);
  const height = Number(dimensions.match(/pixelHeight: (\d+)/)[1]);
  const widths = [
    ...new Set([480, 960, Math.min(1440, width)].filter((w) => w <= width)),
  ].sort((a, b) => a - b);
  const scratch = mkdtempSync(resolve(tmpdir(), "portfolio-photo-"));
  const variants = widths.map((size) => {
    const filename = `${photo.name}-${size}.webp`;
    const target = new URL(filename, output);
    // High quality chroma resampling; strip metadata (including any GPS data).
    execFileSync("cwebp", [
      "-quiet",
      "-q",
      "92",
      "-m",
      "6",
      "-sharp_yuv",
      "-metadata",
      "none",
      "-resize",
      String(size),
      "0",
      original,
      "-o",
      target.pathname,
    ]);
    const resized = resolve(scratch, `${photo.name}-${size}.png`);
    execFileSync("sips", [
      "--resampleWidth",
      String(size),
      "-s",
      "format",
      "png",
      original,
      "--out",
      resized,
    ]);
    const avif = new URL(`${photo.name}-${size}.avif`, output);
    execFileSync(
      "avifenc",
      [
        "-q",
        "80",
        "-s",
        "6",
        "-j",
        "4",
        "-d",
        "10",
        "-y",
        "444",
        "--ignore-exif",
        "--ignore-xmp",
        resized,
        avif.pathname,
      ],
      { stdio: "ignore" },
    );
    const bytes = statSync(target).size;
    console.log(`${filename}: ${(bytes / 1024).toFixed(1)} KiB`);
    console.log(
      `${photo.name}-${size}.avif: ${(statSync(avif).size / 1024).toFixed(1)} KiB`,
    );
    return {
      avif: `/images/races/${photo.name}-${size}.avif`,
      src: `/images/races/${filename}`,
      width: size,
      height: Math.round((size * height) / width),
    };
  });
  rmSync(scratch, { recursive: true });
  manifest[photo.id] = {
    src: variants[0].src,
    srcset: variants.map((v) => `${v.src} ${v.width}w`).join(", "),
    avifSrcset: variants.map((v) => `${v.avif} ${v.width}w`).join(", "),
    full: variants.at(-1).src,
    width,
    height,
    alt: photo.alt,
    caption: photo.caption,
  };
}
writeFileSync(
  new URL("../src/timeline/photos.js", import.meta.url),
  "// Race photos are refreshed by scripts/prepare-race-photos.mjs. Other entries are maintained here.\n// Photos load only inside an opened detail panel.\nexport const commitPhotos = " +
    JSON.stringify(manifest, null, 2) +
    ";\n",
);
