import { expect, test } from "@playwright/test";

test("Thun map loads only on expansion, shows a pin and resets with commit navigation", async ({
  page,
}) => {
  const requests = [];
  await page.route("https://tile.openstreetmap.org/**", async (route) => {
    requests.push(route.request().url());
    await route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#ddd"/></svg>',
    });
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?commit=ironman-thun");
  const panel = page.locator("#commit-details");
  const toggle = panel.locator(".location-toggle");
  await expect(toggle).toContainText("46.7395° N");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  expect(requests).toEqual([]);
  await toggle.click();
  await expect(panel.locator(".map-pin")).toBeVisible();
  await expect.poll(() => requests.length).toBeGreaterThan(0);
  await expect(
    panel.getByRole("link", { name: /Open larger map/ }),
  ).toHaveAttribute("href", /mlat=46.73946/);
  await expect(
    panel.getByRole("link", { name: "© OpenStreetMap contributors" }),
  ).toBeVisible();
  await panel.getByRole("button", { name: /Next commit/ }).click();
  await expect(panel.locator(".commit-location")).toHaveCount(0);
  await panel.getByRole("button", { name: /Previous commit/ }).click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

test("the phone map fits the card and retains coordinates when tile loading fails", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("https://tile.openstreetmap.org/**", (route) =>
    route.abort(),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?commit=ironman-thun");
  await page.locator(".location-toggle").click();
  await expect(page.locator(".map-unavailable")).toBeVisible();
  await expect(page.locator(".location-toggle")).toContainText("46.7395° N");
  const bounds = await page.locator(".chapter-map").boundingBox();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(390);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
