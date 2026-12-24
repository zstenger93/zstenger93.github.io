import assert from "node:assert/strict";
import test from "node:test";
import {
  branches,
  branchById,
  branchSegments,
  branchPath,
  commits,
  GRAPH_WIDTH,
  GRAPH_HEIGHT,
  GRAPH_END,
  INTRO_DURATION,
  mergePath,
  merges,
  revealAt,
  years,
} from "../src/timeline/data.js";
import {
  GRAPH_OVERLAP_DURATION,
  LAYOUT_DURATION,
  TERMINAL_COMMAND,
  TERMINAL_DURATION,
  TERMINAL_OUTPUT,
  typedCommand,
} from "../src/timeline/intro.js";

const commitById = (id) => commits.find((commit) => commit.id === id);

test("timeline begins in 1993 and keeps distinct life, craft, school, work, and athlete branches", () => {
  assert.equal(commits[0].year, 1993);
  assert.equal(commits[0].branch, "life");
  assert.equal(commits[0].title, "git pushed to the life branch");
  assert.equal(commits[0].subject, "git pushed to the life branch");
  assert.equal(branches.length, 13);
  assert.equal(new Set(branches.map(({ id }) => id)).size, branches.length);
  assert.equal(new Set(commits.map(({ id }) => id)).size, commits.length);
});

test("every commit lies on a real rail, including branches with finite or interrupted periods", () => {
  for (const commit of commits) {
    const branch = branchById(commit.branch);
    assert.ok(branch, commit.id);
    assert.ok(commit.x >= branch.start && commit.x < GRAPH_WIDTH, commit.id);
    assert.ok(branch.y > 0 && branch.y < GRAPH_HEIGHT);
    if (branch.id !== "life")
      assert.ok(
        branchSegments(branch).some(
          ({ join, end }) => commit.x >= join && commit.x <= end,
        ),
        commit.id,
      );
    assert.ok(revealAt(commit.x) < INTRO_DURATION, commit.id);
  }
  assert.deepEqual(
    years.map(({ x }) => x),
    years.map(({ x }) => x).sort((a, b) => a - b),
  );
});

test("workshop has an actual break during Japan and merges into both moves", () => {
  const segments = branchSegments(branchById("workshop"));
  assert.equal(segments.length, 2);
  assert.ok(segments[0].end < segments[1].start);
  assert.equal(
    (branchPath(branchById("workshop")).match(/M /g) ?? []).length,
    2,
  );
  assert.equal(commitById("workshop-open").year, 2010);
  assert.equal(commitById("own-workshop").date, "Sept 2021");
  assert.ok(commitById("japan").merges.includes("workshop"));
  assert.ok(commitById("germany").merges.includes("workshop"));
});

test("corrected qualifications and Japan roles retain the supplied dates, including overlapping jobs", () => {
  assert.equal(commitById("buildingcarpentry").year, 2012);
  assert.equal(commitById("cabinetmaking").year, 2013);
  assert.equal(commitById("high-school").date, "2013–2015");
  assert.equal(commitById("peace-house").date, "Feb–Apr 2020");
  assert.equal(commitById("downtown-kyoto").date, "Mar–May 2020");
  assert.equal(commitById("english-club").date, "June–July 2020");
  assert.equal(commitById("evergreen-hostel").date, "Aug 2020 – Aug 2021");
});

test("seven selected races appear in chronological order without inventing exact dates or results", () => {
  const races = commits.filter(
    (commit) => commit.branch === "athlete" && commit.showLabel !== false,
  );
  assert.deepEqual(
    races.map(({ date }) => date),
    [
      "May 2025",
      "Sept 2025",
      "Oct 2025",
      "Mar 2026",
      "July 2026",
      "Aug 2026",
      "Nov 2026",
    ],
  );
  assert.deepEqual(
    races.map(({ tag }) => tag),
    [
      "marathon",
      "triathlon",
      "marathon",
      "marathon",
      "triathlon",
      "triathlon",
      "ultra",
    ],
  );
  assert.deepEqual(
    races.map(({ x }) => x),
    races.map(({ x }) => x).sort((a, b) => a - b),
  );
});

test("each merge connects a real source rail to an actual merge commit", () => {
  for (const merge of merges) {
    const target = commits.find(
      (commit) => commit.x === merge.x2 && commit.branch === merge.to,
    );
    assert.ok(target, merge.id);
    assert.ok(target.merges.includes(merge.from), merge.id);
    assert.ok(
      branchSegments(branchById(merge.from)).some(
        ({ join, end }) => merge.x1 >= join && merge.x1 <= end,
      ),
      merge.id,
    );
    assert.ok(merge.x1 < merge.x2, merge.id);
    assert.ok(!mergePath(merge).includes("undefined"));
  }
  for (const branch of branches)
    assert.ok(!branchPath(branch).includes("undefined"));
});

test("terminal holds longer, the graph draws for six seconds, and layout has a separate reveal", () => {
  assert.equal(typedCommand(0), "");
  assert.equal(typedCommand(TERMINAL_OUTPUT[0].at), TERMINAL_COMMAND);
  assert.match(TERMINAL_OUTPUT.at(-1).text, /\[new branch\].*life -> life/);
  assert.ok(TERMINAL_DURATION >= 5400 && TERMINAL_DURATION <= 6400);
  assert.ok(TERMINAL_OUTPUT.at(-1).at < TERMINAL_DURATION - 1000);
  assert.ok(INTRO_DURATION >= 5000);
  assert.ok(revealAt(GRAPH_END) > 5000);
  assert.ok(GRAPH_OVERLAP_DURATION >= 1000 && LAYOUT_DURATION >= 1000);
});

test("professional branches stop with the actual roles and workshop is cabinetmaking", () => {
  assert.equal(commitById("nagy-es-tarsai").branch, "buildingcarpenter");
  assert.match(commitById("nagy-es-tarsai").summary, /building carpenter/);
  assert.match(commitById("burjan-butor").summary, /cabinetmaker/);
  assert.match(commitById("pal-csaba").summary, /cabinetmaker/);
  assert.match(commitById("workshop-open").summary, /cabinetmaker/);
  assert.match(commitById("own-workshop").summary, /cabinetmaker/);
  assert.equal(
    branchSegments(branchById("buildingcarpenter")).at(-1).end,
    merges.find((merge) => merge.id === "buildingcarpenter-cabinetmaker").x1,
  );
  assert.ok(commitById("pal-csaba").merges.includes("buildingcarpenter"));
  assert.equal(
    merges.find((merge) => merge.id === "buildingcarpenter-cabinetmaker").x2,
    commitById("pal-csaba").x,
  );
  assert.ok(!commits.some((commit) => commit.id === "buildingcarpentry-end"));
  assert.equal(
    branchSegments(branchById("cabinetmaker")).at(-1).end,
    merges.find((merge) => merge.id === "cabinetmaker-workshop").x1,
  );
  assert.equal(commitById("cabinetmaking-end").date, "October 2022");
  assert.ok(
    branchSegments(branchById("buildingcarpenter")).at(-1).end < GRAPH_END,
  );
  assert.ok(branchSegments(branchById("cabinetmaker")).at(-1).end < GRAPH_END);
});

test("athletics sits above the other three lower tracks and the six minor races are unlabelled", () => {
  const athlete = branchById("athlete");
  for (const id of ["hospitality", "teaching", "software"])
    assert.ok(athlete.y < branchById(id).y);
  assert.ok(athlete.y < branchById("life").y);
  assert.ok(athlete.y < branchById("photography").y);
  const quiet = commits.filter(
    (commit) => commit.branch === "athlete" && commit.showLabel === false,
  );
  assert.equal(quiet.length, 6);
  assert.equal(
    quiet.find((commit) => commit.id === "kraichgau-5150").date,
    "May 2026",
  );
  const races = commits.filter((commit) => commit.branch === "athlete");
  assert.deepEqual(
    races.map((commit) => commit.x),
    races.map((commit) => commit.x).sort((a, b) => a - b),
  );
});

test("completed rails stop where their merge curves begin and life ends at HEAD", () => {
  const head = commitById("still-becoming");
  assert.equal(GRAPH_END, head.x);
  assert.deepEqual(
    new Set(head.merges),
    new Set(["athlete", "photography", "travel", "software", "disenginerate"]),
  );
  for (const merge of merges.filter((merge) => !merge.continuing)) {
    const segments = branchSegments(branchById(merge.from));
    assert.ok(
      segments.some((segment) => segment.end === merge.x1),
      merge.id,
    );
    assert.ok(
      !segments.some(
        (segment) => segment.join <= merge.x1 && segment.end > merge.x1,
      ),
      merge.id,
    );
  }
  for (const id of head.merges)
    assert.ok(
      merges.some(
        (merge) =>
          merge.from === id && merge.to === "life" && merge.x2 === head.x,
      ),
    );
});
test("travel starts around 2013, closes into the 2018 camera merge, and cabinetmaking has a quiet break", () => {
  const travel = commitById("first-travels");
  assert.equal(travel.date, "2013");
  assert.equal(travel.showLabel, false);
  assert.equal(travel.branch, "travel");
  assert.ok(commitById("photography").merges.includes("travel"));
  assert.equal(branchSegments(branchById("travel"))[0].end, 1730);
  assert.equal(commitById("cabinetmaking-pause"), undefined);
  const paused = branchSegments(branchById("cabinetmaker")).find(
    (segment) => segment.paused,
  );
  assert.equal(paused.start, 2300);
  assert.equal(paused.end, 3440);
  assert.equal(paused.parent, null);
  assert.equal(commitById("cabinetmaking-end").branch, "workshop");
  assert.equal(commitById("workshop-germany"), undefined);
});

test("travel preserves supplied years, repeat visits and the backpacking route without graph captions", () => {
  const trips = commits.filter((commit) => commit.branch === "travel");
  assert.deepEqual(
    trips.map(({ title, date }) => [title, date]),
    [
      ["Greece", "2013"],
      ["Spain", "2014"],
      ["Andorra", "2014"],
      ["Monaco", "2014"],
      ["Austria", "2015"],
      ["Germany", "2016"],
      ["Italy", "2017"],
      ["Croatia", "2018"],
      ["Slovenia", "2018"],
      ["Norway", "2018"],
      ["Morocco", "2019"],
      ["Slovakia", "2019"],
      ["Jordan", "2019"],
      ["Israel", "2019"],
      ["Egypt", "2019"],
      ["Japan", "2020–2021"],
      ["Morocco", "2024"],
      ["Portugal", "2024"],
      ["France", "2024"],
      ["Hungary", "October 2025"],
      ["Vatican City", "2026"],
      ["Switzerland", "2026"],
      ["France", "2026"],
    ],
  );
  assert.ok(trips.every((trip) => trip.showLabel === false));
  assert.match(
    commitById("travel-jordan").summary,
    /Amman, Petra, Wadi Rum, Aqaba and the Dead Sea/,
  );
  const resumed = branchSegments(branchById("travel"))[1];
  assert.equal(resumed.parent, "photography");
  assert.equal(resumed.start, commitById("photography").x);
});

test("software projects distinguish ongoing engine development, photography portfolio and tutorial", () => {
  const engine = commitById("vulkan-engine");
  assert.equal(engine.title, "Disenginerate");
  assert.equal(engine.branch, "disenginerate");
  assert.equal(
    branchSegments(branchById("disenginerate"))[0].parent,
    "software",
  );
  assert.ok(branchById("disenginerate").y < branchById("software").y);
  assert.equal(engine.year, 2024);
  assert.equal(commits.filter((c) => c.title === "Disenginerate").length, 1);
  assert.equal(commitById("wanderlustontheroad").date, "2025");
  assert.match(
    commitById("wanderlustontheroad").summary,
    /photography portfolio/,
  );
  for (const id of ["mapit", "paincave", "vulkan-from-scratch"]) {
    assert.equal(commitById(id).date, "2026");
    assert.equal(commitById(id).branch, "software");
  }
  assert.equal(commitById("vulkan-from-scratch").tag, "tutorial");
});

test("the final merge has enough horizontal room for distinct curves", () => {
  const head = commitById("still-becoming");
  const finalMerges = merges.filter((merge) => merge.x2 === head.x);
  assert.equal(finalMerges.length, 5);
  assert.ok(finalMerges.every((merge) => head.x - merge.x1 >= 300));
  assert.ok(GRAPH_WIDTH - head.x >= 200);
});

test("branch names use Git-style slugs and the requested captions and France visit are retained", () => {
  assert.ok(
    branches.every((branch) => /^[a-z]+(?:-[a-z]+)*$/.test(branch.name)),
  );
  assert.equal(branchById("teaching").name, "english-teacher");
  assert.equal(branchById("education").name, "high-school");
  assert.equal(commitById("high-school").title, "High School");
  assert.equal(commitById("japan-work-complete").showLabel, false);
  assert.equal(
    commitById("still-becoming").title,
    "age++; wisdom still compiling…",
  );
  assert.ok(
    commitById("travel-france-2026").x > commitById("travel-switzerland").x,
  );
});

test("commits with a known month appear in date order across every branch", () => {
  const months = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
  // Ranges sort by their start; "Early" and "Late" order commits sharing a month.
  const when = ({ date }) => {
    const [start] = date.split(/[–-]/);
    const name = start.match(/\b(Jan|Feb|Mar|March|Apr|Spring|May|June|July|Aug|Sept|Oct|October|Nov|Dec)\b/)?.[0];
    if (!name) return null;
    const month = name === "Spring" ? 3 : months.indexOf(name.slice(0, 3).toLowerCase());
    const year = Number((start.match(/\d{4}/) ?? date.match(/\d{4}/))[0]);
    return year * 12 + month + (date.startsWith("Early") ? -0.3 : date.startsWith("Late") ? 0.3 : 0);
  };
  const dated = commits.filter((commit) => when(commit) !== null);
  for (let i = 1; i < dated.length; i++)
    assert.ok(
      when(dated[i]) >= when(dated[i - 1]) || dated[i].x === dated[i - 1].x,
      `${dated[i - 1].id} (${dated[i - 1].date}) is left of ${dated[i].id} (${dated[i].date})`,
    );
});
