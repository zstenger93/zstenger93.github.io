// node scripts/prepare-media.mjs /path/to/manifest.json
import { readFileSync, writeFileSync, renameSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { preparePhoto, upsertPhoto } from "./lib/media.mjs";

export function prepareMedia(photos, sourceDir) {
  const root = new URL("../", import.meta.url).pathname;
  const manifestFile = resolve(root, "src/timeline/photos.js");
  return import(`${pathToFileURL(manifestFile)}?refresh=${Date.now()}`).then(
    ({ commitPhotos }) => {
      let manifest = commitPhotos;
      for (const photo of photos) {
        manifest = upsertPhoto(
          manifest,
          photo.id,
          preparePhoto(photo, {
            sourceDir,
            outputDir: resolve(root, "public/images"),
          }),
        );
        console.log(`Prepared ${photo.name}`);
      }
      const temporary = `${manifestFile}.tmp`;
      writeFileSync(
        temporary,
        "// Responsive images; maintained here or refreshed with scripts/prepare-media.mjs.\n// Photos load only inside an opened detail panel.\nexport const commitPhotos = " +
          JSON.stringify(manifest, null, 2) +
          ";\n",
      );
      renameSync(temporary, manifestFile);
    },
  );
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  if (!process.argv[2]) throw new Error("Supply a JSON image manifest.");
  const manifestPath = resolve(process.argv[2]);
  const config = JSON.parse(readFileSync(manifestPath, "utf8"));
  await prepareMedia(
    config.photos,
    resolve(dirname(manifestPath), config.sourceDir ?? "."),
  );
}
