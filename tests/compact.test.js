import assert from "node:assert/strict";
import test from "node:test";
import { commits } from "../src/timeline/data.js";
import { createNetwork } from "../src/timeline/network.js";
import {
  compactLayout,
  compactPulse,
  LOG_RAIL_WIDTH,
} from "../src/timeline/compact.js";
const network = createNetwork();
test("compact rows retain every commit, newest first, and project real network endpoints into narrow lanes", () => {
  const layout = compactLayout(network, commits);
  assert.equal(layout.rows.length, commits.length);
  assert.equal(layout.rows[0].commit.id, "still-becoming");
  assert.equal(layout.rows.at(-1).commit.id, "hello-world");
  for (const row of layout.rows) assert.ok(row.height >= 70);
  assert.equal(layout.edges.length, network.edges.length);
  for (const edge of layout.edges) {
    assert.ok(edge.fromPoint.y > edge.toPoint.y, edge.id);
    for (const point of [edge.fromPoint, edge.toPoint])
      assert.ok(
        point.x > 0 && point.x < LOG_RAIL_WIDTH && Number.isFinite(point.y),
      );
    assert.deepEqual(compactPulse(edge, edge.x1), edge.fromPoint);
    assert.deepEqual(compactPulse(edge, edge.x2), edge.toPoint);
  }
});
test("folding years condenses rows while retaining cross-year connections, and branch filtering uses the same data", () => {
  const full = compactLayout(network, commits);
  const folded = compactLayout(network, commits, new Set([2026]));
  assert.ok(folded.height < full.height);
  assert.ok(folded.rows.every((row) => row.commit.year !== 2026));
  assert.ok(folded.headers.find((header) => header.year === 2026).folded);
  assert.ok(folded.edges.every((edge) => !edge.path.includes("NaN")));
  const software = compactLayout(network, commits, new Set(), "software");
  assert.equal(
    software.rows.length,
    commits.filter((commit) => commit.branch === "software").length,
  );
  assert.ok(software.rows.every((row) => row.commit.branch === "software"));
});
