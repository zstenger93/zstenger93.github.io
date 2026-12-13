import { expect, test } from "@playwright/test";
// These checks exercise the horizontal graph explicitly; compact defaults have their own suite.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("zsolt-life-view", "graph"),
  );
});
import { branches, commits } from "../../src/timeline/data.js";
import { technologiesFor } from "../../src/timeline/technologies.js";
const eventById = (id) => commits.find((commit) => commit.id === id);

test("terminal holds, graph draws on a bare background, then surrounding layout enters", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  const shell = page.locator(".portfolio-shell");
  const terminal = page.getByRole("dialog", {
    name: "Pushing a life in branches",
  });
  await expect(terminal).toBeVisible();
  await expect(page.locator(".typed-command")).toHaveText(
    "git push origin life",
  );
  await expect(page.locator(".terminal-success")).toContainText("life -> life");
  await page.waitForTimeout(1400);
  await expect(terminal).toBeVisible();
  await expect(terminal).toHaveCount(0, { timeout: 5000 });
  await expect(shell).toHaveAttribute("data-intro-phase", "graph");
  await expect(page.locator(".site-header")).toHaveCSS("visibility", "hidden");
  await expect(page.locator(".graph-toolbar")).toHaveCSS("opacity", "0");
  await expect(page.locator(".graph-panel")).toHaveCSS(
    "border-top-color",
    "rgba(0, 0, 0, 0)",
  );
  await page.waitForTimeout(1800);
  expect(await page.locator(".commit.revealed").count()).toBeGreaterThan(0);
  await page.screenshot({
    path: "/private/tmp/portfolio-graph-intro.png",
    fullPage: true,
  });
  await expect(shell).toHaveAttribute("data-intro-phase", "layout", {
    timeout: 6000,
  });
  await expect(page.locator(".frame-stroke")).toHaveCount(0);
  await expect(page.locator(".graph-panel")).toHaveCSS(
    "border-top-width",
    "0px",
  );
  await expect(page.locator(".graph-panel")).toHaveCSS(
    "background-color",
    "rgba(0, 0, 0, 0)",
  );
  await expect(page.locator(".divider-stroke").first()).toHaveCSS(
    "animation-name",
    "draw-panel",
  );
  await expect(shell).toHaveAttribute("data-intro-phase", "ready", {
    timeout: 3500,
  });
  await expect(page.locator(".site-header")).toHaveCSS("opacity", "1");
  await expect(page.locator(".site-footer")).toHaveCSS("opacity", "1");
  await expect(page.locator(".commit.revealed")).toHaveCount(commits.length);
  await page.getByRole("button", { name: "Replay intro" }).click();
  await expect(terminal).toBeVisible();
  await page
    .getByRole("button", { name: "Skip introduction", exact: true })
    .click();
  await expect(terminal).toHaveCount(0);
  await expect(shell).toHaveAttribute("data-intro-phase", "ready");
  await expect(page.locator(".commit.revealed")).toHaveCount(commits.length);
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Replay intro" }),
  ).toBeVisible();
  await expect(terminal).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("hover and focus preview commits, clicks open details, Escape dismisses, About is usable", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  const japan = page.locator('[data-commit="japan"]');
  await japan.hover();
  await expect(
    page.getByRole("heading", { name: "life: move to Japan" }),
  ).toBeVisible();
  await page.locator("#commit-preview").hover();
  await page.waitForTimeout(250);
  await expect(page.locator("#commit-preview")).toBeVisible();
  await japan.click();
  await expect(page.locator("#commit-details")).toBeVisible();
  await page.mouse.move(20, 20);
  await page.waitForTimeout(250);
  await expect(page.locator("#commit-details")).toBeVisible();
  await expect(page.locator("#commit-preview")).toHaveCount(0);
  await page.getByRole("button", { name: "Close commit details" }).click();
  await expect(page.locator("#commit-preview")).toHaveCount(0);
  await japan.focus();
  // Move focus away and back so focus-triggered previews are tested independently.
  await page.getByRole("button", { name: "Replay intro" }).focus();
  await japan.focus();
  await expect(page.locator("#commit-preview")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#commit-preview")).toHaveCount(0);
  await page.getByRole("button", { name: "About me" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "About me" })).toBeFocused();
  const labels = await page.locator(".commit-title").evaluateAll((nodes) =>
    nodes.map((node) => {
      const rect = node.getBoundingClientRect();
      return {
        text: node.textContent,
        x: rect.x,
        y: rect.y,
        right: rect.right,
        bottom: rect.bottom,
      };
    }),
  );
  for (let first = 0; first < labels.length; first++) {
    for (let second = first + 1; second < labels.length; second++) {
      const a = labels[first];
      const b = labels[second];
      const overlapX = Math.min(a.right, b.right) - Math.max(a.x, b.x);
      const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y);
      expect(overlapX > 2 && overlapY > 2, `${a.text} overlaps ${b.text}`).toBe(
        false,
      );
    }
  }
  expect(errors).toEqual([]);
  await page.screenshot({
    path: "/private/tmp/portfolio-desktop.png",
    fullPage: true,
  });
});

test("branch filters, zoom, year jumps, keyboard panning, and draggable overview work", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page
    .getByLabel("Filter branches", { exact: true })
    .selectOption("software");
  await expect(page.locator(".commit:not(.commit-filtered)")).toHaveCount(
    commits.filter(({ branch }) => branch === "software").length,
  );
  await page.getByLabel("Filter branches", { exact: true }).selectOption("all");
  await page.getByRole("button", { name: "Zoom in", exact: true }).click();
  await page.getByRole("button", { name: "Zoom in", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Reset timeline view" }),
  ).toHaveText("150%");
  await page.getByLabel("Jump to year", { exact: true }).selectOption("2026");
  expect(
    await page.locator(".graph-scroll").evaluate((node) => node.scrollLeft),
  ).toBeGreaterThan(100);
  const graph = page.locator(".graph-scroll");
  await graph.focus();
  await page.keyboard.press("Home");
  expect(await graph.evaluate((node) => node.scrollLeft)).toBe(0);
  await page.keyboard.press("ArrowRight");
  await expect
    .poll(() => graph.evaluate((node) => node.scrollLeft))
    .toBeGreaterThan(0);
  const overview = await page.locator(".overview").boundingBox();
  await page.mouse.move(
    overview.x + overview.width * 0.9,
    overview.y + overview.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(overview.x + 2, overview.y + overview.height / 2, {
    steps: 5,
  });
  await page.mouse.up();
  await expect
    .poll(() => graph.evaluate((node) => node.scrollLeft))
    .toBeLessThan(200);
});

test("touch layout has no page overflow and commit details fit the viewport", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  await context.addInitScript(() =>
    localStorage.setItem("zsolt-life-view", "graph"),
  );
  const page = await context.newPage();
  await page.goto("/");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.locator('[data-commit="hello-world"]').tap();
  await expect(page.locator("#commit-details")).toBeVisible();
  const card = await page.locator("#commit-details").boundingBox();
  expect(card.x).toBeGreaterThanOrEqual(0);
  expect(card.x + card.width).toBeLessThanOrEqual(390);
  expect(card.y + card.height).toBeLessThanOrEqual(845);
  await page.getByRole("button", { name: "Close commit details" }).tap();
  await page.getByLabel("Jump to year", { exact: true }).selectOption("2026");
  expect(
    await page.locator(".graph-scroll").evaluate((node) => node.scrollLeft),
  ).toBeGreaterThan(500);
  await page.locator('[data-commit="still-becoming"]').tap();
  await expect(page.locator("#commit-details")).toContainText(
    "chore: increment age, compile wisdom",
  );
  await expect(page.locator("#commit-details")).toBeVisible();
  await page.screenshot({
    path: "/private/tmp/portfolio-mobile.png",
    fullPage: true,
  });
  await context.close();
});

test("reduced motion completes immediately, including when replay is requested", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Replay intro" }),
  ).toBeVisible();
  await expect(page.locator(".commit.revealed")).toHaveCount(commits.length);
  await expect(page.locator(".terminal-intro")).toHaveCount(0);
  await page.getByRole("button", { name: "Replay intro" }).click();
  await expect(page.locator(".terminal-intro")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Skip intro" })).toHaveCount(0);
  await expect(page.locator(".commit.revealed")).toHaveCount(commits.length);
});

test("workshop filters expose both periods; selected Japan roles and all seven races have correct previews", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const filter = page.getByLabel("Filter branches", { exact: true });
  await expect(filter.locator("option")).toHaveCount(branches.length + 1);
  await filter.selectOption("workshop");
  await expect(page.locator(".commit:not(.commit-filtered)")).toHaveCount(4);
  await page.locator('[data-commit="workshop-open"]').click();
  await expect(page.locator(".preview-date")).toHaveText(
    eventById("workshop-open").date,
  );
  await filter.selectOption("hospitality");
  await page.locator('[data-commit="peace-house"]').click();
  await expect(page.locator(".preview-date")).toHaveText(
    eventById("peace-house").date,
  );
  await filter.selectOption("athlete");
  await expect(page.locator(".commit:not(.commit-filtered)")).toHaveCount(13);
  await expect(page.locator(".race-commit .commit-date")).toHaveCount(7);
  for (const race of commits.filter(
    (commit) => commit.branch === "athlete" && commit.showLabel !== false,
  )) {
    await expect(
      page.locator(`[data-commit="${race.id}"] .commit-date`),
    ).toHaveText(race.date);
    await page.locator(`[data-commit="${race.id}"]`).click();
    await expect(page.locator(".preview-date")).toHaveText(race.date);
    await expect(page.locator(".preview-summary")).toHaveText(race.summary);
    await page.getByRole("button", { name: "Close commit details" }).click();
  }
  await page.screenshot({
    path: "/private/tmp/portfolio-athlete.png",
    fullPage: true,
  });
});

test("the page fits the viewport while graph panning and overview work in both directions", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const size of [
    { width: 1440, height: 900 },
    { width: 1024, height: 768 },
    { width: 390, height: 844 },
    { width: 390, height: 620 },
  ]) {
    await page.setViewportSize(size);
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            document.documentElement.scrollHeight <= innerHeight &&
            document.documentElement.scrollWidth <= innerWidth,
        ),
      )
      .toBe(true);
    const footer = await page.locator(".site-footer").boundingBox();
    expect(footer.y + footer.height).toBeLessThanOrEqual(size.height + 1);
    expect(
      await page.locator(".graph-scroll").evaluate((node) => node.clientHeight),
    ).toBeGreaterThan(120);
  }
  await page
    .getByLabel("Filter branches", { exact: true })
    .selectOption("athlete");
  await expect
    .poll(() =>
      page.locator(".graph-scroll").evaluate((node) => node.scrollTop),
    )
    .toBeGreaterThan(0);
  await expect(
    page.locator('[data-commit="trollinger-marathon"]'),
  ).toBeInViewport();
  await page
    .getByLabel("Filter branches", { exact: true })
    .selectOption("buildingcarpenter");
  await expect
    .poll(() =>
      page.locator(".graph-scroll").evaluate((node) => node.scrollTop),
    )
    .toBeLessThan(80);
  await page.locator(".graph-scroll").focus();
  await page.keyboard.press("ArrowDown");
  await expect
    .poll(() =>
      page.locator(".graph-scroll").evaluate((node) => node.scrollTop),
    )
    .toBeGreaterThan(80);
});

test("a connected heartbeat replaces independent signals; clicks trace ancestors and reactions match branches", async ({
  page,
}) => {
  await page.addInitScript(() =>
    sessionStorage.setItem("zsolt-life-intro-v3", "seen"),
  );
  await page.goto("/");
  await expect(page.locator(".heartbeat-layer")).toHaveCount(1);
  await expect(page.locator(".heart-core").first()).toHaveCount(1);
  const start = await page.locator(".heart-core").first().getAttribute("cx");
  await page.waitForTimeout(120);
  expect(await page.locator(".heart-core").first().getAttribute("cx")).not.toBe(
    start,
  );
  await expect(page.locator(".signal-packet")).toHaveCount(0);
  await page.getByRole("button", { name: "Pause heartbeat" }).click();
  await expect(page.locator(".heartbeat-layer")).toHaveCount(0);
  await page.getByRole("button", { name: "Resume heartbeat" }).click();
  await expect(page.locator(".heartbeat-layer")).toHaveCount(1);
  const filter = page.getByLabel("Filter branches", { exact: true });
  await filter.selectOption("photography");
  await page.locator('[data-commit="photography"]').click();
  await expect(page.locator(".shutter-icon")).toHaveCount(1);
  await expect(page.locator(".heartbeat-layer")).toHaveAttribute(
    "data-direction",
    "reverse",
  );
  expect(await page.locator(".ancestry-path").count()).toBeGreaterThan(0);
  await expect(page.locator(".preview-event-name")).toHaveText(
    "Finally found my focus",
  );
  await expect(page.locator("#commit-details .details-subject")).toHaveText(
    "fix: exposure. introduce: perspective",
  );
  await filter.selectOption("cabinetmaker");
  await page.locator('[data-commit="cabinetmaking"]').click();
  await expect(page.locator(".toolpath-icon")).toHaveCount(1);
  await filter.selectOption("software");
  await page.locator('[data-commit="42-heilbronn"]').click();
  await expect(page.locator(".compile-icon")).toHaveCount(1);
  await filter.selectOption("athlete");
  await page.locator('[data-commit="heartbeat-ultra"]').click();
  await expect(page.locator(".ecg-icon")).toHaveCount(1);
  await filter.selectOption("life");
  await page.locator('[data-commit="japan"]').click();
  await expect(page.locator(".language-pack")).toContainText(
    "Installing language pack: 日本語",
  );
  await expect(page.locator(".merge-bloom")).toHaveCount(1);
  await expect(page.locator(".commit-details")).toHaveCSS("opacity", "1");
  await page.waitForTimeout(150);
  await page.screenshot({ path: "/private/tmp/portfolio-merge-reaction.png" });
});

test("terminal navigation, completion, history, uptime and hidden commands work", async ({
  page,
}) => {
  await page.addInitScript(() =>
    sessionStorage.setItem("zsolt-life-intro-v3", "seen"),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Open terminal" }).click();
  const input = page.getByLabel("Terminal command");
  const output = page.getByRole("log", { name: "Terminal output" });
  await expect(input).toBeFocused();
  await input.fill("help");
  await input.press("Enter");
  await expect(output).toContainText("Available commands");
  await input.fill("git checkout pho");
  await input.press("Tab");
  await expect(input).toHaveValue("git checkout photography");
  await input.press("Enter");
  await expect(page.getByLabel("Filter branches", { exact: true })).toHaveValue(
    "photography",
  );
  await expect(output).toContainText("Switched to branch 'photography'");
  await input.fill("unsent draft");
  await input.press("ArrowUp");
  await expect(input).toHaveValue("git checkout photography");
  await input.press("ArrowDown");
  await expect(input).toHaveValue("unsent draft");
  for (const [command, response] of [
    ["git blame", "Probably me."],
    ["git push --force", "Life does not support this operation."],
    ["git reset --hard", "Nice try."],
    ["uptime", "years,"],
  ]) {
    await input.fill(command);
    await input.press("Enter");
    await expect(output).toContainText(response);
  }
  await input.fill("git log");
  await input.press("Enter");
  await expect(page.locator(".shell-events li")).toHaveCount(2);
  await page
    .locator(".shell-events button")
    .filter({ hasText: "Japan through a lens" })
    .click();
  await expect(page.getByRole("dialog", { name: "life shell" })).toHaveCount(0);
  await expect(page.locator(".preview-event-name")).toHaveText(
    "Japan through a lens",
  );
  await page.locator('[data-commit="photography"]').focus();
  await page.keyboard.press("Control+k");
  await expect(input).toBeFocused();
  await expect(output).toContainText("Probably me.");
  await input.fill("clear");
  await input.press("Enter");
  await expect(output).toHaveText("");
  await input.fill("<b>literal</b>");
  await input.press("Enter");
  await expect(output).toContainText("<b>literal</b>");
  await expect(output.locator("b")).toHaveCount(0);
  await input.press("Escape");
  await expect(page.getByRole("dialog", { name: "life shell" })).toHaveCount(0);
  await expect(page.locator('[data-commit="photography"]')).toBeFocused();
});

test("terminal fits a phone viewport and reduced motion keeps ancestry static", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".heartbeat-layer")).toHaveCount(0);
  await page
    .getByLabel("Filter branches", { exact: true })
    .selectOption("photography");
  await page.locator('[data-commit="photography"]').click();
  expect(await page.locator(".ancestry-path").count()).toBeGreaterThan(0);
  await expect(page.locator(".personality-effect")).toHaveCount(0);
  await page.getByRole("button", { name: "Open terminal" }).click();
  const box = await page.locator(".command-terminal").boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(390);
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(844);
  await page.getByLabel("Terminal command").fill("git checkout athlete");
  await page.getByLabel("Terminal command").press("Enter");
  await expect(page.getByLabel("Filter branches", { exact: true })).toHaveValue(
    "athlete",
  );
  await expect(
    page.getByRole("log", { name: "Terminal output" }),
  ).toContainText("Switched to");
  await page.screenshot({
    path: "/private/tmp/portfolio-command-terminal.png",
  });
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollHeight <= innerHeight &&
        document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("minor races are accessible dots with previews, but no graph captions", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page
    .getByLabel("Filter branches", { exact: true })
    .selectOption("athlete");
  await expect(page.locator(".quiet-commit:not(.commit-filtered)")).toHaveCount(
    6,
  );
  await expect(page.locator(".quiet-commit .commit-caption")).toHaveCount(0);
  for (const race of commits.filter(
    (commit) => commit.showLabel === false && commit.branch === "athlete",
  )) {
    await page.locator(`[data-commit="${race.id}"]`).click();
    await expect(page.locator(".preview-event-name")).toHaveText(race.title);
    await expect(page.locator(".preview-date")).toHaveText(race.date);
    await page.getByRole("button", { name: "Close commit details" }).click();
  }
  await page.screenshot({ path: "/private/tmp/portfolio-athlete-quiet.png" });
});

test("captions avoid actual branch and merge strokes across desktop, mobile and zoom", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const size of [
    { width: 1440, height: 1000 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(size);
    for (const zoom of ["100%", "125%", "75%"]) {
      await page.getByRole("button", { name: "Reset timeline view" }).click();
      if (zoom === "125%")
        await page
          .getByRole("button", { name: "Zoom in", exact: true })
          .click();
      if (zoom === "75%")
        await page
          .getByRole("button", { name: "Zoom out", exact: true })
          .click();
      await expect(
        page.getByRole("button", { name: "Reset timeline view" }),
      ).toHaveText(zoom);
      await expect
        .poll(
          async () =>
            page.evaluate(() => {
              const captions = [
                ...document.querySelectorAll(".commit-caption"),
              ].map((node) => ({
                text: node.textContent,
                rect: node.getBoundingClientRect(),
              }));
              const paths = [
                ...document.querySelectorAll(
                  ".graph-lines .branch-path, .graph-lines .merge-path",
                ),
              ];
              const conflicts = [];
              for (const path of paths) {
                const length = path.getTotalLength(),
                  matrix = path.getScreenCTM();
                for (let distance = 0; distance <= length; distance += 5) {
                  const p = path
                    .getPointAtLength(distance)
                    .matrixTransform(matrix);
                  for (const caption of captions) {
                    const r = caption.rect;
                    if (
                      p.x > r.left - 2 &&
                      p.x < r.right + 2 &&
                      p.y > r.top - 2 &&
                      p.y < r.bottom + 2
                    ) {
                      conflicts.push(caption.text);
                      break;
                    }
                  }
                }
              }
              return [...new Set(conflicts)];
            }),
          { timeout: 8000 },
        )
        .toEqual([]);
    }
  }
});

test("athletics is above photography, travel merges in 2018 and graph tails stop at HEAD", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto("/");
  const athleteY = await page
    .locator('[data-commit="trollinger-marathon"]')
    .evaluate((node) => parseFloat(node.parentElement.style.top));
  const photoY = await page
    .locator('[data-commit="photography"]')
    .evaluate((node) => parseFloat(node.parentElement.style.top));
  const lifeY = await page
    .locator('[data-commit="japan"]')
    .evaluate((node) => parseFloat(node.parentElement.style.top));
  expect(athleteY).toBeLessThan(photoY);
  expect(athleteY).toBeLessThan(lifeY);
  await page
    .getByLabel("Filter branches", { exact: true })
    .selectOption("travel");
  await page.locator('[data-commit="first-travels"]').click();
  await expect(page.locator(".preview-date")).toHaveText("2013");
  await expect(
    page.locator('[data-commit="first-travels"] .commit-caption'),
  ).toHaveCount(0);
  await page
    .getByLabel("Filter branches", { exact: true })
    .selectOption("workshop");
  await page.locator('[data-commit="own-workshop"]').click();
  await expect(page.locator(".preview-event-name")).toHaveText(
    eventById("own-workshop").title,
  );
  await expect(page.locator(".details-merge")).toContainText("cabinetmaker");
  await page.getByLabel("Filter branches", { exact: true }).selectOption("all");
  await page.getByLabel("Jump to year", { exact: true }).selectOption("2026");
  await page.locator('[data-commit="still-becoming"]').click();
  await expect(page.locator(".preview-event-name")).toHaveText(
    "age++; wisdom still compiling…",
  );
  for (const name of ["amateur-athlete", "photography", "software-developer"])
    await expect(page.locator(".details-merge")).toContainText(name);
  await page.getByRole("button", { name: "Close commit details" }).click();
  await page.screenshot({ path: "/private/tmp/portfolio-closed-network.png" });
});

test("the life manual and coffee command complete, render safely and stay in shell history", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Open terminal" }).click();
  const input = page.getByLabel("Terminal command");
  const output = page.getByRole("log", { name: "Terminal output" });
  await input.fill("man l");
  await input.press("Tab");
  await expect(input).toHaveValue("man life");
  await input.press("Enter");
  await expect(output).toContainText("LIFE(1)");
  await expect(output).toContainText("--undo");
  await expect(output).toContainText("SEE ALSO");
  await input.fill("sudo make c");
  await input.press("Tab");
  await expect(input).toHaveValue("sudo make coffee");
  await input.press("Enter");
  await expect(output).toContainText("Caffeine dependency satisfied.");
  await expect(output.locator(".art")).toHaveCount(3);
  await expect(output.locator(".steam")).toHaveCount(2);
  await input.press("ArrowUp");
  await expect(input).toHaveValue("sudo make coffee");
  await page.screenshot({ path: "/private/tmp/portfolio-coffee-terminal.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  const terminal = await page.locator(".command-terminal").boundingBox();
  expect(terminal.x).toBeGreaterThanOrEqual(0);
  expect(terminal.x + terminal.width).toBeLessThanOrEqual(390);
  expect(terminal.y + terminal.height).toBeLessThanOrEqual(844);
});

test("every labelled commit shows its own date beneath the title, including birth, merges and HEAD", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const commit of commits.filter((commit) => commit.showLabel !== false)) {
    const caption = page.locator(
      `[data-commit="${commit.id}"] .commit-caption`,
    );
    await expect(caption.locator(".commit-date")).toHaveText(commit.date);
    expect(
      await caption
        .locator(".commit-date")
        .evaluate((node) => getComputedStyle(node).display),
    ).toBe("block");
    const bounds = await caption.evaluate((node) => {
      const title = node.querySelector(".commit-title").getBoundingClientRect();
      const date = node.querySelector(".commit-date").getBoundingClientRect();
      return { titleBottom: title.bottom, dateTop: date.top };
    });
    expect(bounds.dateTop).toBeGreaterThanOrEqual(bounds.titleBottom - 1);
  }
  await expect(page.locator(".quiet-commit .commit-date")).toHaveCount(0);
});

test("travel destinations and software projects are reachable through graph and terminal", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page
    .getByLabel("Filter branches", { exact: true })
    .selectOption("travel");
  await expect(page.locator(".quiet-commit:not(.commit-filtered)")).toHaveCount(
    21,
  );
  await page.locator('[data-commit="travel-middle-east"]').click();
  await expect(page.locator(".preview-date")).toHaveText("2019");
  await expect(page.locator(".preview-summary")).toContainText(
    "Jordan, Israel and Egypt",
  );
  await page.getByRole("button", { name: "Open terminal" }).click();
  const input = page.getByLabel("Terminal command");
  await input.fill("git log");
  await input.press("Enter");
  await expect(page.locator(".shell-events li")).toHaveCount(21);
  await input.fill("git checkout software");
  await input.press("Enter");
  await input.fill("git log");
  await input.press("Enter");
  await expect(page.locator(".shell-events").last().locator("li")).toHaveCount(
    commits.filter((commit) => commit.branch === "software").length,
  );
  await input.fill("git checkout disenginerate");
  await input.press("Enter");
  await input.fill("git log");
  await input.press("Enter");
  await page
    .locator(".shell-events")
    .last()
    .getByRole("button")
    .filter({ hasText: "build: Disenginerate" })
    .click();
  await expect(page.locator(".preview-event-name")).toHaveText("Disenginerate");
  await expect(page.locator(".preview-date")).toHaveText(
    eventById("vulkan-engine").date,
  );
  await page.getByRole("button", { name: "Close commit details" }).click();
  await page.getByLabel("Jump to year", { exact: true }).selectOption("2026");
  await page.screenshot({ path: "/private/tmp/portfolio-projects-dates.png" });
});

test("race photos load on selection, the reading panel stays put and Escape restores graph focus", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const photoRequests = [];
  page.on("request", (request) => {
    if (request.url().includes("/images/races/"))
      photoRequests.push(request.url());
  });
  await page.goto("/");
  await page
    .getByLabel("Filter branches", { exact: true })
    .selectOption("athlete");
  const thun = page.locator('[data-commit="ironman-thun"]');
  await thun.hover();
  await expect(page.locator("#commit-preview")).toBeVisible();
  expect(photoRequests).toEqual([]);
  await page.getByRole("button", { name: "Open commit", exact: true }).click();
  const panel = page.locator("#commit-details");
  await expect(panel).toBeVisible();
  await expect(panel).toBeFocused();
  await expect(page.locator("#commit-preview")).toHaveCount(0);
  const image = panel.locator("img");
  await expect
    .poll(() => image.evaluate((img) => img.complete && img.naturalWidth > 0))
    .toBe(true);
  expect(await image.evaluate((img) => img.currentSrc)).toContain(".avif");
  await expect(image).toHaveAttribute("alt", /Thun/);
  expect(photoRequests.length).toBe(1);
  expect(photoRequests[0]).not.toContain("1440");
  expect(await page.locator(".ancestry-path").count()).toBeGreaterThan(0);
  const panelBefore = await panel.boundingBox();
  await page
    .locator(".graph-scroll")
    .evaluate((node) => (node.scrollLeft -= 150));
  expect(await panel.boundingBox()).toEqual(panelBefore);
  const graph = await page.locator(".graph-scroll").boundingBox();
  expect(graph.x + graph.width).toBeLessThanOrEqual(panelBefore.x + 1);
  await page.screenshot({ path: "/private/tmp/portfolio-thun-details.png" });
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
  await expect(thun).toBeFocused();
  for (const [id, caption] of [
    ["ironman-leipzig", "Ironman 70.3 Leipzig"],
    ["heartbeat-ultra", "Heartbeat Ultra"],
  ]) {
    await page.locator(`[data-commit="${id}"]`).click();
    await expect
      .poll(() =>
        page
          .locator("#commit-details img")
          .evaluate((img) => img.complete && img.naturalWidth > 0),
      )
      .toBe(true);
    await expect(page.locator("#commit-details figcaption")).toContainText(
      caption,
    );
    await page.getByRole("button", { name: "Close commit details" }).click();
  }
});

test("phone detail sheet scrolls independently and keeps the photo uncropped", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page
    .getByLabel("Filter branches", { exact: true })
    .selectOption("athlete");
  await page.locator('[data-commit="heartbeat-ultra"]').click();
  const sheet = page.locator("#commit-details");
  await expect(sheet).toBeVisible();
  expect(
    await sheet.evaluate((node) => node.parentElement === document.body),
  ).toBe(true);
  const rect = await sheet.boundingBox();
  expect(rect.x).toBe(0);
  expect(rect.width).toBe(390);
  expect(rect.y + rect.height).toBeLessThanOrEqual(845);
  await expect(sheet.locator("img")).toHaveCSS("object-fit", "contain");
  const scrollBefore = await page
    .locator(".graph-scroll")
    .evaluate((node) => node.scrollTop);
  await sheet
    .locator(".details-content")
    .evaluate((node) => (node.scrollTop = node.scrollHeight));
  expect(
    await sheet.locator(".details-content").evaluate((node) => node.scrollTop),
  ).toBeGreaterThan(0);
  expect(
    await page.locator(".graph-scroll").evaluate((node) => node.scrollTop),
  ).toBe(scrollBefore);
  await expect(
    sheet.getByRole("button", { name: "Close commit details" }),
  ).toBeInViewport();
  await sheet
    .locator(".details-content")
    .evaluate((node) => (node.scrollTop = 0));
  await expect
    .poll(() =>
      sheet
        .locator("img")
        .evaluate((img) => img.complete && img.naturalWidth > 0),
    )
    .toBe(true);
  await page.screenshot({ path: "/private/tmp/portfolio-heartbeat-sheet.png" });
  await sheet.getByRole("button", { name: "Close commit details" }).click();
  await expect(sheet).toHaveCount(0);
});

test("commit links survive Back, Forward and refresh; hovering creates no history entry", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const japan = page.locator('[data-commit="japan"]');
  await japan.hover();
  await expect(page.locator("#commit-preview")).toBeVisible();
  expect(new URL(page.url()).searchParams.has("commit")).toBe(false);
  await japan.click();
  await expect(page).toHaveURL(/commit=japan/);
  await page.locator('[data-commit="photography"]').click();
  await expect(page).toHaveURL(/commit=photography/);
  await page.goBack();
  await expect(page.locator("#commit-details .preview-event-name")).toHaveText(
    "Move to Japan",
  );
  await page.goBack();
  await expect(page.locator("#commit-details")).toHaveCount(0);
  await page.goForward();
  await expect(page.locator("#commit-details .preview-event-name")).toHaveText(
    "Move to Japan",
  );
  await page.reload();
  await expect(page.locator("#commit-details .preview-event-name")).toHaveText(
    "Move to Japan",
  );
  await page.getByRole("button", { name: "Close commit details" }).click();
  expect(new URL(page.url()).searchParams.has("commit")).toBe(false);
});

test("a shared commit skips the intro, selects a quiet dot and can be copied on desktop or local HTTP", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text) => {
          window.copiedCommitLink = text;
        },
      },
    });
  });
  await page.goto("/?commit=travel-middle-east");
  await expect(page.locator(".portfolio-shell")).toHaveAttribute(
    "data-intro-phase",
    "ready",
  );
  await expect(page.locator("#commit-details .preview-event-name")).toHaveText(
    "Middle East backpacking",
  );
  await expect(
    page.locator('[data-commit="travel-middle-east"]'),
  ).toBeInViewport();
  await page.getByRole("button", { name: "Share commit", exact: true }).click();
  await expect(page.getByText("Link copied.", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => window.copiedCommitLink)).toBe(page.url());
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: undefined,
    });
  });
  await page.getByRole("button", { name: "Share commit", exact: true }).click();
  await expect(page.getByLabel("Commit link", { exact: true })).toHaveValue(
    page.url(),
  );
  await expect(page.getByLabel("Commit link", { exact: true })).toBeFocused();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?commit=ironman-leipzig");
  await expect(page.locator("#commit-details .preview-event-name")).toHaveText(
    "Ironman 70.3 Leipzig",
  );
  await page.getByRole("button", { name: "Close commit details" }).click();
  await expect(
    page.locator('[data-commit="ironman-leipzig"]'),
  ).toBeInViewport();
});

test("commit navigation stays on the branch, updates links and stops at both ends", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?commit=ironman-thun");
  const panel = page.locator("#commit-details");
  await panel.getByRole("button", { name: "Next commit" }).click();
  await expect(page).toHaveURL(/commit=ironman-leipzig/);
  await expect(panel.locator(".details-branch")).toHaveText("amateur-athlete");
  await panel.getByRole("button", { name: "Previous commit" }).click();
  await expect(page).toHaveURL(/commit=ironman-thun/);
  await page.goBack();
  await expect(page).toHaveURL(/commit=ironman-leipzig/);
  await page.setViewportSize({ width: 320, height: 620 });
  await page.goto("/?commit=heartbeat-ultra");
  await expect(
    panel.getByRole("button", { name: "Next commit" }),
  ).toBeDisabled();
  await expect(
    panel.getByRole("button", { name: "Share commit" }),
  ).toBeInViewport();
  await panel.getByRole("button", { name: "Previous commit" }).click();
  await expect(page).toHaveURL(/commit=gaffenberglauf/);
  await page.goto("/?commit=learn-the-craft");
  await expect(
    panel.getByRole("button", { name: "Previous commit" }),
  ).toBeDisabled();
  await expect(page.locator(".merge-underlay")).toHaveCount(0);
});

test("matching commits expose the old project and work descriptions in readable sections", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?commit=vulkan-engine");
  const panel = page.locator("#commit-details");
  await expect(panel.locator(".technology-badges").first()).toContainText(
    "SDLImGuiAssimp",
  );
  await expect(panel.locator(".story-section")).toContainText("demo");
  await page.goto("/?commit=schwarz-it");
  await expect(panel.locator(".story-section")).toHaveCount(2);
  await expect(panel.locator(".story-section").first()).toContainText(
    "June–November 2024",
  );
  await panel.getByText("Developer at Schwarz IT", { exact: true }).click();
  await expect(
    panel.getByText(/Developing an API between MongoDB and Grafana/),
  ).toBeVisible();
  await page.goto("/?commit=42-heilbronn");
  await expect(panel.locator(".story-section")).toHaveCount(9);
  await panel.getByText("Transcendence", { exact: true }).click();
  await expect(
    panel.getByText("Adding chat, user profiles and friend lists.", {
      exact: true,
    }),
  ).toBeVisible();
  await page.screenshot({
    path: "/private/tmp/portfolio-legacy-project-details.png",
  });
});

test("graph scrollbars are hidden while wheel scrolling and the explorer still navigate", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const graph = page.locator(".graph-scroll");
  await expect(graph).toHaveCSS("scrollbar-width", "none");
  await expect(graph).toHaveCSS("overflow-x", "auto");
  await expect(graph).toHaveCSS("overflow-y", "auto");
  await graph.evaluate((node) => node.scrollTo({ left: 600, top: 100 }));
  // Wheel over empty graph space: a hovered caption opens its own scrollable card.
  const point = await graph.evaluate((node) => {
    const box = node.getBoundingClientRect();
    for (const fraction of [0.85, 0.65, 0.45]) {
      const x = box.left + box.width * fraction,
        y = box.top + box.height * 0.8;
      const target = document.elementFromPoint(x, y);
      if (
        target?.closest(".graph-scroll") === node &&
        !target.closest(".commit-button")
      )
        return { x, y };
    }
    return null;
  });
  expect(point).not.toBeNull();
  await page.mouse.move(point.x, point.y);
  await expect(page.locator("#commit-preview")).toHaveCount(0);
  await page.mouse.wheel(220, 120);
  await expect
    .poll(() => graph.evaluate((node) => node.scrollLeft))
    .toBeGreaterThan(700);
  await expect
    .poll(() => graph.evaluate((node) => node.scrollTop))
    .toBeGreaterThan(150);
  const before = await graph.evaluate((node) => node.scrollLeft);
  const overview = await page.locator(".overview").boundingBox();
  await page.mouse.move(
    overview.x + overview.width * 0.8,
    overview.y + overview.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(
    overview.x + overview.width * 0.9,
    overview.y + overview.height / 2,
    { steps: 5 },
  );
  await page.mouse.up();
  await expect
    .poll(() => graph.evaluate((node) => node.scrollLeft))
    .toBeGreaterThan(before);
  await page.goto("/?commit=42-heilbronn");
  await expect(page.locator(".details-content")).toHaveCSS(
    "overflow-y",
    "auto",
  );
  await expect(page.locator(".details-content")).not.toHaveCSS(
    "scrollbar-width",
    "none",
  );
});

test("About is an expanded commit with an on-demand portrait and working dismissal on desktop and phone", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const portraitRequests = [];
  page.on("request", (request) => {
    if (request.url().includes("/images/about/"))
      portraitRequests.push(request.url());
  });
  await page.goto("/");
  expect(portraitRequests).toEqual([]);
  const launcher = page.getByRole("button", { name: "About me", exact: true });
  await launcher.click();
  const dialog = page.getByRole("dialog", { name: "Hi, I’m Zsolt." });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("git show");
  await expect(dialog).toContainText("life:ABOUT.md");
  await expect(dialog).toContainText("feat: keep learning, keep making");
  await expect(dialog.getByRole("link", { name: /^GitHub/ })).toHaveAttribute(
    "href",
    "https://github.com/zstenger93",
  );
  await expect(dialog.getByRole("link", { name: /^GitHub/ })).toHaveCSS(
    "font-family",
    /Manrope/,
  );
  const portrait = dialog.getByRole("img");
  await expect
    .poll(() =>
      portrait.evaluate((img) => img.complete && img.naturalWidth > 0),
    )
    .toBe(true);
  await expect(portrait).toHaveAttribute("alt", /orange neck warmer and medal/);
  expect(portraitRequests.length).toBe(1);
  const desktop = await dialog.boundingBox();
  expect(desktop.x).toBeGreaterThanOrEqual(0);
  expect(desktop.y + desktop.height).toBeLessThanOrEqual(1001);
  await page.screenshot({
    path: "/private/tmp/portfolio-about-commit-desktop.png",
  });
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(launcher).toBeFocused();
  for (const height of [844, 620]) {
    await page.setViewportSize({ width: 390, height });
    await launcher.click();
    await expect(dialog).toBeVisible();
    const mobile = await dialog.boundingBox();
    expect(mobile.x).toBeGreaterThanOrEqual(0);
    expect(mobile.x + mobile.width).toBeLessThanOrEqual(390);
    expect(mobile.y + mobile.height).toBeLessThanOrEqual(height + 1);
    expect(
      await dialog
        .locator(".about-commit-scroll")
        .evaluate((node) => node.scrollWidth <= node.clientWidth),
    ).toBe(true);
    await dialog
      .locator(".about-commit-scroll")
      .evaluate((node) => (node.scrollTop = node.scrollHeight));
    await expect(
      dialog.getByRole("link", { name: /^Connect on LinkedIn/ }),
    ).toBeInViewport();
    await dialog
      .locator(".about-commit-scroll")
      .evaluate((node) => (node.scrollTop = 0));
    if (height === 844)
      await page.screenshot({
        path: "/private/tmp/portfolio-about-commit-phone.png",
      });
    await dialog.getByRole("button", { name: "Close about me" }).click();
    await expect(launcher).toBeFocused();
  }
});

test("the athlete branch leaves life at a visible, inspectable junction", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?commit=athlete-start");
  const node = page.locator('[data-commit="athlete-start"]');
  await expect(node).toBeInViewport();
  await expect(node.locator(".commit-dot")).toHaveCSS("width", "15px");
  await expect(node.locator(".merge-center")).toHaveCount(1);
  await expect(node.locator(".commit-caption")).toHaveCount(0);
  await expect(page.locator("#commit-details .details-subject")).toHaveText(
    "git switch -c amateur-athlete",
  );
  await expect(page.locator("#commit-details .details-merge")).toContainText(
    "BRANCHES FROM HERE",
  );
  await expect(page.locator("#commit-details .details-merge")).toContainText(
    "amateur-athlete",
  );
  await page.getByRole("button", { name: "Close commit details" }).click();
  await page.screenshot({
    path: "/private/tmp/portfolio-athlete-start-junction.png",
  });
});

test("About shows confirmed human languages and documented stacks also appear on project commits", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "About me", exact: true }).click();
  const languages = page.getByRole("region", {
    name: "Human languages",
    exact: true,
  });
  await expect(languages).toContainText("HungarianNative");
  await expect(languages).toContainText("EnglishNear-native");
  await expect(languages).toContainText("GermanB1");
  await expect(
    page.getByRole("region", { name: "Languages and tools from my projects" }),
  ).toContainText("Vulkan");
  await page.getByRole("button", { name: "Close about me" }).click();
  await page
    .getByLabel("Filter branches", { exact: true })
    .selectOption("disenginerate");
  await page.locator('[data-commit="vulkan-engine"]').hover();
  await expect(
    page.locator("#commit-preview .technology-badges"),
  ).toContainText(`+${technologiesFor(eventById("vulkan-engine")).length - 3}`);
  await page.locator('[data-commit="vulkan-engine"]').click();
  const badges = page.locator(
    "#commit-details .details-intro .technology-badges",
  );
  for (const name of ["C++", "Vulkan", "SDL", "ImGui", "Assimp"])
    await expect(badges).toContainText(name);
});

test("cabinetmaking rejoins the reopened workshop without duplicate pause stories or unwanted captions", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?commit=own-workshop");
  await expect(page.locator("#commit-details .preview-event-name")).toHaveText(
    eventById("own-workshop").title,
  );
  await expect(page.locator("#commit-details .details-merge")).toContainText(
    "cabinetmaker",
  );
  await expect(
    page.locator('.graph-lines .branch-path[stroke-dasharray="5 7"]'),
  ).toHaveCount(1);
  await expect(page.locator('[data-commit="cabinetmaking-pause"]')).toHaveCount(
    0,
  );
  await expect(page.locator('[data-commit="workshop-germany"]')).toHaveCount(0);
  await expect(
    page.locator('[data-commit="japan-work-complete"] .commit-caption'),
  ).toHaveCount(0);
  await expect(
    page.locator('[data-commit="high-school"] .commit-title'),
  ).toHaveText("High School");
  await expect(
    page.getByText(
      "Different paths. Unexpected connections. One ongoing story.",
      { exact: true },
    ),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Close commit details" }).click();
  await page.screenshot({
    path: "/private/tmp/portfolio-cabinetmaker-rejoin.png",
  });
  await page.getByRole("button", { name: "Log", exact: true }).click();
  await expect(
    page.locator('[data-log-commit="cabinetmaking-pause"]'),
  ).toHaveCount(0);
  await expect(page.locator('.log-rail[stroke-dasharray="3 5"]')).toHaveCount(
    1,
  );
  await page.goto("/?commit=travel-france-2026");
  await expect(page.locator(".preview-event-name")).toHaveText("France");
  await expect(page.locator(".preview-date")).toHaveText("2026");
});

test("the final caption sits beside HEAD inside its own gutter at every zoom", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?commit=still-becoming");
  await page.getByRole("button", { name: "Close commit details" }).click();
  for (const size of [
    { width: 1920, height: 1080 },
    { width: 1440, height: 1000 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(size);
    for (const zoom of ["100%", "75%", "125%"]) {
      await page.getByRole("button", { name: "Reset timeline view" }).click();
      if (zoom === "75%")
        await page
          .getByRole("button", { name: "Zoom out", exact: true })
          .click();
      if (zoom === "125%")
        await page
          .getByRole("button", { name: "Zoom in", exact: true })
          .click();
      await page.locator(".graph-scroll").focus();
      await page.keyboard.press("End");
      await expect
        .poll(() =>
          page.locator('[data-commit="still-becoming"]').evaluate((node) => {
            const dot = node
              .querySelector(".commit-dot")
              .getBoundingClientRect();
            const caption = node
              .querySelector(".commit-caption")
              .getBoundingClientRect();
            const viewport = document
              .querySelector(".graph-scroll")
              .getBoundingClientRect();
            return (
              caption.left > dot.right &&
              Math.abs(
                caption.top + caption.height / 2 - (dot.top + dot.height / 2),
              ) < 2 &&
              caption.right <= viewport.right - 8
            );
          }),
        )
        .toBe(true);
      await expect(
        page.locator('[data-commit="still-becoming"] .commit-title'),
      ).toHaveText("age++;\nwisdom still compiling…");
    }
  }
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.getByRole("button", { name: "Reset timeline view" }).click();
  await page.locator(".graph-scroll").focus();
  await page.keyboard.press("End");
  await page.screenshot({
    path: "/private/tmp/portfolio-head-caption-beside-node.png",
  });
});

test("the title resolves a brief conflict, respects its cooldown and stays static with reduced motion", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/?commit=ironman-thun");
  const title = page.locator(".conflict-title");
  const bounds = await title.boundingBox();
  await title.hover();
  await expect(title).toHaveAttribute("data-conflict-phase", "conflict");
  await expect(title.locator(".fragment-top")).toHaveText("[conflict]");
  await expect(page.locator(".details-eyebrow")).toHaveCount(0);
  const animatedBounds = await title.boundingBox();
  expect(animatedBounds.width).toBe(bounds.width);
  expect(animatedBounds.height).toBe(bounds.height);
  await page.screenshot({ path: "/private/tmp/portfolio-title-conflict.png" });
  await page.clock.fastForward(900);
  await expect(title).toHaveAttribute("data-conflict-phase", "resolved");
  await page.clock.fastForward(600);
  await expect(title).toHaveAttribute("data-conflict-phase", "idle");
  await title.click();
  await expect(title).toHaveAttribute("data-conflict-phase", "idle");
  await page.clock.fastForward(16000);
  await title.focus();
  await title.click();
  await expect(title).toHaveAttribute("data-conflict-phase", "conflict");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(title).toHaveAttribute("data-conflict-phase", "idle");
  await page.clock.fastForward(16000);
  await title.click();
  await expect(title).toHaveAttribute("data-conflict-phase", "idle");
  await page.setViewportSize({ width: 320, height: 620 });
  await expect(title).toBeInViewport();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("hackathon photos browse individually, keep keyboard focus and reset on commit navigation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const requested = [];
  page.on("request", (request) => {
    if (/\/images\/software\/hackathon-/.test(request.url()))
      requested.push(request.url());
  });
  await page.goto("/?commit=audi-kreathon");
  const card = page.locator("#commit-details");
  const image = card.locator("img");
  await image.evaluate((img) => img.decode());
  await expect(image).toHaveAttribute("src", /hackathon-presentation/);
  expect(requested).toHaveLength(1);
  const navigation = card.getByRole("navigation", { name: "Commit photos" });
  const previous = navigation.getByRole("button", { name: "Previous photo" });
  const next = navigation.getByRole("button", { name: "Next photo" });
  await expect(previous).toBeDisabled();
  await next.focus();
  await page.keyboard.press("Enter");
  await expect(next).toBeFocused();
  await expect(image).toHaveAttribute("src", /hackathon-logistics/);
  await image.evaluate((img) => img.decode());
  await expect(next).toBeDisabled();
  await expect(navigation.getByRole("status")).toHaveText("2 / 2");
  await previous.click();
  await expect(image).toHaveAttribute("src", /hackathon-presentation/);
  await card.getByRole("button", { name: /Previous commit/ }).click();
  await expect(page).toHaveURL(/commit=porsche-hackathon/);
  await expect(navigation).toHaveCount(0);
  await card.getByRole("button", { name: /Next commit/ }).click();
  await expect(image).toHaveAttribute("src", /hackathon-presentation/);
  await expect(navigation.getByRole("status")).toHaveText("1 / 2");
  await page.setViewportSize({ width: 390, height: 844 });
  await next.click();
  await image.evaluate((img) => img.decode());
  await expect(navigation.getByRole("status")).toHaveText("2 / 2");
  await expect(next).toBeInViewport();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: "/private/tmp/portfolio-hackathon-gallery-phone.png",
  });
});
