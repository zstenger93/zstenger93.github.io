import assert from "node:assert/strict";
import test from "node:test";
import { commits } from "../src/timeline/data.js";
import {
  spokenLanguages,
  technologiesFor,
  technologyGroups,
} from "../src/timeline/technologies.js";
const event = (id) => commits.find((commit) => commit.id === id);
test("spoken language labels reflect the supplied levels without inferred Japanese proficiency", () => {
  assert.deepEqual(spokenLanguages, [
    { name: "Hungarian", level: "Native" },
    { name: "English", level: "Near-native" },
    { name: "German", level: "B1" },
  ]);
});
test("project stacks remain documented and the curated About groups are deduplicated", () => {
  assert.deepEqual(technologiesFor(event("vulkan-engine")), [
    "Vulkan",
    "C++",
    "SDL",
    "ImGui",
    "Assimp",
    "vcpkg",
    "CMake",
    "entt",
    "jolt",
    "miniaudio",
    "glm",
    "imguifiledialog",
  ]);
  assert.deepEqual(technologiesFor(event("vulkan-from-scratch")), [
    "C++",
    "Vulkan",
  ]);
  assert.deepEqual(technologiesFor(event("mapit")), [
    "Python",
    "JavaScript",
    "CSS",
  ]);
  assert.deepEqual(technologiesFor(event("paincave")), [
    "Python",
    "Vue.js",
    "TypeScript",
    "CSS",
  ]);
  assert.deepEqual(technologiesFor(event("wanderlustontheroad")), [
    "Vue.js",
    "TypeScript",
    "JavaScript",
    "CSS",
  ]);
  assert.deepEqual(technologiesFor(event("portfolio-website")), [
    "Vue.js",
    "JavaScript",
    "CSS",
    "SVG",
  ]);
  assert.deepEqual(technologiesFor(event("photography")), []);
  const groups = technologyGroups();
  assert.ok(
    groups.find((group) => group.label === "Languages").items.includes("C++"),
  );
  assert.ok(
    groups.find((group) => group.label === "Graphics").items.includes("Vulkan"),
  );
  assert.ok(
    groups
      .find((group) => group.label === "Web & tooling")
      .items.includes("React"),
  );
  for (const group of groups)
    assert.equal(group.items.length, new Set(group.items).size);
});
