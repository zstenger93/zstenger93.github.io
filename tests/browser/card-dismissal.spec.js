import { expect, test } from "@playwright/test";

test.use({ hasTouch: true });

async function mockTiles(page) {
  await page.route("https://tile.openstreetmap.org/**", (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#ddd"/></svg>',
    }),
  );
}

test("mobile cards leave enough room for the full route and profile and close on an outside tap", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mockTiles(page);
  for (const height of [844, 667]) {
    await page.setViewportSize({ width: 390, height });
    await page.goto("/?commit=ironman-thun");
    const card = page.locator("#commit-details");
    const bounds = await card.boundingBox();
    expect(bounds.y).toBeLessThan(height * 0.1);
    expect(bounds.y).toBeGreaterThanOrEqual(24);
    await page.locator(".route-toggle").click();
    await expect(page.locator(".route-profile")).toBeVisible();
    await expect
      .poll(async () => {
        const route = await page.locator(".route-expanded").boundingBox();
        const content = await page.locator(".details-content").boundingBox();
        return (
          route.y >= content.y &&
          route.y + route.height <= content.y + content.height
        );
      })
      .toBe(true);
    await page.getByRole("button", { name: "Swim", exact: true }).click();
    await expect(card).toBeVisible();
    await page.screenshot({
      path: `/private/tmp/portfolio-raised-card-${height}.png`,
    });
    await page.touchscreen.tap(180, bounds.y / 2);
    await expect(card).toHaveCount(0);
    expect(new URL(page.url()).searchParams.has("commit")).toBe(false);
  }
});

test("outside mouse clicks dismiss desktop cards, but dragging outside and clicking inside do not", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?commit=ironman-thun");
  const card = page.locator("#commit-details");
  const bounds = await card.boundingBox();
  await page.mouse.move(100, bounds.y + 100);
  await page.mouse.down();
  await page.mouse.move(160, bounds.y + 100, { steps: 6 });
  await page.mouse.up();
  await expect(card).toBeVisible();
  await card.locator("h2").click();
  await expect(card).toBeVisible();
  await page.mouse.click(8, 8);
  await expect(card).toHaveCount(0);
  expect(new URL(page.url()).searchParams.has("commit")).toBe(false);
});
