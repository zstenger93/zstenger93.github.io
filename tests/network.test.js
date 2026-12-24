import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import test from "node:test";
import {
  activeEdges,
  ancestorsOf,
  createNetwork,
  pointOnEdge,
} from "../src/timeline/network.js";
import { commits, GRAPH_END } from "../src/timeline/data.js";
const network = createNetwork();

test("all commits are connected to the life origin through a chronological DAG", () => {
  for (const commit of commits) {
    const ancestry = ancestorsOf(network, commit.id);
    assert.ok(ancestry.nodeIds.has("life:100"), commit.id);
  }
  for (const edge of network.edges) {
    assert.ok(edge.x2 > edge.x1);
    assert.deepEqual(pointOnEdge(edge, 0), { x: edge.x1, y: edge.y1 });
    assert.deepEqual(pointOnEdge(edge, 1), { x: edge.x2, y: edge.y2 });
  }
});
test("one clock splits at forks and all incoming paths meet at the merge boundary", () => {
  const fork = network.nodes.get("buildingcarpenter:450");
  assert.equal(fork.outgoing.length, 2);
  const active = activeEdges(network, 451).map((edge) => edge.id);
  assert.ok(fork.outgoing.every((id) => active.includes(id)));
  const japan = network.nodes.get("life:2360");
  assert.equal(japan.incoming.length, 3);
  for (const id of japan.incoming) {
    const edge = network.byEdge.get(id);
    assert.deepEqual(pointOnEdge(edge, 1), { x: japan.x, y: japan.y });
    assert.ok(!activeEdges(network, 2360).some((item) => item.id === id));
  }
});
test("reverse traces follow parents and exclude descendants and unrelated future jobs", () => {
  const japan = ancestorsOf(network, "japan");
  assert.ok(japan.nodeIds.has(network.commitNodes.get("workshop-open")));
  assert.ok(japan.nodeIds.has(network.commitNodes.get("photography")));
  assert.ok(!japan.nodeIds.has(network.commitNodes.get("germany")));
  assert.ok(!japan.nodeIds.has(network.commitNodes.get("english-club")));
  assert.ok(
    activeEdges(network, 2000, japan.edgeIds).every((edge) =>
      japan.edgeIds.has(edge.id),
    ),
  );
});
test("the heartbeat never invents a workshop rail across the Japan gap", () => {
  const workshop = network.edges.filter((edge) => edge.branch === "workshop");
  assert.ok(workshop.length > 0);
  assert.ok(workshop.every((edge) => edge.x2 <= 2300 || edge.x1 >= 3440));
});

test("the final developing commit is a terminal merge with no outgoing tail", () => {
  const head = network.nodes.get(network.commitNodes.get("still-becoming"));
  assert.equal(head.x, GRAPH_END);
  assert.equal(
    head.incoming.length,
    commits.find((commit) => commit.tag === "HEAD").merges.length + 1,
  );
  assert.equal(head.outgoing.length, 0);
  assert.deepEqual(activeEdges(network, GRAPH_END), []);
  assert.ok(network.edges.every((edge) => edge.x2 <= GRAPH_END));
  for (const branch of [
    "athlete",
    "photography",
    "travel",
    "software",
    "disenginerate",
  ]) {
    const incoming = head.incoming
      .map((id) => network.byEdge.get(id))
      .find(
        (edge) =>
          edge.kind === "merge" &&
          network.nodes.get(edge.from).branch === branch,
      );
    assert.ok(incoming);
    assert.ok(
      network.nodes
        .get(incoming.from)
        .outgoing.every((id) => network.byEdge.get(id).kind === "merge"),
    );
  }
});

test("the athlete fork is an inspectable life commit with two chronological children", () => {
  const node = network.nodes.get(network.commitNodes.get("athlete-start"));
  assert.equal(node.branch, "life");
  assert.equal(node.x, 4840);
  assert.equal(node.incoming.length, 1);
  assert.equal(node.outgoing.length, 2);
  assert.ok(
    node.outgoing
      .map((id) => network.byEdge.get(id))
      .some((edge) => edge.kind === "fork" && edge.branch === "athlete"),
  );
  assert.ok(ancestorsOf(network, "trollinger-marathon").nodeIds.has(node.id));
});

test("cabinetmaking stays connected through a paused structural rail into reopening the workshop", () => {
  const pause = network.nodes.get("cabinetmaker:2300");
  assert.deepEqual(pause.commits, []);
  const paused = network.edges.filter((edge) => edge.paused);
  assert.ok(
    paused.some(
      (edge) =>
        edge.from === "cabinetmaker:2300" && edge.to === "cabinetmaker:3440",
    ),
  );
  const reopening = network.nodes.get(network.commitNodes.get("own-workshop"));
  assert.equal(reopening.incoming.length, 2);
  const parents = reopening.incoming.map((id) =>
    network.nodes.get(network.byEdge.get(id).from),
  );
  assert.ok(parents.some((node) => node.id === "cabinetmaker:3440"));
  assert.ok(parents.some((node) => node.id === "life:3470"));
  assert.equal(
    network.edges.filter(
      (edge) => edge.kind === "fork" && edge.branch === "cabinetmaker",
    ).length,
    1,
  );
  const history = ancestorsOf(network, "own-workshop");
  assert.ok(history.nodeIds.has(network.commitNodes.get("pal-csaba")));
  assert.ok(history.nodeIds.has(network.commitNodes.get("return-from-japan")));
});

test("small edits to the high-school position keep the fork and network valid", () => {
  for (const x of [1100, 1105, 1110]) {
    const script = `
      import assert from "node:assert/strict";
      import { commitPositions } from "./src/timeline/positions.js";
      commitPositions["high-school"] = ${x};
      const { createNetwork } = await import("./src/timeline/network.js");
      const { branchById } = await import("./src/timeline/data.js");
      const network = createNetwork();
      assert.equal(branchById("education").segments[0].join, ${x});
      assert.ok(network.nodes.has(network.commitNodes.get("high-school")));
    `;
    assert.doesNotThrow(() =>
      execFileSync(process.execPath, ["--input-type=module", "-e", script], {
        cwd: new URL("../", import.meta.url),
      }),
    );
  }
});

test("building carpentry joins the 2018 cabinetmaking role instead of ending in a loose rail", () => {
  const node = network.nodes.get(network.commitNodes.get("pal-csaba"));
  assert.equal(node.incoming.length, 2);
  const history = ancestorsOf(network, "pal-csaba");
  assert.ok(history.nodeIds.has(network.commitNodes.get("nagy-es-tarsai")));
  assert.ok(history.nodeIds.has(network.commitNodes.get("buildingcarpentry")));
  const incoming = node.incoming.map((id) => network.byEdge.get(id));
  assert.ok(
    incoming.some(
      (edge) => edge.kind === "merge" && network.nodes.get(edge.from).branch === "buildingcarpenter",
    ),
  );
});
