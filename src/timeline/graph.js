import { commitPositions } from "./positions.js";

// Branch topology and presentation geometry. Biography wording lives in biography.js.
// This is a chapter-spaced chronology: the busy months in Japan have more room.
export const GRAPH_WIDTH = 7630;
export const GRAPH_END = 7130;
// Where the living branches start curving into HEAD.
const FINAL_MERGE = 6760;
export const GRAPH_HEIGHT = 1200;
export const INTRO_DURATION = 6400;
export const NATURAL_GRAPH_WIDTH = 4200;

export const branches = [
  { id: "life", name: "life", color: "#e5e9f0", y: 675, start: 100 },
  {
    id: "buildingcarpenter",
    name: "building-carpenter",
    color: "#e68e70",
    y: 140,
    start: 260,
    segments: [
      {
        start: 260,
        join: 380,
        end: commitPositions["pal-csaba"] - 140,
        parent: "life",
      },
    ],
  },
  {
    id: "cabinetmaker",
    name: "cabinetmaker",
    color: "#e6b564",
    y: 215,
    start: 450,
    segments: [
      { start: 450, join: 570, end: 2300, parent: "buildingcarpenter" },
      { start: 2300, join: 2300, end: 3440, parent: null, paused: true },
    ],
  },
  {
    id: "workshop",
    name: "own-workshop",
    color: "#c4ce79",
    y: 330,
    start: 580,
    segments: [
      { start: 580, join: 690, end: 2300, parent: "cabinetmaker" },
      { start: 3470, join: 3560, end: 3700, parent: "life" },
    ],
  },
  {
    id: "education",
    name: "high-school",
    color: "#dd9eba",
    y: 445,
    start: 1010,
    // Keep the first school commit on the straight rail when its position is edited.
    segments: [
      {
        start: 1010,
        join: commitPositions["high-school"],
        end: 1270,
        parent: "life",
      },
    ],
  },
  {
    id: "cnc",
    name: "cnc",
    color: "#a9b9cf",
    y: 905,
    start: 1430,
    segments: [
      {
        start: 1430,
        join: commitPositions["cnc-start"],
        end: commitPositions["cnc-stash"],
        parent: "life",
      },
    ],
  },
  {
    id: "athlete",
    name: "amateur-athlete",
    color: "#85d6b3",
    y: 445,
    start: commitPositions["athlete-start"],
    segments: [
      {
        start: commitPositions["athlete-start"],
        join: commitPositions["athlete-start"] + 100,
        end: FINAL_MERGE,
        parent: "life",
      },
    ],
  },
  {
    id: "photography",
    name: "photography",
    color: "#be9bf3",
    y: 560,
    start: 1730,
    segments: [
      { start: 1730, join: 1840, end: 2220, parent: "life" },
      { start: 2360, join: 2480, end: FINAL_MERGE, parent: "life" },
    ],
  },

  {
    id: "travel",
    name: "travel",
    color: "#d8bd8c",
    y: 790,
    start: 1010,
    segments: [
      { start: 1010, join: 1110, end: 1730, parent: "life" },
      { start: 1840, join: 1960, end: FINAL_MERGE, parent: "photography" },
    ],
  },
  {
    id: "hospitality",
    name: "hospitality",
    color: "#7fc7d4",
    y: 905,
    start: 2360,
    segments: [{ start: 2360, join: 2460, end: 3390, parent: "life" }],
  },
  {
    id: "teaching",
    name: "english-teacher",
    color: "#d5a4ec",
    y: 980,
    start: 2890,
    segments: [{ start: 2890, join: 3000, end: 3100, parent: "hospitality" }],
  },
  {
    id: "software",
    name: "software-developer",
    color: "#7faafa",
    y: 980,
    start: 3800,
    segments: [{ start: 3800, join: 3900, end: FINAL_MERGE, parent: "life" }],
  },
  {
    id: "disenginerate",
    name: "disenginerate",
    color: "#70c3f5",
    y: 870,
    start: 4490,
    segments: [
      {
        start: 4490,
        join: commitPositions["vulkan-engine"] - 20,
        end: FINAL_MERGE,
        parent: "software",
      },
    ],
  },
];

export const years = [
  { year: 1993, x: 100 },
  { year: 2008, x: 350 },
  { year: 2010, x: 550 },
  { year: 2012, x: 770 },
  { year: 2013, x: 1010 },
  { year: 2015, x: 1300 },
  { year: 2017, x: 1650 },
  { year: 2018, x: 1880 },
  { year: 2019, x: 2150 },
  { year: 2020, x: 2300 },
  { year: 2021, x: 3340 },
  { year: 2022, x: 3670 },
  { year: 2023, x: 4010 },
  { year: 2024, x: 4310 },
  { year: 2025, x: 4660 },
  { year: 2026, x: 5420 },
];

export function branchById(id) {
  return branches.find((branch) => branch.id === id);
}
export function branchSegments(branch) {
  return (
    branch.segments ?? [
      {
        start: branch.start,
        join: branch.join ?? branch.start + 120,
        end: GRAPH_END,
        parent: branch.parent ?? "life",
      },
    ]
  );
}
export function segmentPath(branch, segment) {
  if (branch.id === "life") return `M 100 ${branch.y} H ${GRAPH_END}`;
  if (!segment.parent) return `M ${segment.join} ${branch.y} H ${segment.end}`;
  const parent = branchById(segment.parent);
  const middle = (segment.start + segment.join) / 2;
  return `M ${segment.start} ${parent.y} C ${middle} ${parent.y}, ${middle} ${branch.y}, ${segment.join} ${branch.y} H ${segment.end}`;
}

export function branchPath(branch) {
  if (branch.id === "life") return `M 100 ${branch.y} H ${GRAPH_END}`;
  return branchSegments(branch)
    .map((segment) => segmentPath(branch, segment))
    .join(" ");
}

// A merge joins the target at x2. Its source ends at x1 unless continuing is true.
// Continuing pursuits rebranch from a later merge, as photography does in Japan.
export const merges = [
  {
    id: "buildingcarpenter-cabinetmaker",
    from: "buildingcarpenter",
    to: "cabinetmaker",
    x1: commitPositions["pal-csaba"] - 140,
    x2: commitPositions["pal-csaba"],
  },
  {
    id: "travel-photography",
    from: "travel",
    to: "photography",
    x1: 1730,
    x2: 1840,
  },
  { id: "school-life", from: "education", to: "life", x1: 1270, x2: 1350 },
  { id: "photo-life", from: "photography", to: "life", x1: 2220, x2: 2360 },
  { id: "workshop-japan", from: "workshop", to: "life", x1: 2300, x2: 2360 },
  {
    id: "teaching-hospitality",
    from: "teaching",
    to: "hospitality",
    x1: 3100,
    x2: 3220,
  },
  {
    id: "hospitality-life",
    from: "hospitality",
    to: "life",
    x1: 3390,
    x2: 3470,
  },
  {
    id: "cabinetmaker-workshop",
    from: "cabinetmaker",
    to: "workshop",
    x1: 3440,
    x2: 3560,
  },
  { id: "workshop-germany", from: "workshop", to: "life", x1: 3700, x2: 3800 },
  {
    id: "disenginerate-tutorial",
    from: "disenginerate",
    to: "software",
    x1: 5940,
    x2: commitPositions["vulkan-from-scratch"],
    continuing: true,
  },
  { id: "athlete-life", from: "athlete", to: "life", x1: FINAL_MERGE, x2: GRAPH_END },
  {
    id: "photography-head",
    from: "photography",
    to: "life",
    x1: FINAL_MERGE,
    x2: GRAPH_END,
  },
  { id: "travel-head", from: "travel", to: "life", x1: FINAL_MERGE, x2: GRAPH_END },
  {
    id: "disenginerate-head",
    from: "disenginerate",
    to: "life",
    x1: FINAL_MERGE,
    x2: GRAPH_END,
  },
  {
    id: "software-head",
    from: "software",
    to: "life",
    x1: FINAL_MERGE,
    x2: GRAPH_END,
  },
];
export function mergePath(merge) {
  const from = branchById(merge.from).y;
  const to = branchById(merge.to).y;
  const middle = (merge.x1 + merge.x2) / 2;
  return `M ${merge.x1} ${from} C ${middle} ${from}, ${middle} ${to}, ${merge.x2} ${to}`;
}
export function revealAt(x) {
  return 200 + ((x - 100) / (GRAPH_END - 100)) * (INTRO_DURATION - 650);
}
