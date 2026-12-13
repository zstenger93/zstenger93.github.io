// Download the sources listed in race-routes.json, then: node scripts/prepare-routes.mjs /path/to/downloads
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { prepareCourse } from "./lib/routes.mjs";
if (!process.argv[2]) throw new Error("Supply the source track directory.");
const courses = JSON.parse(
  readFileSync(new URL("./race-routes.json", import.meta.url)),
);
mkdirSync("public/routes", { recursive: true });
for (const course of courses) {
  const data = prepareCourse(course, process.argv[2]);
  writeFileSync(`public/routes/${course.id}.json`, JSON.stringify(data) + "\n");
  console.log(
    `${course.id}: ${data.legs.map((leg) => `${leg.name} ${leg.points.length} points`).join(", ")}`,
  );
}
