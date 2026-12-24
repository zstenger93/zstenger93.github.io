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

function reach(rect, point) {
  return Math.hypot(
    Math.max(rect.left - point.x, 0, point.x - rect.left - rect.width),
    Math.max(rect.top - point.y, 0, point.y - rect.top - rect.height),
  );
}

// The dotted line back to the dot, only for captions that had to move away.
function leaderTo(anchor, rect) {
  const end = {
    x: Math.max(rect.left, Math.min(anchor.x, rect.left + rect.width)),
    y: Math.max(rect.top, Math.min(anchor.y, rect.top + rect.height)),
  };
  return Math.hypot(end.x - anchor.x, end.y - anchor.y) > 25
    ? { a: anchor, b: end }
    : null;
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

// Greedy placement lets early captions box in later ones, so retry with the
// losers placed first and keep the cheapest attempt.
export function placeLabels(items, segments, nodes, width, height) {
  const query = railIndex(segments);
  let order = [...items].sort(
    (a, b) => (b.priority ?? 0) - (a.priority ?? 0) || a.anchor.x - b.anchor.x,
  );
  let best;
  for (let attempt = 0; attempt < 4; attempt++) {
    const result = placeInOrder(order, query, nodes, width, height);
    if (!best || result.total < best.total) best = result;
    if (!result.losers.size) break;
    order = [
      ...order.filter((item) => result.losers.has(item)),
      ...order.filter((item) => !result.losers.has(item)),
    ];
  }
  return best.layouts;
}

function placeInOrder(order, query, nodes, width, height) {
  const placed = [],
    leaders = [],
    layouts = {},
    losers = new Set();
  let total = 0;
  for (const item of order) {
    const { anchor, width: w, height: h } = item;
    const preferred = item.below ? 1 : -1;
    let best,
      bestCost = Infinity;
    const groups = [];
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
        // Penalties only add, so this candidate cannot win.
        if (positionCost >= bestCost) continue;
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
        // A label reads as the nearest dot's; a tie goes to the dot where the text starts.
        const own = reach(rect, anchor);
        const misread = nodes.some((node) => {
          const distance = reach(rect, node);
          return (
            distance < own - 1 ||
            (distance < own + 1 &&
              Math.abs(node.x - rect.left) < Math.abs(anchor.x - rect.left) - 1)
          );
        });
        const stem = leaderTo(anchor, rect);
        const crossed =
          (stem && placed.some((other) => lineIntersectsRect(stem, other, 2))) ||
          leaders.some((leader) => lineIntersectsRect(leader, rect, 2));
        const cost =
          textHits * 100000 +
          nodeHits * 100000 +
          railHits * 10000 +
          (misread ? 2000 : 0) +
          (crossed ? 1500 : 0) +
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
    if (bestCost >= 1000) losers.add(item);
    // Anything touching a rail, dot or caption outweighs every soft penalty combined.
    total += bestCost < 10000 ? bestCost : 1e9;
    const stem = leaderTo(anchor, best);
    const leader = stem && `M ${anchor.x} ${anchor.y} L ${stem.b.x} ${stem.b.y}`;
    layouts[item.id] = { ...best, leader, clear: bestCost < 1000 };
    placed.push(best);
    if (stem) leaders.push(stem);
  }
  return { layouts, losers, total };
}
