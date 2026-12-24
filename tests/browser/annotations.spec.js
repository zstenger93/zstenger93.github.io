import { expect, test } from "@playwright/test";

test.use({ hasTouch: true });
async function setup(page, reducedMotion, beforeOpen) {
  await page.emulateMedia({ reducedMotion });
  await page.route("https://tile.openstreetmap.org/**", (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#ddd"/></svg>',
    }),
  );
  await page.goto("/?commit=ironman-thun");
  await beforeOpen?.();
  await page.locator(".route-toggle").click();
  await expect(page.locator(".route-trace")).toHaveCount(3);
}

test("Thun captions appear when each leg reaches its annotated distance and replay resets them", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  // Paused, so the route only advances through runFor and load speed cannot matter.
  await setup(page, "no-preference", () =>
    page.clock.pauseAt(new Date("2026-01-01T00:01:00Z")),
  );
  const caption = page.locator(".annotation-caption");
  await expect(page.locator(".map-annotation")).toHaveCount(0);
  await page.clock.runFor(300);
  await expect(caption).toContainText("what am I doing here?");
  await expect(page.locator(".map-annotation")).toHaveCount(1);
  await expect(page.locator(".profile-annotation")).toHaveCount(1);
  await page.clock.runFor(3200);
  await expect(caption).toHaveCount(0);
  await page.clock.runFor(1000);
  await expect(caption).toContainText("confidence left the chat here");
  await expect(page.locator(".map-annotation")).toHaveCount(2);
  await page.clock.runFor(2800);
  await expect(caption).toContainText("aight, only a marathon left to run");
  await expect(page.locator(".map-annotation")).toHaveCount(3);
  await page.clock.runFor(3200);
  await expect(caption).toHaveCount(0);
  await expect(page.locator(".profile-annotation")).toHaveCount(3);
  await page.getByRole("button", { name: "Replay course drawing" }).click();
  await expect(page.locator(".map-annotation")).toHaveCount(0);
  await page.clock.runFor(300);
  await expect(caption).toContainText("what am I doing here?");
});

test("phone annotations remain tappable on map and profile, respect reduced motion and fit without extra height", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 667 });
  await setup(page, "reduce");
  const caption = page.locator(".annotation-caption");
  await expect(caption).toHaveCount(0);
  await expect(page.locator(".map-annotation")).toHaveCount(3);
  const before = await page.locator(".route-expanded").boundingBox();
  const marker = page.locator('.map-annotation[data-note="bike-confidence"]');
  const bounds = await marker.boundingBox();
  await page.touchscreen.tap(
    bounds.x + bounds.width / 2,
    bounds.y + bounds.height / 2,
  );
  await expect(caption).toContainText("confidence left the chat here");
  await expect(marker).toHaveAttribute("aria-expanded", "true");
  const popup = await caption.boundingBox(),
    map = await page.locator(".route-map").boundingBox();
  expect(popup.x).toBeGreaterThanOrEqual(map.x);
  expect(popup.x + popup.width).toBeLessThanOrEqual(map.x + map.width);
  expect(popup.y).toBeGreaterThanOrEqual(map.y);
  expect(popup.y + popup.height).toBeLessThanOrEqual(map.y + map.height);
  expect((await page.locator(".route-expanded").boundingBox()).height).toBe(
    before.height,
  );
  await page.screenshot({ path: "/private/tmp/thun-annotation-phone.png" });
  await page.getByRole("button", { name: "Close route annotation" }).click();
  const profile = page.locator('.profile-annotation[data-note="run-marathon"]');
  await profile.focus();
  await page.keyboard.press("Enter");
  await expect(caption).toContainText("aight, only a marathon left to run");
  await page.getByRole("button", { name: "Bike", exact: true }).click();
  await expect(page.locator(".map-annotation")).toHaveCount(1);
  await expect(caption).toHaveCount(0);
  await page.getByRole("button", { name: /Next commit/ }).click();
  await page.locator(".route-toggle").click();
  await expect(page.locator(".route-trace")).toHaveCount(3);
  await expect(page.locator(".annotation-pin")).toHaveCount(0);
});

test("Heartbeat expands the personal account and places Coke and headlamp notes on laps 16 and 19", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 667 });
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.route("https://tile.openstreetmap.org/**", (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#ddd"/></svg>',
    }),
  );
  await page.goto("/?commit=heartbeat-ultra");
  await expect(page.locator("#commit-details .preview-summary")).toContainText(
    "supporting children born with half a heart",
  );
  const story = page.locator(".story-section");
  await expect(story).not.toHaveAttribute("open");
  await story.locator("summary").click();
  await expect(story.locator(".story-narrative p")).toHaveCount(4);
  await expect(story).toContainText("Before lap 19, my headlamp battery died.");
  await story.locator("summary").click();
  await expect(page.locator(".details-quip")).toContainText(
    "The headlamp knew when to quit. I didn’t.",
  );
  await page.clock.pauseAt(new Date("2026-01-01T00:01:00Z"));
  await page.locator(".route-toggle").click();
  await expect(page.locator(".route-trace")).toHaveCount(1);
  const caption = page.locator(".annotation-caption");
  await page.clock.runFor(300);
  await expect(caption).toContainText(
    "6 am. Frozen track. Excellent life choices.",
  );
  await page.clock.runFor(11900);
  await expect(page.locator(".lap-counter")).toContainText("Lap 16 / 19");
  await expect(caption).toContainText(
    "Running on Coke, hopes, and dreams. Mostly Coke.",
  );
  await expect(caption.locator(".annotation-meta")).toContainText("Lap 16");
  await page.clock.runFor(2300);
  await expect(page.locator(".lap-counter")).toContainText("Lap 19 / 19");
  await expect(caption).toContainText(
    "Headlamp died. Finally, something willing to quit.",
  );
  await expect(caption.locator(".annotation-meta")).toContainText("Lap 19");
  await page.screenshot({
    path: "/private/tmp/heartbeat-personal-annotations.png",
  });
  await page.clock.runFor(4000);
  await expect(caption).toHaveCount(0);
  await expect(page.locator(".map-annotation")).toHaveCount(6);
  await expect(page.locator(".profile-annotation")).toHaveCount(6);
  await page
    .locator('.profile-annotation[data-note="heartbeat-shoes"]')
    .click();
  await expect(caption).toContainText(
    "Changed shoes. Apparently that counts as a reboot.",
  );
});
