import { selectBranch, navigateToYear } from "./navigation.js";
import { expect, test } from "@playwright/test";
import { commits } from "../../src/timeline/data.js";

const onBranch = (id) => commits.filter((commit) => commit.branch === id).length;

test("phones default to compact history, preserve topology, fold years and remember the graph option", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const log = page.getByRole("region", {
    name: "Compact life history, newest first",
  });
  await expect(log).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Log", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".graph-scroll")).toBeHidden();
  await expect(page.locator(".timeline-navigation")).toBeHidden();
  await expect(log.locator(".log-row").first()).toContainText(
    "age++; wisdom still compiling…",
  );
  expect(await log.locator(".log-rail").count()).toBeGreaterThan(70);
  await log.getByRole("button", { name: "Collapse 2026 commits" }).click();
  await expect(
    log.getByRole("button", { name: "Expand 2026 commits" }),
  ).toHaveAttribute("aria-expanded", "false");
  await expect(log.locator('[data-log-commit="ironman-thun"]')).toHaveCount(0);
  await log.getByRole("button", { name: "Expand 2026 commits" }).click();
  await expect(log.locator('[data-log-commit="ironman-thun"]')).toHaveCount(1);
  await page.screenshot({ path: "/private/tmp/portfolio-compact-phone.png" });
  await page.getByRole("button", { name: "Graph", exact: true }).click();
  await expect(log).toHaveCount(0);
  await expect(page.locator(".graph-scroll")).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Graph", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Log", exact: true }).click();
  await page.reload();
  await expect(log).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <= innerWidth &&
        document.documentElement.scrollHeight <= innerHeight,
    ),
  ).toBe(true);
});

test("compact selection supports shared details, Back/Forward, year jumps, filtering and focus return", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?commit=ironman-thun");
  const log = page.locator(".compact-log");
  await expect(log).toBeVisible();
  await expect(page.locator("#commit-details .preview-event-name")).toHaveText(
    "Ironman Thun",
  );
  await page.getByRole("button", { name: "Close commit details" }).click();
  await expect(log.locator('[data-log-commit="ironman-thun"]')).toBeFocused();
  await expect(
    log.locator('[data-log-commit="ironman-thun"]'),
  ).toBeInViewport();
  await navigateToYear(page, "2018");
  await expect(log.locator('[data-log-year="2018"]')).toBeInViewport();
  await log.locator('[data-log-commit="photography"]').click();
  await expect(page).toHaveURL(/commit=photography/);
  await expect(page.locator("#commit-details .preview-event-name")).toHaveText(
    "Finally found my focus",
  );
  await page.goBack();
  await expect(page.locator("#commit-details")).toHaveCount(0);
  await page.goForward();
  await expect(page.locator("#commit-details")).toBeVisible();
  await page.getByRole("button", { name: "Close commit details" }).click();
  await selectBranch(page, "software");
  await expect(log.locator(".log-row")).toHaveCount(onBranch("software"));
  await expect(
    log.locator('[data-log-commit="vulkan-from-scratch"] .technology-badges'),
  ).toContainText("C++");
  await selectBranch(page, "disenginerate");
  await expect(log.locator(".log-row")).toHaveCount(onBranch("disenginerate"));
  await expect(log.locator(".technology-badges").first()).toContainText(
    "Vulkan",
  );
  await log.locator('[data-log-commit="vulkan-engine"]').click();
  await expect(page.locator("#commit-details .preview-event-name")).toHaveText(
    "Disenginerate",
  );
  await page.getByRole("button", { name: "Close commit details" }).click();
  await selectBranch(page, "software");
  await log.locator('[data-log-commit="disenginerate-start"]').focus();
  await page.keyboard.press("ArrowDown");
  await expect(log.locator('[data-log-commit="schwarz-it"]')).toBeFocused();
});

test("desktop keeps the horizontal default and compact layout fits very short phones", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".graph-scroll")).toBeVisible();
  await expect(page.locator(".compact-log")).toHaveCount(0);
  await page.setViewportSize({ width: 320, height: 620 });
  await expect(page.locator(".compact-log")).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <= innerWidth &&
        document.documentElement.scrollHeight <= innerHeight,
    ),
  ).toBe(true);
  await selectBranch(page, "software");
  const overlaps = await page
    .locator(".log-row")
    .evaluateAll((nodes) =>
      nodes
        .slice(1)
        .some(
          (node, index) =>
            nodes[index].getBoundingClientRect().bottom >
            node.getBoundingClientRect().top + 1,
        ),
    );
  expect(overlaps).toBe(false);
  await page.screenshot({
    path: "/private/tmp/portfolio-compact-small-phone.png",
  });
});

test("compact rows contain their text on narrow phones and the shared heartbeat follows the projected rails", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 620 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const overflows = await page.locator(".log-row").evaluateAll((nodes) =>
    nodes.flatMap((node) => {
      const box = node.getBoundingClientRect();
      const children = [...node.children].map((child) =>
        child.getBoundingClientRect(),
      );
      return children.some(
        (rect) => rect.top < box.top - 1 || rect.bottom > box.bottom + 1,
      )
        ? [node.textContent]
        : [];
    }),
  );
  expect(overflows).toEqual([]);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/?commit=athlete-start");
  await expect(page.locator(".log-ancestor").first()).toHaveCount(1);
  await expect(page.locator(".log-pulse").first()).toHaveCount(1);
  const start = await page.locator(".log-pulse").first().getAttribute("cy");
  await expect
    .poll(() => page.locator(".log-pulse").first().getAttribute("cy"))
    .not.toBe(start);
});

test("the phone intro draws history from the origin and finishes at the newest commits", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  // Paused, so a loaded machine cannot run the intro past the next check.
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
  await page.goto("/");
  await expect(
    page.getByRole("dialog", { name: "Pushing a life in branches" }),
  ).toBeVisible();
  await page.clock.runFor(4000);
  await expect(
    page.getByRole("dialog", { name: "Pushing a life in branches" }),
  ).toHaveCount(0);
  await expect(page.locator(".portfolio-shell")).toHaveAttribute(
    "data-intro-phase",
    "graph",
  );
  await expect(page.locator(".compact-log")).toHaveAttribute("inert", "");
  await expect
    .poll(() => page.locator(".compact-log").evaluate((node) => node.scrollTop))
    .toBeGreaterThan(1000);
  await page.screenshot({ path: "/private/tmp/portfolio-compact-intro.png" });
  await page.clock.runFor(4500);
  await expect(page.locator(".portfolio-shell")).toHaveAttribute(
    "data-intro-phase",
    "ready",
    { timeout: 10000 },
  );
  await expect(page.locator(".compact-log")).not.toHaveAttribute("inert", "");
  await expect(
    page.locator('[data-log-commit="still-becoming"]'),
  ).toBeInViewport();
  expect(errors).toEqual([]);
});
