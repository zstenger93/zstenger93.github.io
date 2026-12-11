import { branches, branchById, GRAPH_END } from "./data.js";
import { technologiesFor } from "./technologies.js";

export const LOG_RAIL_WIDTH = 102;
const laneYs = [...new Set(branches.map((branch) => branch.y))].sort(
  (a, b) => a - b,
);
const lane = (branch) => 14 + laneYs.indexOf(branchById(branch).y) * 8;

// A second projection of the same network: newest commits first, with real forks
// and merges retained. Each commit gets a readable row rather than a time-scale pixel.
export function compactLayout(
  network,
  commits,
  collapsed = new Set(),
  filter = "all",
  measuredHeights = {},
) {
  const events = commits
    .filter((commit) => filter === "all" || commit.branch === filter)
    .sort((a, b) => b.x - a.x);
  const years = [...new Set(events.map((commit) => commit.year))].sort(
    (a, b) => b - a,
  );
  const rows = [],
    headers = [],
    anchors = [],
    points = new Map();
  let top = 0;
  for (const year of years) {
    const group = events.filter((commit) => commit.year === year);
    const folded = collapsed.has(year);
    const header = { year, top, count: group.length, folded };
    headers.push(header);
    top += 42;
    for (const commit of group) {
      const minimumHeight =
        commit.branch === "software" && technologiesFor(commit).length
          ? 116
          : commit.showLabel === false
            ? 70
            : 92;
      const height = Math.max(minimumHeight, measuredHeights[commit.id] ?? 0);
      const y = folded ? header.top + 21 : top + height / 2;
      points.set(network.commitNodes.get(commit.id), {
        x: lane(commit.branch),
        y,
      });
      anchors.push({ x: commit.x, y });
      if (!folded) {
        rows.push({ commit, top, height, y });
        top += height;
      }
    }
  }
  // Simultaneous commits occupy separate rows. Synthetic fork/merge endpoints
  // must sit between whole row groups, never inside a neighbouring event's row.
  const groups = [...new Set(anchors.map((anchor) => anchor.x))]
    .sort((a, b) => a - b)
    .map((x) => {
      const ys = anchors
        .filter((anchor) => anchor.x === x)
        .map((anchor) => anchor.y);
      return { x, min: Math.min(...ys), max: Math.max(...ys) };
    });
  function timeY(x) {
    if (!groups.length) return 0;
    if (x < groups[0].x) return groups[0].max;
    for (let i = 0; i < groups.length; i++) {
      const current = groups[i];
      if (x === current.x) return (current.min + current.max) / 2;
      if (x < current.x) {
        const previous = groups[i - 1];
        return (
          previous.min +
          ((current.max - previous.min) * (x - previous.x)) /
            (current.x - previous.x)
        );
      }
    }
    return groups.at(-1).min;
  }
  for (const node of network.nodes.values())
    if (!points.has(node.id))
      points.set(node.id, { x: lane(node.branch), y: timeY(node.x) });
  const min = events.at(-1)?.x ?? 0,
    max = events[0]?.x ?? GRAPH_END;
  const edges = network.edges
    .filter(
      (edge) =>
        edge.x2 >= min &&
        edge.x1 <= max &&
        (filter === "all" || edge.branch === filter),
    )
    .map((edge) => {
      const from = points.get(edge.from),
        to = points.get(edge.to),
        middle = (from.y + to.y) / 2;
      return {
        ...edge,
        fromPoint: from,
        toPoint: to,
        path: `M ${from.x} ${from.y} C ${from.x} ${middle}, ${to.x} ${middle}, ${to.x} ${to.y}`,
      };
    })
    .filter((edge) => edge.fromPoint.y !== edge.toPoint.y);
  return { rows, headers, points, edges, height: top + 24, timeY };
}

export function compactPulse(edge, x) {
  const t = Math.max(0, Math.min(1, (x - edge.x1) / (edge.x2 - edge.x1))),
    s = 1 - t;
  const a = edge.fromPoint,
    d = edge.toPoint,
    middle = (a.y + d.y) / 2;
  return {
    x:
      s * s * s * a.x +
      3 * s * s * t * a.x +
      3 * s * t * t * d.x +
      t * t * t * d.x,
    y:
      s * s * s * a.y +
      3 * s * s * t * middle +
      3 * s * t * t * middle +
      t * t * t * d.y,
  };
}
