import { test, expect } from "@playwright/test";

test("published prefix serves cards, responsive images, routes and the About portrait", async ({
  page,
  baseURL,
}) => {
  const errors = [],
    failures = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.url().startsWith(baseURL) && response.status() >= 400)
      failures.push(`${response.status()} ${response.url()}`);
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("https://tile.openstreetmap.org/**", (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#ddd"/></svg>',
    }),
  );
  const response = await page.goto(
    new URL("?commit=ironman-thun", baseURL).href,
  );
  expect(response.status()).toBe(200);
  await expect(page.locator("#commit-details")).toContainText("Thun");
  const image = page.locator(".details-photo img");
  await expect
    .poll(() => image.evaluate((el) => el.complete && el.naturalWidth > 0))
    .toBe(true);
  expect(await image.evaluate((el) => el.currentSrc)).toContain(
    `${new URL(baseURL).pathname}images/`,
  );
  expect(
    await page.locator(".details-photo source").getAttribute("srcset"),
  ).toContain(`${new URL(baseURL).pathname}images/`);
  await page.locator(".route-toggle").click();
  await expect(page.locator(".route-trace")).toHaveCount(3);
  await page.screenshot({ path: "/private/tmp/portfolio-pages-route.png" });
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "About me", exact: true }).click();
  const portrait = page.locator("#about-dialog img");
  await expect
    .poll(() => portrait.evaluate((el) => el.complete && el.naturalWidth > 0))
    .toBe(true);
  expect(await portrait.evaluate((el) => el.currentSrc)).toContain(
    `${new URL(baseURL).pathname}images/about/`,
  );
  expect(errors).toEqual([]);
  expect(failures).toEqual([]);
});

test("published nested 404 retains its assets and returns to the hosted timeline", async ({
  page,
  baseURL,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const response = await page.goto(new URL("missing/branch", baseURL).href);
  expect(response.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "Detached HEAD." }),
  ).toBeVisible();
  const home = page.getByRole("link", { name: "Return to the timeline" });
  await expect(home).toHaveAttribute("href", new URL(baseURL).pathname);
  await home.click();
  await expect(page.locator(".portfolio-shell")).toBeVisible();
});
