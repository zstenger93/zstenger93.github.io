import { pointOnEdge } from "./network.js";

export function overlaps(a, b, padding = 0) {
  return (
    a.left < b.left + b.width + padding &&
    a.left + a.width + padding > b.left &&
    a.top < b.top + b.height + padding &&
    a.top + a.height + padding > b.top
  );
}

// Liang–Barsky clipping: actual segment/rectangle intersections, including curves
// sampled below, rather than a path's huge bounding box.
export function lineIntersectsRect(segment, rect, padding = 0) {
  const left = rect.left - padding,
    right = rect.left + rect.width + padding;
  const top = rect.top - padding,
    bottom = rect.top + rect.height + padding;
  let first = 0,
    last = 1;
  const dx = segment.b.x - segment.a.x,
    dy = segment.b.y - segment.a.y;
  for (const [p, q] of [
    [-dx, segment.a.x - left],
    [dx, right - segment.a.x],
    [-dy, segment.a.y - top],
    [dy, bottom - segment.a.y],
  ]) {
    if (p === 0) {
      if (q < 0) return false;
      continue;
    }
    const ratio = q / p;
    if (p < 0) first = Math.max(first, ratio);
    else last = Math.min(last, ratio);
    if (first > last) return false;
  }
  return true;
}

export function sampleRails(edges, scaleX, scaleY) {
  const segments = [];
  for (const edge of edges) {
    const count = Math.max(
      1,
      Math.ceil(
        (Math.abs(edge.x2 - edge.x1) * scaleX +
          Math.abs(edge.y2 - edge.y1) * scaleY) /
          8,
      ),
    );
    let previous;
    for (let i = 0; i <= count; i++) {
      const point = pointOnEdge(edge, i / count);
      const next = { x: point.x * scaleX, y: point.y * scaleY };
      if (previous) segments.push({ a: previous, b: next });
      previous = next;
    }
  }
  return segments;
}

function railIndex(segments) {
  const cells = new Map(),
    cellSize = 64;
  for (const segment of segments) {
    for (
      let x = Math.floor(Math.min(segment.a.x, segment.b.x) / cellSize);
      x <= Math.floor(Math.max(segment.a.x, segment.b.x) / cellSize);
      x++
    ) {
      for (
        let y = Math.floor(Math.min(segment.a.y, segment.b.y) / cellSize);
        y <= Math.floor(Math.max(segment.a.y, segment.b.y) / cellSize);
        y++
      ) {
        const key = `${x},${y}`;
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(segment);
      }
    }
  }
  return (rect) => {
    const result = new Set();
    for (
      let x = Math.floor((rect.left - 4) / cellSize);
      x <= Math.floor((rect.left + rect.width + 4) / cellSize);
      x++
    ) {
      for (
        let y = Math.floor((rect.top - 4) / cellSize);
        y <= Math.floor((rect.top + rect.height + 4) / cellSize);
        y++
      ) {
        for (const segment of cells.get(`${x},${y}`) ?? []) result.add(segment);
      }
    }
    return [...result];
  };
}

export function placeLabels(items, segments, nodes, width, height) {
  const query = railIndex(segments),
    placed = [],
    layouts = {};
  const ordered = [...items].sort(
    (a, b) => (b.priority ?? 0) - (a.priority ?? 0) || a.anchor.x - b.anchor.x,
  );
  for (const item of ordered) {
    const { anchor, width: w, height: h } = item;
    const preferred = item.below ? 1 : -1;
    let best,
      bestCost = Infinity;
    const groups = [];
    if (item.placement === "below")
      groups.push([
        {
          left: anchor.x - w / 2,
          top: anchor.y + 10,
          width: w,
          height: h,
          positionCost: 10,
        },
      ]);
    if (item.placement === "above-right") {
      for (const distance of [12, 22, 36, 54, 78, 108])
        groups.push([
          {
            left: anchor.x + 12,
            top: anchor.y - h - distance,
            width: w,
            height: h,
            positionCost: distance + 2,
          },
        ]);
    }
    if (item.placement === "right")
      groups.push([
        {
          left: anchor.x + 16,
          top: anchor.y - h / 2,
          width: w,
          height: h,
          positionCost: 16,
        },
      ]);
    if (item.placement === "above")
      groups.push([
        {
          left: anchor.x - w / 2,
          top: anchor.y - h - 10,
          width: w,
          height: h,
          positionCost: 12,
        },
      ]);
    for (const distance of [10, 12, 16, 22, 28, 36, 44, 54, 66, 78, 92, 108]) {
      const candidates = [];
      for (const side of [preferred, -preferred]) {
        for (const dx of [
          0,
          10,
          -w,
          -w - 10,
          -w / 2,
          28,
          -w - 28,
          68,
          -w - 68,
          120,
          -w - 120,
          160,
          -w - 160,
          200,
          -w - 200,
        ]) {
          candidates.push({
            left: anchor.x + dx,
            top: side > 0 ? anchor.y + distance : anchor.y - distance - h,
            width: w,
            height: h,
            positionCost:
              distance + Math.abs(dx) * 0.15 + (side === preferred ? 0 : 7),
          });
        }
      }
      groups.push(candidates);
    }
    for (const candidates of groups) {
      for (const { positionCost, ...rect } of candidates) {
        if (
          rect.left < 8 ||
          rect.left + w > width - 8 ||
          rect.top < 6 ||
          rect.top + h > height - 33
        )
          continue;
        const textHits = placed.filter((other) =>
          overlaps(rect, other, 7),
        ).length;
        const railHits = query(rect).filter((segment) =>
          lineIntersectsRect(segment, rect, 4),
        ).length;
        const nodeHits = nodes.filter(
          (node) =>
            node.x >= rect.left - 8 &&
            node.x <= rect.left + w + 8 &&
            node.y >= rect.top - 8 &&
            node.y <= rect.top + h + 8,
        ).length;
        const cost =
          textHits * 100000 +
          nodeHits * 100000 +
          railHits * 10000 +
          positionCost;
        if (cost < bestCost) {
          best = rect;
          bestCost = cost;
        }
      }
      // A preferred side still has to clear labels, nodes and the real curves.
      if (bestCost < 1000) break;
    }
    if (!best)
      best = {
        left: Math.max(8, Math.min(anchor.x, width - w - 8)),
        top: Math.max(6, anchor.y - h - 12),
        width: w,
        height: h,
      };
    const endpoint = {
      x: Math.max(best.left, Math.min(anchor.x, best.left + w)),
      y: Math.max(best.top, Math.min(anchor.y, best.top + h)),
    };
    const distance = Math.hypot(endpoint.x - anchor.x, endpoint.y - anchor.y);
    const leader =
      distance > 25
        ? `M ${anchor.x} ${anchor.y} L ${endpoint.x} ${endpoint.y}`
        : null;
    layouts[item.id] = { ...best, leader, clear: bestCost < 1000 };
    placed.push(best);
  }
  return layouts;
}
