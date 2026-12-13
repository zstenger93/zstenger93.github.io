import assert from "node:assert/strict";
import test from "node:test";
import {
  completeCommand,
  executeCommand,
  uptime,
} from "../src/timeline/commands.js";

test("checkout accepts aliases and quoted names while unknown input has no action", () => {
  assert.equal(
    executeCommand("git checkout photography").action.branch,
    "photography",
  );
  assert.equal(
    executeCommand('git checkout "software developer"').action.branch,
    "software",
  );
  assert.equal(executeCommand("git checkout master").action.branch, "life");
  assert.equal(executeCommand("git checkout travel").action.branch, "travel");
  assert.equal(executeCommand("git checkout all").action.branch, "all");
  for (const input of [
    "git checkout missing",
    "git checkout __proto__",
    "git checkout constructor",
    "git checkout software; rm -rf /",
    "$(whoami)",
    "<script>alert(1)</script>",
  ]) {
    assert.equal(executeCommand(input).action, undefined);
    assert.ok(
      executeCommand(input).lines.some((line) => line.tone === "error"),
    );
  }
});
test("completion finds a branch and offers alternatives for an ambiguous prefix", () => {
  assert.equal(
    completeCommand("git checkout pho").value,
    "git checkout photography",
  );
  assert.equal(completeCommand("upt").value, "uptime");
  assert.ok(completeCommand("git ").matches.length > 1);
  assert.equal(completeCommand("nonsense").value, "nonsense");
});
test("uptime uses calendar birthdays and handles the day before and after the birthday", () => {
  assert.match(uptime(new Date("2026-08-13T00:00:00Z")), /^32 years, 364 days/);
  assert.match(uptime(new Date("2026-08-14T00:00:00Z")), /^33 years, 0 days/);
  assert.match(uptime(new Date("1993-08-14T00:00:00Z")), /^0 years, 0 days/);
});
test("logs contain real events and hidden commands return the agreed responses", () => {
  const log = executeCommand("git log", { branch: "athlete" });
  assert.equal(log.events.length, 13);
  assert.ok(log.events.every((event) => event.branch === "athlete"));
  assert.equal(executeCommand("clear").clear, true);
  assert.equal(executeCommand("git blame").lines[0].text, "Probably me.");
  assert.equal(
    executeCommand("git push --force").lines[0].text,
    "Life does not support this operation.",
  );
  assert.equal(executeCommand("git reset --hard").lines[0].text, "Nice try.");
});

test("life manual and coffee are discoverable simulated commands with no graph action", () => {
  const manual = executeCommand("man life");
  assert.ok(manual.lines.some((line) => line.text.includes("LIFE(1)")));
  assert.ok(manual.lines.some((line) => line.text.includes("--undo")));
  assert.ok(
    manual.lines.some((line) => line.text.includes("sudo make coffee")),
  );
  assert.equal(manual.action, undefined);
  assert.equal(completeCommand("man l").value, "man life");
  assert.equal(completeCommand("sudo make c").value, "sudo make coffee");
  const coffee = executeCommand("sudo make coffee");
  assert.equal(coffee.action, undefined);
  assert.ok(
    coffee.lines.some((line) => line.text === "Caffeine dependency satisfied."),
  );
  assert.ok(coffee.lines.some((line) => line.tone === "art"));
  assert.equal(coffee.lines.filter((line) => line.tone === "steam").length, 2);
  assert.equal(executeCommand("sudo make coffee; whoami").action, undefined);
  assert.equal(
    executeCommand("sudo make coffee; whoami").lines[0].tone,
    "error",
  );
});

test("canonical hyphenated branches work in checkout, completion and branch listings", () => {
  for (const [name, id] of [
    ["english-teacher", "teaching"],
    ["high-school", "education"],
    ["own-workshop", "workshop"],
    ["amateur-athlete", "athlete"],
    ["software-developer", "software"],
    ["building-carpenter", "buildingcarpenter"],
  ]) {
    assert.equal(executeCommand(`git checkout ${name}`).action.branch, id);
    assert.ok(
      executeCommand("git branch").lines.some((line) =>
        line.text.includes(name),
      ),
    );
  }
  assert.equal(
    completeCommand("git checkout english-t").value,
    "git checkout english-teacher",
  );
});

test("oneline logs use stable short identifiers and retain normal log scope", () => {
  const normal = executeCommand("git log", { branch: "software" });
  const compact = executeCommand("git log --oneline", { branch: "software" });
  assert.equal(normal.format, "expanded");
  assert.equal(compact.format, "oneline");
  assert.deepEqual(compact.events.map(event => event.id), normal.events.map(event => event.id));
  assert.ok(compact.events.every(event => /^[a-f0-9]{7}$/.test(event.hash)));
  assert.equal(new Set(compact.events.map(event => event.hash)).size, compact.events.length);
  const all = executeCommand("git log --all --oneline", { branch: "software" });
  assert.ok(all.events.length > compact.events.length);
  assert.deepEqual(executeCommand("git log --oneline --all").events, all.events);
});
