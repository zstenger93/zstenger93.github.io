import { expect, test } from "@playwright/test";

test("branch row separators align after the first intro without an interaction", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  // Paused, so a loaded machine cannot run the intro past the next check.
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".panel-drawing path")).toHaveCount(3);
  await expect(page.locator(".portfolio-shell")).toHaveAttribute("data-intro-phase", "terminal");

  await page.clock.fastForward(14000);
  await expect(page.locator(".portfolio-shell")).toHaveAttribute("data-intro-phase", "ready");
  await page.locator(".graph-legend").evaluate(async (legend) => {
    await Promise.all(legend.getAnimations({ subtree: true }).map((animation) => animation.finished.catch(() => {})));
  });

  const alignment = await page.locator(".graph-panel").evaluate((panel) => {
    const top = panel.getBoundingClientRect().top;
    const expected = [
      panel.querySelector(".graph-toolbar").getBoundingClientRect().bottom - top,
      panel.querySelector(".graph-legend").getBoundingClientRect().bottom - top,
      panel.querySelector(".timeline-navigation").getBoundingClientRect().top - top,
    ];
    const drawn = [...panel.querySelectorAll(".divider-stroke")]
      .map((path) => path.getBBox().y);
    return expected.map((position, index) => Math.abs(position - drawn[index]));
  });
  expect(Math.max(...alignment)).toBeLessThanOrEqual(1);
});
