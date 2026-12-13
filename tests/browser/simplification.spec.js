import { expect, test } from "@playwright/test";
import { branches, commits } from "../../src/timeline/data.js";
import { previewSummary } from "../../src/timeline/previews.js";

test("desktop has one branch control, all branches fit, and previews are concise", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByLabel("Filter branches", { exact: true })).toHaveCount(
    0,
  );
  await expect(page.getByLabel("Jump to year", { exact: true })).toHaveCount(0);
  await expect(
    page.getByRole("button", {
      name: /Pan timeline earlier|Pan timeline later/,
    }),
  ).toHaveCount(0);
  const legend = page.locator(".graph-legend");
  await expect(legend.locator("button")).toHaveCount(branches.length);
  for (const width of [1440, 900]) {
    await page.setViewportSize({ width, height: 1000 });
    const bounds = await legend.boundingBox();
    const buttons = await legend
      .locator("button")
      .evaluateAll((nodes) =>
        nodes.map((node) => node.getBoundingClientRect().toJSON()),
      );
    expect(
      buttons.every(
        (button) =>
          button.x >= bounds.x && button.right <= bounds.x + bounds.width + 1,
      ),
    ).toBe(true);
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await legend.locator('[data-branch="athlete"]').click();
  await expect(legend.locator('[data-branch="athlete"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  const commit = commits.find((commit) => commit.id === "ironman-erkner");
  await page.locator('[data-commit="ironman-erkner"]').hover();
  const preview = page.locator("#commit-preview");
  await expect(preview.locator(".preview-summary")).toHaveText(
    previewSummary(commit.summary),
  );
  await expect(preview.locator(".preview-summary")).toHaveText(
    "My first triathlon…",
  );
  await expect(
    preview.locator(
      ".technology-badges, .commit-quip, .trace-button, .preview-merge",
    ),
  ).toHaveCount(0);
  await expect(
    preview.getByRole("button", { name: "Open commit", exact: true }),
  ).toBeVisible();
  await preview
    .getByRole("button", { name: "Open commit", exact: true })
    .click();
  await expect(page.locator("#commit-details .preview-summary")).toHaveText(
    commit.summary,
    { useInnerText: true },
  );
  await expect(page.locator("#commit-details .details-quip")).toBeVisible();
  await legend.locator('[data-branch="software"]').click();
  await expect(page.locator("#commit-details")).toHaveCount(0);
  await expect(legend.locator('[data-branch="software"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await legend.locator('[data-branch="software"]').click();
  await expect(legend.locator('[aria-pressed="true"]')).toHaveCount(0);
  await page.screenshot({
    path: "/private/tmp/portfolio-simplified-desktop.png",
  });
});

test("phones use branch and year dropdowns without a duplicate legend", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".graph-legend")).toHaveCount(0);
  await expect(
    page.getByLabel("Filter branches", { exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("Jump to year", { exact: true })).toBeVisible();
  await page
    .getByLabel("Filter branches", { exact: true })
    .selectOption("software");
  await expect(page.locator(".log-row")).toHaveCount(
    commits.filter((commit) => commit.branch === "software").length,
  );
  await page.getByLabel("Filter branches", { exact: true }).selectOption("all");
  await page.getByLabel("Jump to year", { exact: true }).selectOption("2018");
  await expect(page.getByLabel("Jump to year", { exact: true })).toHaveValue(
    "",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: "/private/tmp/portfolio-simplified-phone.png",
  });
});
