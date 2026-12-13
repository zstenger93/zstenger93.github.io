import { expect } from "@playwright/test";
import { GRAPH_WIDTH, years } from "../../src/timeline/data.js";

export async function selectBranch(page, branch) {
  const dropdown = page.getByLabel("Filter branches", { exact: true });
  if (await dropdown.count()) {
    await dropdown.selectOption(branch);
    return;
  }
  const legend = page.locator(".graph-legend");
  if (branch === "all") {
    const selected = legend.locator('[aria-pressed="true"]');
    if (await selected.count()) await selected.click();
  } else {
    const button = legend.locator(`[data-branch="${branch}"]`);
    if ((await button.getAttribute("aria-pressed")) !== "true")
      await button.click();
  }
}
export async function expectBranch(page, branch) {
  const dropdown = page.getByLabel("Filter branches", { exact: true });
  if (await dropdown.count()) await expect(dropdown).toHaveValue(branch);
  else
    await expect(
      page.locator(`.graph-legend [data-branch="${branch}"]`),
    ).toHaveAttribute("aria-pressed", "true");
}
export async function navigateToYear(page, year) {
  const dropdown = page.getByLabel("Jump to year", { exact: true });
  if (await dropdown.count()) {
    await dropdown.selectOption(year);
    return;
  }
  const overview = page.locator(".overview");
  const bounds = await overview.boundingBox();
  const target = years.find((item) => item.year === Number(year));
  await overview.click({
    position: {
      x: Math.min(bounds.width - 1, (target.x / GRAPH_WIDTH) * bounds.width),
      y: bounds.height / 2,
    },
  });
}
