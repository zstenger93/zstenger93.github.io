import {
  branches,
  branchById,
  branchSegments,
  commits,
  GRAPH_END,
  segmentPath,
  mergePath,
  merges,
} from "./data.js";

export const HEARTBEAT_TRAVEL = 14000;
export const HEARTBEAT_REST = 1600;
const key = (branch, x) => `${branch}:${x}`;

// Split the real rails at every commit, fork and merge. All edges share one
// chronological clock, so a fork's children reach a merge at the same instant.
export function createNetwork() {
  const nodes = new Map();
  const edges = [];
  const rails = branches.flatMap((branch) =>
    (branch.id === "life"
      ? [{ start: 100, join: 100, end: GRAPH_END, parent: null }]
      : branchSegments(branch)
    ).map((segment, index) => ({
      branch,
      segment,
      index,
      points: new Set([segment.join, segment.end]),
    })),
  );
  function point(branch, x) {
    const rail = rails.find(
      (rail) =>
        rail.branch.id === branch &&
        x >= rail.segment.join &&
        x <= rail.segment.end,
    );
    if (!rail) throw new Error(`Missing rail at ${branch}:${x}`);
    rail.points.add(x);
    const id = key(branch, x);
    if (!nodes.has(id))
      nodes.set(id, {
        id,
        branch,
        x,
        y: branchById(branch).y,
        commits: [],
        incoming: [],
        outgoing: [],
      });
    return id;
  }
  function edge(from, to, path, color, kind, paused = false) {
    const source = nodes.get(from),
      target = nodes.get(to);
    const id = `${kind}:${from}>${to}`;
    const item = {
      id,
      from,
      to,
      x1: source.x,
      x2: target.x,
      y1: source.y,
      y2: target.y,
      branch: target.branch,
      color,
      kind,
      paused,
      path,
    };
    if (item.x2 <= item.x1) throw new Error(`Non-chronological edge ${id}`);
    edges.push(item);
    source.outgoing.push(id);
    target.incoming.push(id);
  }
  for (const rail of rails) {
    point(rail.branch.id, rail.segment.join);
    point(rail.branch.id, rail.segment.end);
    if (rail.segment.parent) point(rail.segment.parent, rail.segment.start);
  }
  for (const commit of commits)
    nodes.get(point(commit.branch, commit.x)).commits.push(commit.id);
  for (const merge of merges) {
    point(merge.from, merge.x1);
    point(merge.to, merge.x2);
  }
  for (const { branch, segment, index, points } of rails) {
    const positions = [...points].sort((a, b) => a - b);
    for (let i = 1; i < positions.length; i++) {
      const from = point(branch.id, positions[i - 1]),
        to = point(branch.id, positions[i]);
      edge(
        from,
        to,
        `M ${positions[i - 1]} ${branch.y} H ${positions[i]}`,
        branch.color,
        `rail-${index}`,
        Boolean(segment.paused),
      );
    }
    if (segment.parent) {
      // A fork edge is just the curved prefix of the displayed segment.
      const curve = segmentPath(branch, segment).split(" H ")[0];
      edge(
        key(segment.parent, segment.start),
        key(branch.id, segment.join),
        curve,
        branch.color,
        "fork",
      );
    }
  }
  for (const merge of merges)
    edge(
      key(merge.from, merge.x1),
      key(merge.to, merge.x2),
      mergePath(merge),
      branchById(merge.from).color,
      "merge",
    );
  const byEdge = new Map(edges.map((edge) => [edge.id, edge]));
  return {
    nodes,
    edges,
    byEdge,
    commitNodes: new Map(
      commits.map((commit) => [commit.id, key(commit.branch, commit.x)]),
    ),
  };
}

export function ancestorsOf(network, commitId) {
  const nodeIds = new Set(),
    edgeIds = new Set();
  const visit = (id) => {
    if (!id || nodeIds.has(id)) return;
    nodeIds.add(id);
    for (const edgeId of network.nodes.get(id).incoming) {
      edgeIds.add(edgeId);
      visit(network.byEdge.get(edgeId).from);
    }
  };
  visit(network.commitNodes.get(commitId));
  return { nodeIds, edgeIds };
}

export function pointOnEdge(edge, fraction) {
  const t = Math.max(0, Math.min(1, fraction));
  if (edge.y1 === edge.y2)
    return { x: edge.x1 + (edge.x2 - edge.x1) * t, y: edge.y1 };
  const mid = (edge.x1 + edge.x2) / 2,
    u = 1 - t;
  return {
    x:
      u ** 3 * edge.x1 +
      3 * u ** 2 * t * mid +
      3 * u * t ** 2 * mid +
      t ** 3 * edge.x2,
    y:
      u ** 3 * edge.y1 +
      3 * u ** 2 * t * edge.y1 +
      3 * u * t ** 2 * edge.y2 +
      t ** 3 * edge.y2,
  };
}
export function activeEdges(network, x, allowed) {
  return network.edges.filter(
    (edge) => x >= edge.x1 && x < edge.x2 && (!allowed || allowed.has(edge.id)),
  );
}
