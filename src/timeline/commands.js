import { branches, commits } from "./data.js";

const publicCommands = [
  { command: "help", usage: "help", description: "List available commands." },
  {
    command: "git checkout",
    usage: "git checkout <branch>",
    description: "Navigate to a chapter (Tab completes names).",
  },
  { command: "git branch", usage: "git branch", description: "List branches." },
  {
    command: "git log",
    usage: "git log [--oneline]",
    description: "Browse clickable events on this branch.",
  },
  {
    command: "git log --all",
    usage: "git log --all",
    description: "Browse events across every branch.",
  },
  {
    command: "git status",
    usage: "git status",
    description: "Check the working tree.",
  },
  {
    command: "uptime",
    usage: "uptime",
    description: "Time since the first commit in 1993.",
  },
  {
    command: "git blame",
    usage: "git blame",
    description: "A brief accountability report.",
  },
  { command: "clear", usage: "clear", description: "Clear this terminal." },
];
const hiddenCommands = [
  {
    command: "three-body-problem",
    description:
      "Simulate three side projects competing for the same free time.",
  },
  {
    command: "man life",
    description: "Read the manual nobody supplied at birth.",
  },
  { command: "sudo make coffee", description: "Escalate caffeine privileges." },
  { command: "git push --force", description: "Attempt to override reality." },
  { command: "git reset --hard", description: "Request a factory reset." },
];
export const COMMANDS = [
  ...publicCommands.map(({ command }) => command),
  "git log --oneline",
  "git log --all --oneline",
  "cat .gitignore",
  ...hiddenCommands.map(({ command }) => command),
];
const aliases = {
  "cnc-machinist": "cnc",
  life: "life",
  master: "life",
  photography: "photography",
  photo: "photography",
  travel: "travel",
  trips: "travel",
  cabinetmaker: "cabinetmaker",
  craft: "cabinetmaker",
  buildingcarpenter: "buildingcarpenter",
  carpentry: "buildingcarpenter",
  workshop: "workshop",
  "own workshop": "workshop",
  education: "education",
  school: "education",
  "high school": "education",
  hospitality: "hospitality",
  teaching: "teaching",
  english: "teaching",
  "english teaching": "teaching",
  software: "software",
  dev: "software",
  engine: "disenginerate",
  code: "software",
  "software developer": "software",
  athlete: "athlete",
  athletics: "athlete",
  "amateur athlete": "athlete",
  all: "all",
};
// Keep old command aliases, while presenting real Git-style branch names.
for (const branch of branches) aliases[branch.name] = branch.id;
export const CHECKOUT_NAMES = [...branches.map((branch) => branch.name), "all"];
const line = (text, tone = "normal") => ({ text, tone });

// Stable display identifiers for this simulated history, not repository commit SHAs.
export function storyHash(id) {
  let value = 2166136261;
  for (const char of id)
    value = Math.imul(value ^ char.charCodeAt(0), 16777619);
  return (value >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}
export function uptime(now = new Date()) {
  const birth = Date.UTC(1993, 7, 14);
  if (now.getTime() < birth) return "Not pushed to life yet.";
  let years = now.getUTCFullYear() - 1993;
  if (
    now.getUTCMonth() < 7 ||
    (now.getUTCMonth() === 7 && now.getUTCDate() < 14)
  )
    years--;
  const birthday = Date.UTC(1993 + years, 7, 14);
  const days = Math.floor((now.getTime() - birthday) / 86400000);
  return `${years} years, ${days} days of uptime. Born 14 August 1993.\nStatus: still in development.`;
}
export function executeCommand(input, context = {}) {
  const command = input
    .trim()
    .replace(/^\$\s*/, "")
    .replace(/\s+/g, " ");
  const lower = command.toLowerCase();
  if (!command) return { lines: [] };
  if (lower === "three-body-problem")
    return { lines: [], action: { type: "projects" } };
  if (lower === "clear") return { lines: [], clear: true };
  if (lower === "help")
    return {
      lines: [
        line("Available commands", "accent"),
        ...publicCommands.map(({ usage, description }) =>
          line(`${usage.padEnd(24)}${description}`),
        ),
        line("Some commands are .gitignored.", "accent"),
        line(
          "↑ / ↓ history · Tab completion · Escape closes · Ctrl/Cmd+K toggles",
          "muted",
        ),
      ],
    };
  if (["cat .gitignore", "cat ./.gitignore"].includes(lower)) {
    return {
      lines: [
        line("# Commands omitted from the official documentation", "muted"),
        ...hiddenCommands.flatMap(({ command, description }) => [
          line(`# ${description}`, "muted"),
          line(command, "accent"),
        ]),
        line(
          "Congratulations. You’ve bypassed a security system consisting entirely of optimism.",
          "muted",
        ),
      ],
    };
  }
  if (lower === "man life") {
    return {
      lines: [
        line("LIFE(1) — User Commands — LIFE(1)", "accent"),
        line("NAME", "accent"),
        line("  life — occasionally undefined behaviour."),
        line("SYNOPSIS", "accent"),
        line("  life [--coffee] [--detours] [--learn]"),
        line("DESCRIPTION", "accent"),
        line("  A work in progress since 14 August 1993."),
        line("OPTIONS", "accent"),
        line("  --coffee   Required dependency."),
        line("  --undo     Unsupported operation."),
        line("  --plan     Best-effort execution."),
        line("BUGS", "accent"),
        line("  Off-by-one errors may occur. Keep learning."),
        line("SEE ALSO", "accent"),
        line("  git log, uptime, sudo make coffee"),
      ],
    };
  }
  if (lower === "sudo make coffee") {
    return {
      lines: [
        line("       ( (", "steam"),
        line("        ) )", "steam"),
        line("     .------.", "art"),
        line("     |      |]", "art"),
        line("     \\______/", "art"),
        line("Caffeine dependency satisfied.", "accent"),
        line("sudo: privileges elevated to barista.", "muted"),
      ],
    };
  }
  if (lower === "uptime")
    return { lines: [line(uptime(context.now), "accent")] };
  if (lower === "git blame") return { lines: [line("Probably me.", "accent")] };
  if (lower === "git push --force")
    return { lines: [line("Life does not support this operation.", "accent")] };
  if (lower === "git reset --hard")
    return { lines: [line("Nice try.", "accent")] };
  if (lower === "git status")
    return {
      lines: [
        line(
          `On branch ${context.branch === "all" ? "life" : context.branch || "life"}`,
        ),
        line(
          context.branch === "workshop" || context.branch === "cabinetmaker"
            ? "Working tree contains sawdust."
            : "Working tree: still growing.",
          "accent",
        ),
      ],
    };
  if (lower === "git branch" || lower === "git checkout")
    return {
      lines: branches.map((branch) =>
        line(
          `${branch.id === context.branch ? "* " : "  "}${branch.name}`,
          branch.id === context.branch ? "accent" : "normal",
        ),
      ),
    };
  if (lower.startsWith("git checkout ")) {
    const name = lower
      .slice("git checkout ".length)
      .replace(/^(['"])(.*)\1$/, "$2");
    const branch = Object.hasOwn(aliases, name) ? aliases[name] : undefined;
    if (!branch)
      return {
        lines: [
          line(
            `Unknown branch: ${command.slice(13)}. Try git branch.`,
            "error",
          ),
        ],
      };
    return {
      action: { type: "checkout", branch },
      lines: [
        line(
          `Switched to ${branch === "all" ? "all branches" : `branch '${branches.find((item) => item.id === branch).name}'`}.`,
          "accent",
        ),
        line(
          "The graph has moved there. Escape returns to exploring.",
          "muted",
        ),
      ],
    };
  }
  if (
    [
      "git log",
      "git log --oneline",
      "git log --all",
      "git log --all --oneline",
      "git log --oneline --all",
    ].includes(lower)
  ) {
    const events = commits
      .filter(
        (commit) =>
          lower.split(" ").includes("--all") ||
          !context.branch ||
          context.branch === "all" ||
          commit.branch === context.branch,
      )
      .slice()
      .reverse();
    return {
      lines: [
        line(`${events.length} commits · select an event to explore`, "accent"),
      ],
      events: events.map((event) => ({ ...event, hash: storyHash(event.id) })),
      format: lower.includes("--oneline") ? "oneline" : "expanded",
    };
  }
  return {
    lines: [
      line(
        `Command not found: ${command}. Try help. Coffee also helps.`,
        "error",
      ),
    ],
  };
}
export function completeCommand(input) {
  const prefix = input.toLowerCase();
  const options = prefix.startsWith("git checkout ")
    ? CHECKOUT_NAMES.map((name) => `git checkout ${name}`)
    : COMMANDS;
  const matches = options.filter((option) => option.startsWith(prefix));
  if (matches.length === 1) return { value: matches[0], matches };
  let common = matches[0] ?? input;
  while (common && !matches.every((match) => match.startsWith(common)))
    common = common.slice(0, -1);
  return { value: common.length > input.length ? common : input, matches };
}
