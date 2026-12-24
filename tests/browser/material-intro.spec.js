import { expect, test } from "@playwright/test";
import { INTRO_SPEED } from "../../src/timeline/intro.js";

// Times below are on the intro's own 1x timeline.
const run = (page, ms) => page.clock.runFor(Math.round(ms / INTRO_SPEED));

test("material intro morphs within the existing terminal duration", async ({
  page,
}) => {
  // Screenshot and rendering time must not advance the intro between checks.
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
  await page.goto("/");
  const material = page.locator(".intro-material");
  await run(page, 700);
  await expect(material).toHaveAttribute("data-material-phase", "wood");
  const grain = await material.locator("path").first().getAttribute("d");
  await page.screenshot({ path: "/private/tmp/portfolio-material-wood.png" });
  await run(page, 1900);
  await expect(material).toHaveAttribute("data-material-phase", "circuit");
  expect(await material.locator("path").first().getAttribute("d")).not.toBe(
    grain,
  );
  await page.screenshot({
    path: "/private/tmp/portfolio-material-circuit.png",
  });
  await run(page, 2500);
  await expect(material).toHaveAttribute("data-material-phase", "branches");
  await page.screenshot({
    path: "/private/tmp/portfolio-material-branches.png",
  });
  await run(page, 650);
  const handoffError = await page.evaluate(() => {
    const materialPath = document.querySelector(".intro-material path");
    const numbers = materialPath
      .getAttribute("d")
      .match(/-?\d+(?:\.\d+)?/g)
      .map(Number);
    const rail = document.querySelector(".graph-lines .branch-path");
    const origin = rail
      .getPointAtLength(0)
      .matrixTransform(rail.getScreenCTM());
    return Math.hypot(numbers[0] - origin.x, numbers[1] - origin.y);
  });
  expect(handoffError).toBeLessThan(1);
  await page.screenshot({
    path: "/private/tmp/portfolio-material-handoff.png",
  });
  await run(page, 350);
  await expect(material).toBeVisible();
  await run(page, 600);
  await expect(material).toHaveCount(0);
});

test("nested missing pages return a real 404 and link home", async ({
  page,
}) => {
  const response = await page.goto("/missing/branch");
  expect(response.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "Detached HEAD." }),
  ).toBeVisible();
  await page.screenshot({ path: "/private/tmp/portfolio-detached-head.png" });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("link", { name: "Return to the timeline" }).click();
  await expect(page.locator(".portfolio-shell")).toBeVisible();
});

test("Strava and the unfinished CNC chapter are accessible", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?commit=cnc-stash");
  await expect(page.locator("#commit-details")).toContainText(
    "404: interest not found.",
  );
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "About me", exact: true }).click();
  await expect(page.getByRole("link", { name: /^Strava/ })).toHaveAttribute(
    "href",
    "https://www.strava.com/athletes/168714238",
  );
});

test("side projects support pause, keyboard movement, scope creep and reset", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const legendRows = await page
    .locator(".graph-legend button")
    .evaluateAll((nodes) => [
      ...new Set(
        nodes.map((node) =>
          Math.round(
            node.getBoundingClientRect().top +
              node.getBoundingClientRect().height / 2,
          ),
        ),
      ),
    ]);
  expect(legendRows.length).toBeLessThanOrEqual(2);
  expect(
    await page
      .locator(".graph-legend")
      .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  ).toBe(true);
  await page
    .getByRole("button", { name: "Open terminal", exact: true })
    .click();
  const input = page.getByRole("textbox", { name: "Terminal command" });
  await input.fill("cat .gitignore");
  await input.press("Enter");
  await expect(page.getByRole("log")).toContainText("three-body-problem");
  await input.fill("three-body-problem");
  await input.press("Enter");
  const experiment = page.getByRole("region", {
    name: "The Three Side-Project Problem",
  });
  await expect(experiment).toBeVisible();
  await expect(
    experiment.getByRole("button", { name: "Resume orbits" }),
  ).toBeVisible();
  const node = experiment.getByRole("button", {
    name: "Move Disenginerate with arrow keys or drag",
  });
  const before = await node.locator("..").getAttribute("transform");
  await node.focus();
  await node.press("ArrowRight");
  expect(await node.locator("..").getAttribute("transform")).not.toBe(before);
  await experiment
    .getByRole("button", { name: "Start a third project" })
    .click();
  await expect(experiment.locator(".project-body")).toHaveCount(3);
  await experiment.getByRole("button", { name: "Resume orbits" }).click();
  await page.waitForTimeout(300);
  await experiment.getByRole("button", { name: "Pause orbits" }).click();
  await page.screenshot({ path: "/private/tmp/portfolio-three-projects.png" });
  await experiment.getByRole("button", { name: "Reset priorities" }).click();
  await expect(experiment.locator(".project-body")).toHaveCount(2);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(experiment).toBeVisible();
  expect(
    await experiment.evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
});

test("desktop graph fits every rail vertically with readable flexible branch labels", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const size of [
    { width: 1366, height: 768 },
    { width: 1920, height: 1080 },
  ]) {
    await page.setViewportSize(size);
    await expect
      .poll(() =>
        page
          .locator(".graph-scroll")
          .evaluate((el) => el.scrollHeight - el.clientHeight),
      )
      .toBeLessThanOrEqual(1);
    await expect(
      page.getByText("Scroll to explore", { exact: false }),
    ).toHaveCount(0);
    const font = await page
      .locator(".graph-legend button")
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(font).toBeGreaterThanOrEqual(11);
    const positions = await page
      .locator(".commit-caption")
      .evaluateAll((nodes) => {
        const container = document
          .querySelector(".graph-scroll")
          .getBoundingClientRect();
        return nodes
          .filter((node) => {
            const r = node.getBoundingClientRect();
            return r.top < container.top - 1 || r.bottom > container.bottom + 1;
          })
          .map((node) => node.textContent);
      });
    expect(positions).toEqual([]);
    await page.screenshot({
      path: `/private/tmp/portfolio-fit-${size.width}.png`,
    });
  }
});

test("phone material follows vertical grain into the compact log rails", async ({ page }) => {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  // Paused, so a loaded machine cannot run the intro past the next check.
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
  await page.goto("/");
  const material = page.locator(".intro-material");
  await expect(material).toHaveAttribute("data-material-layout", "vertical");
  await run(page, 700);
  const coordinates = await material.locator(":scope > g > path").first().getAttribute("d");
  const numbers = coordinates.match(/-?\d+(?:\.\d+)?/g).map(Number);
  expect(Math.abs(numbers.at(-1) - numbers[1])).toBeGreaterThan(800);
  expect(Math.abs(numbers.at(-2) - numbers[0])).toBeLessThan(30);
  await page.screenshot({ path: "/private/tmp/portfolio-phone-vertical-wood.png" });
  await run(page, 2000);
  await page.screenshot({ path: "/private/tmp/portfolio-phone-vertical-circuit.png" });
  await run(page, 3000);
  const railX = await material.locator(":scope > g > path").evaluateAll(paths => Math.max(...paths.flatMap(path => path.getAttribute('d').match(/-?\d+(?:\.\d+)?/g).map(Number).filter((_, i) => i % 2 === 0))));
  expect(railX).toBeLessThan(195);
  await page.screenshot({ path: "/private/tmp/portfolio-phone-vertical-handoff.png" });
  await page.clock.runFor(8000);
  await expect(material).toHaveCount(0);
  await expect(page.locator(".compact-log")).toBeVisible();
  await expect(page.locator(".portfolio-shell")).toHaveAttribute("data-intro-phase", "ready");
  expect(errors).toEqual([]);
});
