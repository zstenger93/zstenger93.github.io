import { expect, test } from "@playwright/test";
import { branches, commits } from "../../src/timeline/data.js";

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
  await expect(page.locator('.frame-stroke')).toHaveCSS('animation-name', 'draw-panel');
  await expect(page.locator('.divider-stroke').first()).toHaveCSS('animation-name', 'draw-panel');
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

test("hover and focus preview commits, clicks pin, Escape dismisses, About is usable", async ({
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
  await expect(page.getByText("Preview pinned", { exact: true })).toBeVisible();
  await page.mouse.move(20, 20);
  await page.waitForTimeout(250);
  await expect(page.locator("#commit-preview")).toBeVisible();
  await page.getByRole("button", { name: "Close commit preview" }).click();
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

test("touch layout has no page overflow and tap previews remain inside the graph", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.goto("/");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.locator('[data-commit="hello-world"]').tap();
  await expect(page.locator("#commit-preview")).toBeVisible();
  await expect(page.getByText("Preview pinned", { exact: true })).toBeVisible();
  const card = await page.locator("#commit-preview").boundingBox();
  const stage = await page.locator(".graph-stage").boundingBox();
  expect(card.x).toBeGreaterThanOrEqual(stage.x);
  expect(card.x + card.width).toBeLessThanOrEqual(stage.x + stage.width);
  expect(card.y + card.height).toBeLessThanOrEqual(stage.y + stage.height);
  await page.getByRole("button", { name: "Close commit preview" }).tap();
  await page.getByLabel("Jump to year", { exact: true }).selectOption("2026");
  expect(
    await page.locator(".graph-scroll").evaluate((node) => node.scrollLeft),
  ).toBeGreaterThan(500);
  await page.locator('[data-commit="still-becoming"]').tap();
  await expect(page.locator("#commit-preview")).toContainText(
    "life: the story continues",
  );
  await expect(page.getByText("Preview pinned", { exact: true })).toBeVisible();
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
    "2010 – February 2020",
  );
  await filter.selectOption("hospitality");
  await page.locator('[data-commit="peace-house"]').click();
  await expect(page.locator(".preview-date")).toHaveText("February–April 2020");
  await filter.selectOption("athlete");
  await expect(page.locator(".commit:not(.commit-filtered)")).toHaveCount(7);
  await expect(page.locator(".race-commit .commit-date")).toHaveCount(7);
  for (const race of commits.filter(({ branch }) => branch === "athlete")) {
    await expect(
      page.locator(`[data-commit="${race.id}"] .commit-date`),
    ).toHaveText(race.date);
    await page.locator(`[data-commit="${race.id}"]`).click();
    await expect(page.locator(".preview-date")).toHaveText(race.date);
    await expect(page.locator(".preview-summary")).toContainText("Completed");
    await page.getByRole("button", { name: "Close commit preview" }).click();
  }
  await page.screenshot({
    path: "/private/tmp/portfolio-athlete.png",
    fullPage: true,
  });
});

test('the page fits the viewport while graph panning and overview work in both directions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const size of [{ width: 1440, height: 900 }, { width: 1024, height: 768 }, { width: 390, height: 844 }, { width: 390, height: 620 }]) {
    await page.setViewportSize(size);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const footer = await page.locator('.site-footer').boundingBox();
    expect(footer.y + footer.height).toBeLessThanOrEqual(size.height + 1);
    expect(await page.locator('.graph-scroll').evaluate(node => node.clientHeight)).toBeGreaterThan(120);
  }
  await page.getByLabel('Filter branches', { exact: true }).selectOption('athlete');
  await expect.poll(() => page.locator('.graph-scroll').evaluate(node => node.scrollTop)).toBeGreaterThan(200);
  await page.getByLabel('Filter branches', { exact: true }).selectOption('buildingcarpenter');
  await expect.poll(() => page.locator('.graph-scroll').evaluate(node => node.scrollTop)).toBeLessThan(80);
  await page.locator('.graph-scroll').focus();
  await page.keyboard.press('ArrowDown');
  await expect.poll(() => page.locator('.graph-scroll').evaluate(node => node.scrollTop)).toBeGreaterThan(80);
});

test('frame is traced during assembly and live signals can be paused', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('zsolt-life-intro-v3', 'seen'));
  await page.goto('/');
  await expect(page.locator('.signal-layer')).toHaveCount(1);
  await expect(page.locator('.signal-packet').first()).toHaveCSS('animation-name', 'signal-flow');
  const packet = page.locator('.signal-packet').first();
  const initialOffset = await packet.evaluate(node => getComputedStyle(node).strokeDashoffset);
  await page.waitForTimeout(120);
  expect(await packet.evaluate(node => getComputedStyle(node).strokeDashoffset)).not.toBe(initialOffset);
  await page.getByRole('button', { name: 'Pause branch signals' }).click();
  await expect(page.locator('.signal-layer')).toHaveCount(0);
  await page.getByRole('button', { name: 'Resume branch signals' }).click();
  await expect(page.locator('.signal-layer')).toHaveCount(1);
  await page.getByLabel('Filter branches', { exact: true }).selectOption('cabinetmaker');
  await expect(page.locator('.merge-signal.branch-dimmed').first()).toHaveCSS('opacity', '0.06');
  await expect.poll(() => page.locator('.graph-scroll').evaluate(node => node.scrollTop)).toBe(0);
  await page.locator('[data-commit="cabinetmaking"]').click();
  await expect(page.locator('.commit-quip')).toContainText('Measure twice. Commit once.');
  await expect(page.locator('.commit-preview')).toHaveCSS('opacity', '1');
  await page.screenshot({path:'/private/tmp/portfolio-viewport.png'});
});
