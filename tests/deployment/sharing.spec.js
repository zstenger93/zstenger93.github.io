import { test, expect } from "@playwright/test";

test("sharing metadata and preview images work for crawlers without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    for (const path of ["", "card/"]) {
      await page.goto(new URL(path, baseURL).href);
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", `https://zstenger93.github.io/${path}`);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /Zsolt Stenger/);
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
      const preview = await page.locator('meta[property="og:image"]').getAttribute("content");
      expect(preview).toBe("https://zstenger93.github.io/social-preview.png");
      const response = await page.request.get(new URL(new URL(preview).pathname, baseURL).href);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("image/png");
      const png = await response.body();
      expect(png.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
      const icon = await page.locator('link[rel="apple-touch-icon"]').getAttribute("href");
      expect((await page.request.get(new URL(icon, page.url()).href)).status()).toBe(200);
    }
    const favicon = await (await page.request.get(new URL("favicon.svg", baseURL).href)).text();
    const cardIcon = await (await page.request.get(new URL("card/icon.svg", baseURL).href)).text();
    expect(cardIcon).toBe(favicon);
  } finally {
    await context.close();
  }
});
