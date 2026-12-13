import {
  branches,
  branchById,
  branchSegments,
  segmentPath,
  merges,
} from "./data.js";

export const renderedRails = branches.flatMap((branch) =>
  branchSegments(branch).map((segment, index) => ({
    key: `${branch.id}-${index}`,
    branch,
    path: segmentPath(branch, segment),
    paused: Boolean(segment.paused),
    gradient:
      branch.id !== "life" &&
      Boolean(segment.parent) &&
      segment.join > segment.start,
    segment,
  })),
);

export const connectionGradients = [
  ...renderedRails
    .filter((rail) => rail.gradient)
    .map((rail) => ({
      id: `fork-${rail.key}`,
      x1: rail.segment.start,
      y1: 0,
      x2: rail.segment.join,
      y2: 0,
      fromColor: branchById(rail.segment.parent).color,
      toColor: rail.branch.color,
    })),
  ...merges.map((merge) => ({
    id: `merge-${merge.id}`,
    x1: merge.x1,
    y1: 0,
    x2: merge.x2,
    y2: 0,
    fromColor: branchById(merge.from).color,
    toColor: branchById(merge.to).color,
  })),
];

export function gradientId(prefix, id) {
  return `${prefix}-${id.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
}

export function edgeGradient(edge) {
  return {
    id: edge.id,
    x1: edge.fromPoint?.x ?? edge.x1,
    y1: edge.fromPoint?.y ?? 0,
    x2: edge.toPoint?.x ?? edge.x2,
    y2: edge.toPoint?.y ?? 0,
    fromColor: branchById(edge.from.split(":")[0]).color,
    toColor: branchById(edge.to.split(":")[0]).color,
  };
}
export function edgeStroke(edge, prefix) {
  return edge.kind === "fork" || edge.kind === "merge"
    ? `url(#${gradientId(prefix, edge.id)})`
    : edge.color;
}
