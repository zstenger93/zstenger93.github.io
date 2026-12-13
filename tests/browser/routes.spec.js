import { expect, test } from "@playwright/test";

async function mockTiles(page) {
  await page.route("https://tile.openstreetmap.org/**", (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#ddd"/></svg>',
    }),
  );
}

test("route data loads on demand, reduced motion finishes immediately and legs can be inspected", async ({
  page,
}) => {
  const requests = [];
  page.on("request", (request) => {
    if (request.url().includes("/routes/")) requests.push(request.url());
  });
  await mockTiles(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?commit=ironman-thun");
  const toggle = page.locator(".route-toggle");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  expect(requests).toEqual([]);
  await toggle.click();
  await expect(page.locator(".route-trace")).toHaveCount(3);
  await expect
    .poll(() =>
      page
        .locator(".route-trace")
        .evaluateAll((paths) =>
          paths.every((path) => path.getAttribute("d").length > 20),
        ),
    )
    .toBe(true);
  expect(requests).toHaveLength(1);
  const overview = await page.locator(".route-trace").first().getAttribute("d");
  await page.getByRole("button", { name: "Swim", exact: true }).click();
  await expect(page.locator(".route-trace")).toHaveCount(1);
  await expect(
    page.getByRole("button", { name: "Swim", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  expect(await page.locator(".route-trace").getAttribute("d")).not.toEqual(
    overview,
  );
  await toggle.click();
  await expect(page.locator(".route-expanded")).toHaveCount(0);
  await toggle.click();
  await expect(page.locator(".route-trace")).toHaveCount(1);
  expect(requests).toHaveLength(1);
  await page.getByRole("button", { name: /Next commit/ }).click();
  await expect(page.locator(".route-toggle")).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  await expect(page.locator(".route-expanded")).toHaveCount(0);
});

test("phone route and profile draw together, finish once, replay and stay within the card", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await mockTiles(page);
  await page.goto("/?commit=ironman-thun");
  await page.locator(".route-toggle").click();
  await expect(page.locator(".route-trace")).toHaveCount(3);
  await expect
    .poll(() => page.locator(".route-trace").first().getAttribute("d"))
    .not.toBe("");
  await expect
    .poll(() => page.locator(".profile-trace").first().getAttribute("d"))
    .not.toBe("");
  const early = await page.locator(".route-trace").first().getAttribute("d");
  await expect
    .poll(() => page.locator(".route-trace").first().getAttribute("d"))
    .not.toBe(early);
  await expect
    .poll(
      () =>
        page
          .locator(".route-trace")
          .evaluateAll((paths) =>
            paths.every((path) => path.getAttribute("d").length > 20),
          ),
      { timeout: 12000 },
    )
    .toBe(true);
  await expect
    .poll(
      async () =>
        (await page.locator(".route-trace").last().getAttribute("d")) ===
        (await page.locator(".route-guide").last().getAttribute("d")),
      { timeout: 12000 },
    )
    .toBe(true);
  for (const selector of [".route-map", ".route-profile", ".route-controls"]) {
    const bounds = await page.locator(selector).boundingBox();
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(390);
  }
  await page.locator(".route-expanded").scrollIntoViewIfNeeded();
  await page.screenshot({ path: "/private/tmp/thun-route-phone.png" });
  await page.getByRole("button", { name: "Replay course drawing" }).click();
  await expect
    .poll(() => page.locator(".route-trace").last().getAttribute("d"))
    .toBe("");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect
    .poll(
      async () =>
        (await page.locator(".route-trace").last().getAttribute("d")) ===
        (await page.locator(".route-guide").last().getAttribute("d")),
    )
    .toBe(true);
});

test("locations start at the left, have no repeated visible label, and expose an underlined clickable name", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mockTiles(page);
  await page.goto("/?commit=ironman-erkner");
  const row = page.locator(".fact-location"),
    button = row.locator(".location-toggle");
  await expect(button).not.toContainText("approx");
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await expect(row.locator("dt")).toHaveClass("fact-hidden-label");
  await expect(row.locator(".location-name")).toHaveCSS(
    "text-decoration-line",
    "underline",
  );
  expect(
    Math.abs((await row.boundingBox()).x - (await button.boundingBox()).x),
  ).toBeLessThan(1);
  await button.click();
  await expect(
    page.getByRole("link", { name: /Open in Google Maps/ }),
  ).toHaveAttribute("href", /google.com\/maps/);
});

test("all sourced races render their matching route and single-leg profile on phones", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mockTiles(page);
  for (const id of [
    "trollinger-marathon",
    "metzinger-half",
    "ironman-erkner",
    "budapest-marathon",
    "rome-marathon",
    "trollinger-half",
    "kraichgau-5150",
    "ironman-leipzig",
    "ebm-papst-half",
    "gaffenberglauf",
    "heartbeat-ultra",
  ]) {
    await page.goto(`/?commit=${id}`);
    await page.locator(".route-toggle").click();
    const count = id.startsWith("ironman-") || id === "kraichgau-5150" ? 3 : 1;
    await expect(page.locator(".route-trace")).toHaveCount(count);
    await expect
      .poll(() =>
        page
          .locator(".profile-trace")
          .evaluateAll((paths) =>
            paths.every((path) => path.getAttribute("d").length > 20),
          ),
      )
      .toBe(true);
    await expect(page.locator(".route-expanded")).not.toContainText(
      "Latest published course",
    );
    const bounds = await page.locator(".route-map").boundingBox();
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(390);
    if (id === "heartbeat-ultra")
      await expect(page.locator(".lap-counter")).toContainText("Lap 19 / 19");
  }
  await page.goto("/?commit=hockenheim-secret");
  await expect(page.locator(".route-toggle")).toHaveCount(0);
});

test("opened location and route reveal themselves inside the card without scrolling the page", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mockTiles(page);
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/?commit=ironman-thun");
    const pageScroll = await page.evaluate(() => window.scrollY);
    for (const [toggle, panel] of [
      [".location-toggle", ".location-expanded"],
      [".route-toggle", ".route-expanded"],
    ]) {
      await page.locator(toggle).click();
      await expect(page.locator(panel)).toBeVisible();
      await expect
        .poll(async () => {
          const rect = await page.locator(panel).boundingBox();
          const viewport = await page.locator(".details-content").boundingBox();
          const available = viewport.height - 24;
          return (
            rect.y >= viewport.y + 10 &&
            (rect.height > available ||
              rect.y + rect.height <= viewport.y + viewport.height - 10)
          );
        })
        .toBe(true);
      expect(await page.evaluate(() => window.scrollY)).toBe(pageScroll);
      await page.locator(toggle).click();
    }
  }
});

test("Heartbeat traces 19 laps with the full 117 km elevation profile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await mockTiles(page);
  await page.goto("/?commit=heartbeat-ultra");
  await expect(page.locator(".route-toggle")).toContainText("117 km");
  await expect(page.locator(".route-toggle")).not.toContainText("completed");
  await page.locator(".route-toggle").click();
  await expect(page.locator(".lap-counter")).toContainText("Lap 1 / 19");
  await expect(page.locator(".lap-counter")).toContainText("Lap 2 / 19");
  await expect(page.locator(".route-profile")).toContainText("117 km");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".lap-counter")).toContainText("Lap 19 / 19");
  expect(await page.locator(".profile-trace").getAttribute("d")).toEqual(
    await page.locator(".profile-guide").getAttribute("d"),
  );
});
