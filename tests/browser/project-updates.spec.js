import { expect, test } from "@playwright/test";

test("personal projects show their supplied stacks and the portfolio has its own December commit", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [id, names] of [
    ["mapit", ["Python", "JavaScript", "CSS"]],
    ["paincave", ["Python", "Vue.js", "TypeScript", "CSS"]],
    ["wanderlustontheroad", ["Vue.js", "TypeScript", "JavaScript", "CSS"]],
    ["portfolio-website", ["Vue.js", "JavaScript", "CSS", "SVG"]],
  ]) {
    await page.goto(`/?commit=${id}`);
    await expect(
      page.locator("#commit-details .technology-badges li"),
    ).toHaveText(names);
    if (id === "portfolio-website") {
      await expect(page.locator("#commit-details h2")).toHaveText(
        "A life in branches",
      );
      await expect(page.locator("#commit-details .preview-date")).toHaveText(
        "Early Dec 2026",
      );
      await expect(page.locator("#commit-details .details-quip")).toContainText(
        "We have Git at home. Git at home:",
      );
    }
  }
});

test("high-school commits render after the leftward move and the new portfolio caption fits", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator('.graph-legend [data-branch="education"]').click();
  await expect(page.locator('[data-commit="high-school"]')).toBeInViewport();
  await expect(
    page.locator('[data-commit="high-school-graduation"]'),
  ).toBeInViewport();
  const graduate = page.locator('[data-commit="high-school-graduation"]');
  await expect
    .poll(async () => {
      const caption = await graduate.locator(".commit-caption").boundingBox();
      const dot = await graduate.locator(".commit-dot").boundingBox();
      return caption.y + caption.height < dot.y;
    })
    .toBe(true);
  await page.locator('[data-commit="high-school"]').click();
  await expect(page.locator("#commit-details h2")).toHaveText("High School");
  await page.locator('.graph-legend [data-branch="software"]').click();
  const graph = page.locator(".graph-scroll");
  await graph.focus();
  await page.keyboard.press("End");
  await expect(
    page.locator('[data-commit="portfolio-website"] .commit-title'),
  ).toContainText("Portfolio");
  await page.locator('[data-commit="portfolio-website"]').click();
  await expect(page.locator("#commit-details h2")).toHaveText(
    "A life in branches",
  );
  expect(errors).toEqual([]);
});
