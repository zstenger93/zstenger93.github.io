import { test, expect } from "@playwright/test";

test("oneline logs render a short identifier and subject on one row", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Open terminal", exact: true }).click();
  const input = page.getByRole("textbox", { name: "Terminal command" });
  await input.fill("git log --oneline");
  await input.press("Enter");
  const row = page.locator(".shell-oneline button").first();
  await row.scrollIntoViewIfNeeded();
  await expect(row.locator(".shell-hash")).toHaveText(/^[0-9a-f]{7}$/);
  await expect(row.locator(".shell-subject")).not.toHaveText("");
  await expect(row.locator("small")).toHaveCount(0);
  expect(await row.evaluate(el => el.getBoundingClientRect().height)).toBeLessThan(35);
  await page.screenshot({ path: "/private/tmp/portfolio-oneline.png" });
});

test("HEAD keeps two title lines and the Japan captions stay aligned", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const size of [{ width: 1440, height: 1000 }, { width: 1366, height: 768 }]) {
    await page.setViewportSize(size);
    const title = page.locator(".commit:has(.head-tag) .commit-title");
    await expect(title).toHaveCSS("white-space", "pre-line");
    expect(await title.evaluate(el => el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight))).toBeCloseTo(2, 1);
    const japan = page.locator('[data-commit="japan"]');
    await japan.scrollIntoViewIfNeeded();
    await expect.poll(() => japan.evaluate(el => {
      const caption = el.querySelector('.commit-caption').getBoundingClientRect();
      const dot = el.querySelector('.commit-dot').getBoundingClientRect();
      return Math.abs(caption.left - (dot.left + dot.width / 2) - 12);
    })).toBeLessThan(2);
    const pause = page.locator('[data-commit="workshop-pause"]');
    await expect.poll(() => pause.evaluate(el => {
      const caption = el.querySelector('.commit-caption').getBoundingClientRect();
      const dot = el.querySelector('.commit-dot').getBoundingClientRect();
      return Math.abs(caption.left + caption.width / 2 - (dot.left + dot.width / 2));
    })).toBeLessThan(2);
    await page.screenshot({ path: `/private/tmp/portfolio-japan-${size.width}.png` });
  }
});
