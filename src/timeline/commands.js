import { branches, commits } from "./data.js";

export const COMMANDS = [
  "help",
  "git checkout",
  "git branch",
  "git log",
  "git log --oneline",
  "git status",
  "uptime",
  "git blame",
  "clear",
  "man life",
  "sudo make coffee",
];
const aliases = {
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
  if (lower === "clear") return { lines: [], clear: true };
  if (lower === "help")
    return {
      lines: [
        line("Available commands", "accent"),
        line(
          "git checkout <branch>   Navigate to a chapter (Tab completes names).",
        ),
        line("git branch              List branches."),
        line(
          "git log [--oneline]      Browse clickable events on this branch.",
        ),
        line("git status              Check the working tree."),
        line("uptime                  Time since the first commit in 1993."),
        line("git blame               A brief accountability report."),
        line("clear                   Clear this terminal."),
        line(
          "Some commands are .gitignored. Curiosity is a valid flag.",
          "accent",
        ),
        line(
          "↑ / ↓ history · Tab completion · Escape closes · Ctrl/Cmd+K toggles",
          "muted",
        ),
      ],
    };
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
  if (["git log", "git log --oneline", "git log --all"].includes(lower)) {
    const events = commits
      .filter(
        (commit) =>
          lower === "git log --all" ||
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
      events,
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
