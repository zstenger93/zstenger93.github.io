import { test, expect } from "@playwright/test";

test("the standalone card and its icon survive an offline reload without controlling the portfolio", async ({ page, context, baseURL }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 393, height: 852 });
  const cardURL = new URL("card/", baseURL).href;
  const response = await page.goto(new URL("card", baseURL).href);
  expect(response.status()).toBe(200);
  await expect(page).toHaveURL(cardURL);
  const image = page.getByRole("img");
  await expect.poll(() => image.evaluate((img) => img.complete && img.naturalWidth)).toBe(1179);
  await expect(page.locator("button, a")).toHaveCount(0);
  expect(await image.evaluate((img) => getComputedStyle(img).objectFit)).toBe("cover");
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(852);

  // iOS reserves space for the system bars. Keep the image full-width in that
  // shorter viewport while retaining the QR and both text blocks inside it.
  await page.setViewportSize({ width: 393, height: 759 });
  const portrait = await image.evaluate((img) => {
    const box = img.getBoundingClientRect();
    const scale = Math.max(box.width / img.naturalWidth, box.height / img.naturalHeight);
    const offsetY = (box.height - img.naturalHeight * scale) / 2;
    return {
      width: box.width,
      height: box.height,
      renderedWidth: img.naturalWidth * scale,
      titleTop: 260 * scale + offsetY,
      quoteBottom: 2260 * scale + offsetY,
      qrTop: 830 * scale + offsetY,
      qrBottom: 1718 * scale + offsetY,
    };
  });
  expect(portrait.width).toBe(393);
  expect(portrait.height).toBe(759);
  expect(portrait.renderedWidth).toBe(393);
  expect(portrait.titleTop).toBeGreaterThan(0);
  expect(portrait.quoteBottom).toBeLessThan(759);
  expect(portrait.qrTop).toBeGreaterThan(0);
  expect(portrait.qrBottom).toBeLessThan(759);
  await page.screenshot({ path: "/private/tmp/portfolio-card-portrait-fit.png" });

  // On wide screens, preserve the complete card instead of cropping the QR.
  await page.setViewportSize({ width: 852, height: 393 });
  expect(await image.evaluate((img) => getComputedStyle(img).objectFit)).toBe("contain");
  await page.setViewportSize({ width: 393, height: 852 });

  const manifestURL = await page.locator('link[rel="manifest"]').evaluate((link) => link.href);
  const manifest = await (await page.request.get(manifestURL)).json();
  expect(new URL(manifest.scope, manifestURL).href).toBe(cardURL);
  expect(new URL(manifest.start_url, manifestURL).href).toBe(cardURL);
  const iconURL = await page.locator('link[rel="apple-touch-icon"]').evaluate((link) => link.href);
  expect((await page.request.get(iconURL)).status()).toBe(200);

  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  const cachePaths = await page.evaluate(async () => {
    const names = (await caches.keys()).filter((name) => name.startsWith("portfolio-qr-card-"));
    if (names.length !== 1) throw new Error("Expected a single current card cache.");
    const cache = await caches.open(names[0]);
    return (await cache.keys()).map((request) => new URL(request.url).pathname);
  });
  expect(cachePaths).toContain(new URL("card/card.png", baseURL).pathname);
  expect(cachePaths).toContain(new URL("card/", baseURL).pathname);
  expect(cachePaths.every((path) => path.startsWith(new URL("card/", baseURL).pathname))).toBe(true);

  await context.setOffline(true);
  await page.reload();
  await expect.poll(() => image.evaluate((img) => img.complete && img.naturalWidth)).toBe(1179);
  expect(await page.evaluate(async (url) => (await fetch(url)).ok, iconURL)).toBe(true);
  await page.screenshot({ path: "/private/tmp/portfolio-card-offline.png" });

  await context.setOffline(false);
  await page.goto(baseURL);
  expect(await page.evaluate(() => navigator.serviceWorker.controller)).toBeNull();
  expect(errors).toEqual([]);
});
