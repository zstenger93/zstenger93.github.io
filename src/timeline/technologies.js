import { stories } from "./stories.js";

export const spokenLanguages = [
  { name: "Hungarian", level: "Native" },
  { name: "English", level: "Near-native" },
  { name: "German", level: "B1" },
];

export const aboutTechnologyOrder = {
  Languages: [
    "C",
    "C++",
    "JavaScript",
    "Python",
    "SQL",
    "TypeScript",
    "LUA",
    "Shell script",
  ],
  Graphics: ["Vulkan", "GLSL", "Assimp", "ImGui", "SDL", "OpenGL", "GLFW"],
  "Web & tooling": [
    "Git",
    "MongoDB",
    "PostgreSQL",
    "Grafana",
    "Vue.js",
    "Next.js",
    "Cognigy",
    "Docker",
    "Nginx",
    "Tailwind CSS",
    "React",
  ],
};
const projectStacks = {
  "disenginerate-macos-build": ["C++", "Vulkan"],
  "disenginerate-windows-build": ["C++", "Vulkan"],
  "disenginerate-first-ui": ["C++", "Vulkan"],
  "disenginerate-model-types": ["C++", "Vulkan"],
  "disenginerate-setup-script": ["C++", "Vulkan"],
  "disenginerate-complex-demos": ["C++", "Vulkan"],
  mapit: ["Python", "JavaScript", "CSS"],
  paincave: ["Python", "Vue.js", "TypeScript", "CSS"],
  wanderlustontheroad: ["Vue.js", "TypeScript", "JavaScript", "CSS"],
  phock: ["Rust", "Kotlin", "Tauri"],
  "portfolio-website": ["Vue.js", "JavaScript", "CSS", "SVG"],
  "vulkan-from-scratch": ["C++", "Vulkan"],
};
export function sectionTechnologies(section) {
  return (section.tools ?? "").split(" · ").filter(Boolean);
}
export function technologiesFor(commit) {
  if (!["software", "disenginerate"].includes(commit.branch)) return [];
  return [
    ...new Set([
      ...(projectStacks[commit.id] ?? []),
      ...(stories[commit.id] ?? []).flatMap(sectionTechnologies),
    ]),
  ];
}
export function technologyGroups() {
  const assigned = new Set();
  return Object.entries(aboutTechnologyOrder)
    .map(([label, order]) => ({
      label,
      items: order.filter((name) => {
        if (!name || assigned.has(name)) return false;
        assigned.add(name);
        return true;
      }),
    }))
    .filter((group) => group.items.length);
}
