import { expect, test } from "@playwright/test";

for (const width of [1440, 390]) {
  test(`demo videos play with audio and reset when browsing at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const requests = [];
    page.on("request", (request) => {
      if (request.url().includes("/videos/")) requests.push(request.url());
    });
    await page.goto("/?commit=disenginerate-complex-demos");
    const card = page.locator("#commit-details");
    const video = card.locator("video");
    await expect(video).toBeVisible();
    await expect.poll(() => video.evaluate((v) => v.readyState)).toBeGreaterThanOrEqual(1);
    expect(await video.evaluate((v) => ({
      width: v.videoWidth, height: v.videoHeight, muted: v.muted,
      controls: v.controls, inline: v.playsInline, paused: v.paused,
    }))).toEqual({ width: 1280, height: 720, muted: false, controls: true, inline: true, paused: true });
    expect(requests.every((url) => url.includes("valley.mp4"))).toBe(true);
    await video.evaluate(async (v) => {
      window.previousDemoVideo = v;
      await v.play();
    });
    await expect.poll(() => video.evaluate((v) => v.currentTime)).toBeGreaterThan(0);
    await card.getByRole("button", { name: "Next media" }).click();
    await expect(video).toHaveAttribute("src", /house\.mp4#t=0\.1$/);
    await expect.poll(() => page.evaluate(() => window.previousDemoVideo.paused)).toBe(true);
    await expect.poll(() => video.evaluate((v) => v.readyState)).toBeGreaterThanOrEqual(1);
    await video.evaluate((v) => v.play());
    await expect.poll(() => video.evaluate((v) => v.currentTime)).toBeGreaterThan(0);
    await card.getByRole("button", { name: "Previous media" }).click();
    await expect(video).toHaveAttribute("src", /valley\.mp4#t=0\.1$/);
    expect(await video.evaluate((v) => v.paused)).toBe(true);
  });
}
