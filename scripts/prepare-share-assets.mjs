import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const root = fileURLToPath(new URL("..", import.meta.url));
const favicon = await readFile(resolve(root, "public/favicon.svg"), "utf8");
await writeFile(resolve(root, "public/card/icon.svg"), favicon);
const manrope = (await readFile(resolve(root, "node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2"))).toString("base64");
const mono = (await readFile(resolve(root, "node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2"))).toString("base64");
const mark = favicon.replace(/^.*?<svg[^>]*>/s, "").replace(/<\/svg>\s*$/, "");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <style>
    @font-face{font-family:Manrope;src:url(data:font/woff2;base64,${manrope});font-weight:200 800}
    @font-face{font-family:JetBrains;src:url(data:font/woff2;base64,${mono});font-weight:100 800}
    text{font-family:Manrope,sans-serif}.mono{font-family:JetBrains,monospace}
  </style>
  <defs>
    <radialGradient id="glow"><stop stop-color="#85d6b3" stop-opacity=".09"/><stop offset="1" stop-color="#101216" stop-opacity="0"/></radialGradient>
    <linearGradient id="fork"><stop stop-color="#85d6b3"/><stop offset="1" stop-color="#8eaff0"/></linearGradient>
    <linearGradient id="merge"><stop stop-color="#ba9bf1"/><stop offset="1" stop-color="#85d6b3"/></linearGradient>
  </defs>
  <rect width="1200" height="630" fill="#101216"/>
  <ellipse cx="330" cy="170" rx="680" ry="450" fill="url(#glow)"/>
  <path d="M0 112H1200M0 552H1200" stroke="#242b34"/>
  <g transform="translate(64 42) scale(.625)">${mark}</g>
  <text class="mono" x="122" y="69" font-size="19" fill="#a6afbd">zstenger93 / life-in-branches</text>
  <rect x="970" y="42" width="166" height="38" rx="19" fill="#85d6b310" stroke="#85d6b340"/>
  <circle cx="992" cy="61" r="4" fill="#85d6b3"/>
  <text class="mono" x="1005" y="67" font-size="15" fill="#85d6b3">HEAD → master</text>
  <text x="64" y="204" font-size="58" font-weight="700" letter-spacing="1" fill="#e5e9f0">ZSOLT STENGER</text>
  <text class="mono" x="68" y="251" font-size="22" fill="#929eaf">Life in branches.</text>
  <text x="64" y="340" font-size="51" font-weight="550" fill="#e5e9f0">A few different lives.</text>
  <text x="64" y="403" font-size="51" font-weight="550" fill="#85d6b3">All of them mine.</text>
  <g transform="translate(875 128) scale(3.2)" opacity=".35">${mark}</g>
  <g fill="none" stroke-width="3" stroke-linecap="round">
    <path d="M68 495H1134" stroke="#85d6b3"/>
    <path d="M164 495C204 495 204 458 244 458H386C426 458 426 495 466 495" stroke="#dfb67c"/>
    <path d="M308 495C348 495 348 530 388 530H554C594 530 594 495 634 495" stroke="#ec9b87"/>
    <path d="M490 495C530 495 530 455 570 455H796C836 455 836 495 876 495" stroke="url(#fork)"/>
    <path d="M686 495C726 495 726 530 766 530H970C1010 530 1010 495 1050 495" stroke="url(#merge)"/>
  </g>
  <g fill="#101216" stroke-width="3">
    <circle cx="68" cy="495" r="7" stroke="#e5e9f0"/>
    <circle cx="164" cy="495" r="6" stroke="#85d6b3"/>
    <circle cx="284" cy="458" r="6" stroke="#dfb67c"/>
    <circle cx="460" cy="530" r="6" stroke="#ec9b87"/>
    <circle cx="640" cy="455" r="6" stroke="#8eaff0"/>
    <circle cx="760" cy="495" r="6" stroke="#85d6b3"/>
    <circle cx="880" cy="530" r="6" stroke="#ba9bf1"/>
    <circle cx="940" cy="495" r="6" stroke="#85d6b3"/>
    <circle cx="1134" cy="495" r="9" stroke="#e5e9f0"/>
  </g>
  <text class="mono" x="66" y="598" font-size="18" fill="#929eaf">craft · code · photography · endurance · travel</text>
  <text class="mono" x="1017" y="598" font-size="16" fill="#85d6b3">git log --all</text>
</svg>`;
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  for (const [size, name] of [[180, "apple-touch-icon.png"], [192, "icon-192.png"], [512, "icon-512.png"]]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<style>html,body{margin:0;background:#101216}svg{display:block;width:100vw;height:100vh}</style>${favicon}`);
    await page.screenshot({ path: resolve(root, `public/card/${name}`) });
  }
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.setContent(`<style>html,body{margin:0}svg{display:block}</style>${svg}`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve(root, "public/social-preview.png") });
} finally {
  await browser.close();
}
console.log("Prepared favicon-based app icons and the 1200×630 sharing preview.");
