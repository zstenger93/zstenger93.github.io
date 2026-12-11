import { stories } from "./stories.js";

export const spokenLanguages = [
  { name: "Hungarian", level: "Native" },
  { name: "English", level: "Near-native" },
  { name: "German", level: "B1" },
];

const kinds = {
  C: "Languages",
  "C++": "Languages",
  "C#": "Languages",
  Python: "Languages",
  JavaScript: "Languages",
  TypeScript: "Languages",
  SQL: "Languages",
  Vulkan: "Graphics",
  OpenGL: "Graphics",
  SDL: "Graphics",
  ImGui: "Graphics",
  Assimp: "Graphics",
  GLFW: "Graphics",
};
// Only stacks documented in the previous portfolio are assigned to projects.
// A new project's description alone is not enough to infer its implementation.
const projectStacks = {
  "vulkan-from-scratch": ["C++", "Vulkan"],
};
export function sectionTechnologies(section) {
  return (section.tools ?? "").split(" · ").filter(Boolean);
}
export function technologiesFor(commit) {
  if (commit.branch !== "software") return [];
  return [
    ...new Set([
      ...(projectStacks[commit.id] ?? []),
      ...(stories[commit.id] ?? []).flatMap(sectionTechnologies),
    ]),
  ];
}
export function technologyGroups(commits) {
  const names = [...new Set(commits.flatMap(technologiesFor))].sort((a, b) =>
    a.localeCompare(b),
  );
  return ["Languages", "Graphics", "Web & tooling"]
    .map((label) => ({
      label,
      items: names.filter((name) => (kinds[name] ?? "Web & tooling") === label),
    }))
    .filter((group) => group.items.length);
}
