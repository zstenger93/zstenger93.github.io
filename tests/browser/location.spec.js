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
  await expect(panel.locator(".details-intro .commit-location")).toHaveCount(0);
  await expect(panel.locator(".details-facts .commit-location")).toHaveCount(1);
  await expect(toggle).toContainText("46.7395° N");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  expect(requests).toEqual([]);
  await toggle.click();
  await expect(panel.locator(".map-pin")).toBeVisible();
  await expect.poll(() => requests.length).toBeGreaterThan(0);
  await expect(
    panel.getByRole("link", { name: /Open in Google Maps/ }),
  ).toHaveAttribute("href", /google.com\/maps\/search.*46.73946%2C7.63205/);
  await expect(
    panel.getByRole("link", { name: "© OpenStreetMap contributors" }),
  ).toBeVisible();
  await panel.getByRole("button", { name: /Next commit/ }).click();
  await expect(panel.locator(".chapter-map")).toHaveCount(0);
  await expect(toggle).toContainText("Leipzig");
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

test("photos round their visible edges and close icons are centred on desktop and phone", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const id of ["ironman-erkner", "audi-kreathon"]) {
      await page.goto(`/?commit=${id}`);
      const image = page.locator(".details-photo img");
      await expect
        .poll(() =>
          image.evaluate((img) => img.complete && img.naturalWidth > 0),
        )
        .toBe(true);
      await expect(image).toHaveCSS("border-radius", "9px");
      const ratioError = await image.evaluate((img) =>
        Math.abs(img.width / img.height - img.naturalWidth / img.naturalHeight),
      );
      expect(ratioError).toBeLessThan(0.01);
      const button = await page.locator(".details-close").boundingBox();
      const icon = await page.locator(".details-close svg").boundingBox();
      expect(
        Math.abs(button.x + button.width / 2 - icon.x - icon.width / 2),
      ).toBeLessThan(1);
      expect(
        Math.abs(button.y + button.height / 2 - icon.y - icon.height / 2),
      ).toBeLessThan(1);
      await expect(
        page.locator(".details-facts .location-toggle"),
      ).toContainText("°");
    }
  }
});

test("supplied hometowns map correctly while software locations stay fictional", async ({
  page,
}) => {
  const requests = [];
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("https://tile.openstreetmap.org/**", (route) => {
    requests.push(route.request().url());
    return route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#ddd"/></svg>',
    });
  });
  await page.goto("/?commit=workshop-open");
  await expect(page.locator(".location-toggle")).toContainText("Ajka, Hungary");
  await page.goto("/?commit=english-club");
  await expect(page.locator(".location-toggle")).toContainText(
    "Hinasecho Hinase",
  );
  await page.locator(".location-toggle").click();
  await expect(
    page.getByRole("link", { name: "Hinasecho Hinase, Japan", exact: true }),
  ).toHaveAttribute("href", /34.7333%2C134.2667/);
  await page.goto("/?commit=mapit");
  requests.length = 0;
  const location = page.locator(".location-virtual");
  await expect(location).toHaveText("In the Matrix");
  await expect(location.locator("a, button")).toHaveCount(0);
  await expect(page.locator(".location-toggle, .chapter-map")).toHaveCount(0);
  await location.scrollIntoViewIfNeeded();
  await page.screenshot({ path: "/private/tmp/portfolio-matrix-location.png" });
  expect(requests).toEqual([]);
});

test("chapter maps show all named stops without clipping pins on phones", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("https://tile.openstreetmap.org/**", (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"/>',
    }),
  );
  for (const [id, count] of [
    ["travel-jordan", 5],
    ["travel-egypt", 7],
    ["peace-house", 6],
    ["evergreen-hostel", 9],
    ["germany", 8],
  ]) {
    await page.goto(`/?commit=${id}`);
    await page.locator(".location-toggle").click();
    await expect(page.locator(".map-stop")).toHaveCount(count);
    await expect(page.locator(".map-stops a")).toHaveCount(count);
    const map = await page.locator(".chapter-map").boundingBox();
    for (const pin of await page.locator(".map-stop").all()) {
      const bounds = await pin.boundingBox();
      expect(bounds.x).toBeGreaterThan(map.x);
      expect(bounds.x + bounds.width).toBeLessThan(map.x + map.width);
      expect(bounds.y).toBeGreaterThan(map.y);
      expect(bounds.y + bounds.height).toBeLessThan(map.y + map.height);
    }
    await page.screenshot({ path: `/private/tmp/${id}-location.png` });
  }
});
