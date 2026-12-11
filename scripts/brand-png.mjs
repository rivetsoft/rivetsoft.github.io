#!/usr/bin/env node
// Draws the PNG copies the Assets page offers beside each SVG: the logos, Rivet the mascot and
// every app icon, into public/brand/png/. Run it after replacing a logo or adding an icon, and
// commit what it writes:
//
//   npm run brand:png
//
// It needs Playwright's Chromium (npx playwright install chromium).
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

import { brandIcons, logos, mascot, pngFor } from "../src/data/brand.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public/brand/png");
for (const kind of ["mascot", "icon"]) mkdirSync(join(out, kind), { recursive: true });

// Each picture at a size people can use: logos and the mascot 1024 px on their long side, icons 512.
const jobs = [
  ...logos.map((logo) => ({ file: join(root, "public", logo.svg), kind: "logo", name: logo.svg, long: 1024 })),
  ...mascot.map((art) => ({ file: join(root, "src/assets/mascot", art.file), kind: "mascot", name: art.file, long: 1024, pixel: art.file === "rivet-pixel.svg" })),
  ...brandIcons.filter((icon) => !icon.png).map((icon) => ({ file: join(root, "public", icon.svg), kind: "icon", name: icon.svg, long: 512 })),
];

const browser = await chromium.launch();
const page = await browser.newPage();
for (const job of jobs) {
  const svg = readFileSync(job.file, "utf8");
  const box = svg.match(/viewBox="([-\d.\s]+)"/)[1].trim().split(/\s+/).map(Number);
  const scale = job.long / Math.max(box[2], box[3]);
  const width = Math.round(box[2] * scale);
  const height = Math.round(box[3] * scale);
  await page.setViewportSize({ width, height });
  const style = job.pixel ? "image-rendering:pixelated;" : "";
  await page.setContent(
    `<style>html,body{margin:0;background:transparent}img{display:block;${style}}</style><img width="${width}" height="${height}" src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}">`,
  );
  await page.waitForFunction(() => document.images[0].complete);
  await page.screenshot({ path: join(root, "public", pngFor(job.kind, job.name)), omitBackground: true });
  console.log(pngFor(job.kind, job.name), `${width}x${height}`);
}
await browser.close();
