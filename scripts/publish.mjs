import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const message = process.argv.slice(2).join(" ").trim() || "Update portfolio";
function run(command, args, capture = false) {
  const result = spawnSync(command, args, {
    cwd: root,
    encoding: "utf8",
    stdio: capture ? "pipe" : "inherit",
  });
  if (result.error) throw result.error;
  if (result.status !== 0)
    throw new Error(result.stderr?.trim() || `${command} ${args.join(" ")} failed.`);
  return result.stdout?.trim();
}

if (run("git", ["branch", "--show-current"], true) !== "master")
  throw new Error("Publish from master after merging your changes.");
for (const [remote, expected] of [
  ["origin", "https://github.com/zstenger93/zstenger93.github.io.git"],
  ["legacy", "https://github.com/zstenger93/portfolio_website.git"],
]) {
  if (run("git", ["remote", "get-url", remote], true) !== expected)
    throw new Error(`Unexpected ${remote} remote; expected ${expected}.`);
}

run("npm", ["run", "lint"]);
run("npm", ["run", "validate:content"]);
// Git applies .gitignore, including local QR experiments, build output and .env.
run("git", ["add", "-A"]);
const staged = spawnSync("git", ["diff", "--cached", "--quiet"], { cwd: root });
if (staged.error) throw staged.error;
if (staged.status === 1) run("git", ["commit", "-m", message]);
else if (staged.status !== 0) throw new Error("Could not inspect staged changes.");

// Builds the site, pushes both source repositories, then publishes gh-pages.
run("npm", ["run", "deploy"]);
