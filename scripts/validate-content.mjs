import { existsSync } from "node:fs";
import { branches, commits, merges } from "../src/timeline/data.js";
import { commitPositions as positions } from "../src/timeline/positions.js";
import { stories } from "../src/timeline/stories.js";
import { commitPhotos as photos } from "../src/timeline/photos.js";
import { validateContent } from "./lib/validate-content.mjs";
import { commitPlaces as places } from "../src/timeline/places.js";
import { races } from "../src/timeline/races.js";
import { commitVideos as videos } from "../src/timeline/videos.js";
const errors = validateContent(
  { branches, commits, merges, stories, photos, videos, positions, places, races },
  (src) => existsSync(new URL(`../public${src}`, import.meta.url)),
);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else
  console.log(
    `Content valid: ${commits.length} commits, ${branches.length} branches, ${Object.keys(photos).length} image galleries.`,
  );
