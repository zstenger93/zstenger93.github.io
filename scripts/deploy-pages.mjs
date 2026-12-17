import { spawnSync } from "node:child_process";
import { mkdtemp, readdir, rm, cp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
function run(command, args, cwd = root, capture = false) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    stdio: capture ? "pipe" : "inherit",
  });
  if (result.error) throw result.error;
  if (result.status !== 0)
    throw new Error(
      `${command} ${args.join(" ")} failed${capture && result.stderr ? `: ${result.stderr.trim()}` : "."}`,
    );
  return result.stdout?.trim();
}
if (run("git", ["status", "--porcelain"], root, true)) {
  throw new Error(
    "Commit your source changes before deploying so the published build is reproducible.",
  );
}
const destination = "https://github.com/zstenger93/zstenger93.github.io.git";
const remote = "origin";
if (!run("git", ["remote"], root, true).split("\n").includes(remote)) {
  run("git", ["remote", "add", remote, destination]);
}
if (run("git", ["remote", "get-url", remote], root, true) !== destination) {
  throw new Error(
    "The origin remote must point to zstenger93/zstenger93.github.io. Refusing to publish elsewhere.",
  );
}
const mirror = "legacy";
const mirrorDestination = "https://github.com/zstenger93/portfolio_website.git";
if (run("git", ["remote", "get-url", mirror], root, true) !== mirrorDestination) {
  throw new Error(
    "The legacy remote must point to zstenger93/portfolio_website. Refusing to publish elsewhere.",
  );
}
const sourceBranch = "master";
if (run("git", ["branch", "--show-current"], root, true) !== sourceBranch) {
  throw new Error(
    "Deploy from master after merging your changes so the source and published site stay together.",
  );
}
run("git", ["fetch", remote, "gh-pages"]);
const previous = run("git", ["rev-parse", `${remote}/gh-pages`], root, true);
const revision = run("git", ["rev-parse", "--short", "HEAD"], root, true);
const domain = spawnSync("git", ["show", `${remote}/gh-pages:CNAME`], {
  cwd: root,
  encoding: "utf8",
});
const cname = domain.status === 0 ? domain.stdout.trim() : "";
run("npm", ["run", "build", "--", "--base=/"]);
// Publish the exact source revision before its built files, even when the build is unchanged.
for (const sourceRemote of [remote, mirror]) {
  run("git", [
    "-c",
    "http.postBuffer=157286400",
    "-c",
    "http.version=HTTP/1.1",
    "push",
    sourceRemote,
    `HEAD:${sourceBranch}`,
  ]);
}
const directory = await mkdtemp(join(tmpdir(), "portfolio-pages-"));
let attached = false;
try {
  run("git", ["worktree", "add", "--detach", directory, previous]);
  attached = true;
  // Only the isolated publishing worktree is replaced. Its previous commit remains a parent.
  for (const name of await readdir(directory)) {
    if (name !== ".git")
      await rm(join(directory, name), { recursive: true, force: true });
  }
  await cp(join(root, "dist"), directory, { recursive: true });
  await writeFile(join(directory, "README.md"), "# Zsolt — Life in branches\n");
  if (cname) await writeFile(join(directory, "CNAME"), `${cname}\n`);
  run("git", ["add", "-A"], directory);
  const changed = spawnSync("git", ["diff", "--cached", "--quiet"], {
    cwd: directory,
  });
  if (changed.status === 0) {
    console.log("Published files are already up to date.");
  } else {
    if (changed.status !== 1)
      throw new Error("Could not inspect the prepared deployment.");
    run("git", ["commit", "-m", `Deploy portfolio ${revision}`], directory);
    // Buffer the upload instead of relying on chunked HTTP, which this connection rejects.
    run(
      "git",
      [
        "-c",
        "http.postBuffer=157286400",
        "-c",
        "http.version=HTTP/1.1",
        "push",
        remote,
        "HEAD:gh-pages",
      ],
      directory,
    );
    console.log(
      `Published ${revision} to ${cname ? `https://${cname}/` : "https://zstenger93.github.io/"}. GitHub Pages will deploy the branch.`,
    );
  }
} finally {
  if (attached) run("git", ["worktree", "remove", "--force", directory]);
  else await rm(directory, { recursive: true, force: true });
}
