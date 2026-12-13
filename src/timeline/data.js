// Public timeline entry point. Content, placement and topology have separate owners.
import { biographyCommits } from "./biography.js";
import { travelCommits } from "./travel.js";
import { commitPositions } from "./positions.js";

export * from "./graph.js";
export { branchQuips } from "./biography.js";

export const commits = [...biographyCommits, ...travelCommits]
  .map((commit) => ({ ...commit, x: commitPositions[commit.id] }))
  .sort((a, b) => a.x - b.x);
