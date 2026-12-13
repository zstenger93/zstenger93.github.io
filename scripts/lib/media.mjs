import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { resolve, extname } from "node:path";
import { tmpdir } from "node:os";

// Refresh one image in place; adding another image must retain its gallery siblings.
export function upsertPhoto(manifest, id, photo) {
  const existing = [manifest[id] ?? []].flat();
  const index = existing.findIndex((item) => item.src === photo.src);
  if (index < 0) existing.push(photo);
  else existing[index] = photo;
  return { ...manifest, [id]: existing.length === 1 ? existing[0] : existing };
}

export function preparePhoto(photo, { sourceDir, outputDir }) {
  if (!/^[a-z0-9-]+$/.test(photo.name) || !/^[a-z0-9-]+$/.test(photo.folder))
    throw new Error("Image names and folders must be lowercase slugs.");
  if (!photo.id || !photo.alt || !photo.caption)
    throw new Error("Provide id, alt and caption.");
  const scratch = mkdtempSync(resolve(tmpdir(), "portfolio-media-"));
  try {
    let original = resolve(sourceDir, photo.file);
    if (extname(original).toLowerCase() === ".pdf") {
      const rendered = resolve(scratch, "page.png");
      execFileSync(
        "swift",
        [
          "-module-cache-path",
          resolve(tmpdir(), "portfolio-swift-cache"),
          new URL("../render-pdf.swift", import.meta.url).pathname,
          original,
          rendered,
          String(photo.page ?? 1),
        ],
        { stdio: "inherit" },
      );
      original = rendered;
    }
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
    const destination = resolve(outputDir, photo.folder);
    mkdirSync(destination, { recursive: true });
    for (const size of widths) {
      const webp = resolve(destination, `${photo.name}-${size}.webp`);
      // libjpeg handles supplied iPhone JPEGs that macOS sips renders black.
      for (const quality of [92, 88, 84, 80]) {
        execFileSync("cwebp", [
          "-quiet",
          "-q",
          String(quality),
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
          webp,
        ]);
        if (statSync(webp).size < 1024 * 1024) break;
      }
      const lossless = resolve(scratch, "resized.webp"),
        png = resolve(scratch, "resized.png");
      execFileSync("cwebp", [
        "-quiet",
        "-lossless",
        "-resize",
        String(size),
        "0",
        original,
        "-o",
        lossless,
      ]);
      execFileSync("dwebp", [lossless, "-o", png], { stdio: "ignore" });
      const avif = resolve(destination, `${photo.name}-${size}.avif`);
      for (const quality of [80, 76, 72, 68]) {
        execFileSync(
          "avifenc",
          [
            "-q",
            String(quality),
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
            png,
            avif,
          ],
          { stdio: "ignore" },
        );
        if (
          statSync(avif).size < (size === widths[0] ? 110 * 1024 : 1024 * 1024)
        )
          break;
      }
      if (
        statSync(webp).size >= 1024 * 1024 ||
        statSync(avif).size >= (size === widths[0] ? 110 * 1024 : 1024 * 1024)
      )
        throw new Error(
          `Image transfer budget exceeded: ${photo.name}-${size}`,
        );
    }
    const prefix = `/images/${photo.folder}/${photo.name}`;
    return {
      src: `${prefix}-${widths[0]}.webp`,
      srcset: widths
        .map((size) => `${prefix}-${size}.webp ${size}w`)
        .join(", "),
      avifSrcset: widths
        .map((size) => `${prefix}-${size}.avif ${size}w`)
        .join(", "),
      width,
      height,
      alt: photo.alt,
      caption: photo.caption,
      ...(photo.transparent ? { transparent: true } : {}),
    };
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}
