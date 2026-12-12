import { stories } from "./stories.js";

export const spokenLanguages = [
  { name: "Hungarian", level: "Native" },
  { name: "English", level: "Near-native" },
  { name: "German", level: "B1" },
];

// Reorder names inside these lists to change the About badges.
// Move a name between lists to change its group; reorder keys to move groups.
// Only technologies documented on your software commits are displayed.
export const aboutTechnologyOrder = {
  Languages: ["C", "C#", "C++", "JavaScript", "Python", "SQL", "TypeScript"],
  Graphics: ["Assimp", "GLFW", "ImGui", "OpenGL", "SDL", "Vulkan"],
  "Web & tooling": [
    "Cognigy",
    "Django",
    "Docker",
    "Docker Compose",
    "Git",
    "Grafana",
    "Logging",
    "Machine learning",
    "MongoDB",
    "Monitoring",
    "Next.js",
    "Nginx",
    "Parquet",
    "PostgreSQL",
    "React",
    "Tailwind CSS",
    "VS Code",
  ],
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
  const documented = new Set(commits.flatMap(technologiesFor));
  const assigned = new Set();
  const groups = Object.entries(aboutTechnologyOrder).map(([label, order]) => {
    const items = [];
    for (const name of order) {
      if (documented.has(name) && !assigned.has(name)) {
        items.push(name);
        assigned.add(name);
      }
    }
    return { label, items };
  });
  // New project tools remain visible until you choose their position above.
  const unlisted = [...documented]
    .filter((name) => !assigned.has(name))
    .sort((a, b) => a.localeCompare(b));
  if (unlisted.length) {
    let fallback = groups.find((group) => group.label === "Web & tooling");
    if (!fallback) {
      fallback = { label: "Web & tooling", items: [] };
      groups.push(fallback);
    }
    fallback.items.push(...unlisted);
  }
  return groups.filter((group) => group.items.length);
}
