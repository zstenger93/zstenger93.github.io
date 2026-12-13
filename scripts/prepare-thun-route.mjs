// Compatibility entry point: node scripts/prepare-thun-route.mjs /path/to/GPX YYYY-MM-DD
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { prepareCourse } from "./lib/routes.mjs";
const [directory, checked] = process.argv.slice(2);
if (!directory || !/^\d{4}-\d{2}-\d{2}$/.test(checked ?? ""))
  throw new Error("Supply the GPX directory and checked date.");
const course = JSON.parse(
  readFileSync(new URL("./race-routes.json", import.meta.url)),
).find((course) => course.id === "thun");
const data = prepareCourse({ ...course, checked }, directory);
mkdirSync("public/routes", { recursive: true });
writeFileSync("public/routes/thun.json", JSON.stringify(data) + "\n");
console.log("Prepared Thun course.");
