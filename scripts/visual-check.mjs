// The home page and the end of a docs page compared with saved screenshots, the footer checked for
// fit, and the docs' footer compared with the home page's, so a gap between sections, a clipped row,
// a moved band, a sidebar over the footer or a footer that drifts in the docs fails before it ships. Run after npm run build:
//   npm run test:visual            compare with test/visual/*.png
//   npm run test:visual -- --update  save new baselines after a change you meant to make
// Needs Playwright's Chromium once: npx playwright install chromium. Differences are written to
// test/visual/out/ (ignored by git) as the new shot and a diff with changed pixels in red.
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright";

const dist = "dist";
const dir = "test/visual";
const out = join(dir, "out");
const update = process.argv.includes("--update");
// A pixel counts as changed when a channel moves by more than this, and a shot fails when more
// than this share of its pixels changed. Text antialiasing stays under both; a 50 px strip
// across the page, or anything that shifts a section, is far over.
const channelTolerance = 32;
const maxChangedShare = 0.003;

const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".woff2": "font/woff2", ".woff": "font/woff", ".json": "application/json", ".xml": "application/xml" };
const server = createServer((req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  let file = join(dist, path);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const base = `http://127.0.0.1:${server.address().port}/`;

const browser = await chromium.launch();
const failures = [];

async function open(width, theme, path) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, reducedMotion: "reduce" });
  await context.addInitScript((t) => { localStorage.setItem("rivet-theme", t); localStorage.setItem("starlight-theme", t); }, theme);
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: "networkidle" });
  return { context, page };
}

// Each shot: the whole home page, settled. Lazy pictures are loaded by scrolling through, the
// sections that fade in are shown, and the sticky header is pinned to the top so it is drawn once.
// Versions and dates come from GitHub at build time, so they are covered.
for (const width of [1440, 390]) {
  for (const theme of ["light", "dark"]) {
    const name = `home-${width}-${theme}`;
    const { context, page } = await open(width, theme, "");
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 600) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await page.waitForTimeout(25);
    }
    await page.waitForLoadState("networkidle");
    await page.evaluate(async () => {
      document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in", "in", "visible"));
      document.querySelectorAll("img").forEach((img) => (img.loading = "eager"));
      await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
      document.querySelectorAll("body *").forEach((el) => {
        const position = getComputedStyle(el).position;
        if (position === "fixed" || position === "sticky") el.style.setProperty("position", "absolute", "important");
      });
      await document.fonts.ready;
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(300);
    const full = await page.screenshot({ fullPage: true, animations: "disabled", caret: "hide", mask: [page.locator(".card-version, .welcome-version, .release-meta")], maskColor: "#888888" });
    const shot = await shrink(page, full);
    await context.close();
    await match(name, shot);
  }
}

// The end of a docs page in its context: the last of the content, the sidebars beside it and the
// footer below, as one picture down to the bottom of the page. The sidebars are drawn where they
// are when the page is scrolled to its end, and must stop where the footer starts. Privacy is a
// page with every column: the sidebar, the page's contents and the previous and next links.
for (const width of [1440, 390]) {
  for (const theme of ["light", "dark"]) {
    const name = `docs-bottom-${width}-${theme}`;
    const { context, page } = await open(width, theme, "docs/privacy/");
    await page.evaluate(async () => {
      await document.fonts.ready;
      window.scrollTo(0, document.documentElement.scrollHeight);
    });
    await page.waitForTimeout(300);
    const overlap = await page.evaluate(() => {
      const footer = document.querySelector(".rivet-footer").getBoundingClientRect().top;
      return [...document.querySelectorAll(".sidebar-pane, .right-sidebar")]
        .filter((el) => getComputedStyle(el).visibility !== "hidden")
        .map((el) => [el.className, el.getBoundingClientRect().bottom])
        .filter(([, bottom]) => bottom > footer + 0.5)
        .map(([name]) => name);
    });
    if (overlap.length) failures.push(`${name}: ${overlap.join(", ")} runs over the footer`);
    await page.evaluate(() => document.querySelectorAll("header.header, starlight-toc nav, mobile-starlight-toc nav").forEach((el) => el.style.setProperty("position", "absolute", "important")));
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    const top = Math.max(0, height - 1800);
    const full = await page.screenshot({ fullPage: true, clip: { x: 0, y: top, width, height: height - top }, animations: "disabled", caret: "hide" });
    const shot = await shrink(page, full);
    await context.close();
    await match(name, shot);
  }
}

// A shot against its saved baseline, or saved as the baseline when there is none or on --update.
async function match(name, shot) {
  const baseline = join(dir, `${name}.png`);
  if (update || !existsSync(baseline)) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(baseline, shot);
    console.log(`saved ${baseline}`);
    return;
  }
  const result = await compare(readFileSync(baseline), shot);
  if (result.message) {
    mkdirSync(out, { recursive: true });
    writeFileSync(join(out, `${name}.png`), shot);
    if (result.diff) writeFileSync(join(out, `${name}-diff.png`), result.diff);
    failures.push(`${name}: ${result.message} (see ${out}/)`);
  } else console.log(`ok ${name}: ${result.changed} pixels changed`);
}

// Shots are kept at a quarter of their width, which keeps the baselines small and smooths away
// text antialiasing, while a strip or shift of a few pixels still shows.
async function shrink(page, png) {
  const data = await page.evaluate(async (a) => {
    const img = await createImageBitmap(await (await fetch("data:image/png;base64," + a)).blob());
    const canvas = new OffscreenCanvas(Math.round(img.width / 4), Math.round(img.height / 4));
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const bytes = new Uint8Array(await (await canvas.convertToBlob({ type: "image/png" })).arrayBuffer());
    let text = "";
    for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(text);
  }, png.toString("base64"));
  return Buffer.from(data, "base64");
}

// The two pictures are compared in the browser, which decodes PNGs without another dependency.
async function compare(expected, actual) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const result = await page.evaluate(
    async ({ a, b, tolerance, share }) => {
      const load = async (data) => createImageBitmap(await (await fetch("data:image/png;base64," + data)).blob());
      const [one, two] = await Promise.all([load(a), load(b)]);
      if (one.width !== two.width || one.height !== two.height) return { message: `size changed from ${one.width}×${one.height} to ${two.width}×${two.height}` };
      const pixels = (img) => {
        const canvas = new OffscreenCanvas(img.width, img.height);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        return ctx.getImageData(0, 0, img.width, img.height);
      };
      const x = pixels(one), y = pixels(two);
      const diff = new ImageData(one.width, one.height);
      let changed = 0;
      for (let i = 0; i < x.data.length; i += 4) {
        const moved = Math.max(Math.abs(x.data[i] - y.data[i]), Math.abs(x.data[i + 1] - y.data[i + 1]), Math.abs(x.data[i + 2] - y.data[i + 2]));
        if (moved > tolerance) {
          changed++;
          diff.data.set([255, 0, 0, 255], i);
        } else diff.data.set([x.data[i], x.data[i + 1], x.data[i + 2], 40], i);
      }
      const total = one.width * one.height;
      if (changed / total <= share) return { changed };
      const canvas = new OffscreenCanvas(one.width, one.height);
      canvas.getContext("2d").putImageData(diff, 0, 0);
      const bytes = new Uint8Array(await (await canvas.convertToBlob({ type: "image/png" })).arrayBuffer());
      let text = "";
      for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      return { changed, diff: btoa(text), message: `${changed} pixels changed (${((changed / total) * 100).toFixed(2)}%)` };
    },
    { a: expected.toString("base64"), b: actual.toString("base64"), tolerance: channelTolerance, share: maxChangedShare },
  );
  await context.close();
  return { ...result, diff: result.diff && Buffer.from(result.diff, "base64") };
}

// The footer: every line of it inside its panel, and the panel inside the window, at widths from a
// small phone to a wide screen, on site pages and docs pages.
for (const width of [360, 390, 600, 800, 1024, 1185, 1280, 1440, 1920]) {
  const { context, page } = await open(width, "light", "");
  for (const path of ["", "releases/", "blog/", "plugins/", "files/", "docs/", "docs/contributing/ethos/", "docs/privacy/"]) {
    await page.goto(base + path, { waitUntil: "load" });
    const problem = await page.evaluate(() => {
      const panel = document.querySelector(".rivet-footer .rf-inner");
      if (!panel) return "no footer";
      const box = panel.getBoundingClientRect();
      if (box.left < 0 || box.right > innerWidth) return "the panel runs past the window";
      if (document.documentElement.scrollWidth > innerWidth) return "the page scrolls sideways";
      const outside = [...panel.querySelectorAll("a, p, h2, h3, li, span")].find((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && (r.left < box.left - 0.5 || r.right > box.right + 0.5);
      });
      return outside ? `"${outside.textContent.trim().slice(0, 40)}" runs past the panel` : "";
    });
    if (problem) failures.push(`footer at ${width}px on /${path}: ${problem}`);
  }
  await context.close();
}

// The docs' footer against the home page's. It is the same component with the same CSS, so every
// part of it should sit in the same place in its panel, in the same type and colors, with the same
// hover and focus, and the panel itself in the same place in the window, at every width and in both
// themes. Two things are left out: the line at the bottom of the panel, which on the home page
// drops its last sentence, and how the footer makes its room above the panel, which in the docs is
// padding inside the band it paints rather than a margin, so the band starts where the docs end.
const footerProps = ["display", "font-family", "font-size", "font-weight", "font-style", "line-height", "letter-spacing", "text-transform", "text-decoration-line", "color", "background-color", "border-top-width", "border-top-color", "box-shadow", "transform", "max-width", "margin-top", "margin-bottom", "padding-top", "padding-left", "padding-right", "padding-bottom", "grid-template-columns", "gap", "list-style-type"];

async function footerFacts(page) {
  return page.evaluate((props) => {
    const footer = document.querySelector(".rivet-footer");
    const panel = footer.querySelector(".rf-inner").getBoundingClientRect();
    const round = (n) => Math.round(n * 2) / 2;
    const parts = [footer, ...footer.querySelectorAll("*")].map((el) => {
      const name = el === footer ? "footer" : `${el.tagName.toLowerCase()} ${el.className ? "." + String(el.className.baseVal ?? el.className).trim().split(/\s+/).join(".") : ""} ${el.textContent.trim().slice(0, 24)}`.trim();
      if (el.closest(".rf-vibe")) return { name };
      const style = getComputedStyle(el);
      const facts = Object.fromEntries(props.map((prop) => [prop, style.getPropertyValue(prop)]));
      if (el === footer) for (const prop of ["background-color", "margin-top", "padding-top"]) delete facts[prop];
      if (!el.closest(".rf-base") && el !== footer) {
        const r = el.getBoundingClientRect();
        const box = [round(r.left - panel.left), round(r.top - panel.top), round(r.width), round(r.height)];
        facts.box = (el.querySelector(".rf-base") ? box.slice(0, 3) : box).join(" ");
      }
      return { name, facts };
    });
    return { panel: `left ${round(panel.left)}, width ${round(panel.width)}`, parts };
  }, footerProps);
}

// A link's look when the pointer is over it, and when the keyboard has moved to it.
async function linkStates(page) {
  const link = page.locator(".rivet-footer .rf-cols a").first();
  await link.focus();
  const focus = await link.evaluate((el) => { const s = getComputedStyle(el); return `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor} ${s.outlineOffset}`; });
  await page.evaluate(() => document.activeElement.blur());
  await link.hover();
  const hover = await link.evaluate((el) => { const s = getComputedStyle(el); return `${s.color} ${s.textDecorationLine}`; });
  return { focus, hover };
}

for (const width of [360, 390, 768, 1024, 1185, 1440, 1920]) {
  for (const theme of ["light", "dark"]) {
    const { context, page } = await open(width, theme, "");
    const home = { ...(await footerFacts(page)), ...(await linkStates(page)) };
    await page.goto(base + "docs/contributing/ethos/", { waitUntil: "networkidle" });
    const docs = { ...(await footerFacts(page)), ...(await linkStates(page)) };
    await context.close();
    const where = `docs footer at ${width}px, ${theme}`;
    const differences = [];
    for (const key of ["panel", "focus", "hover"]) if (home[key] !== docs[key]) differences.push(`${key}: home ${home[key]}, docs ${docs[key]}`);
    if (home.parts.length !== docs.parts.length) differences.push(`${home.parts.length} parts on the home page, ${docs.parts.length} in the docs`);
    else
      home.parts.forEach((part, i) => {
        for (const [prop, value] of Object.entries(part.facts ?? {}))
          if (docs.parts[i].facts?.[prop] !== value) differences.push(`${part.name}: ${prop} is ${value} on the home page, ${docs.parts[i].facts?.[prop]} in the docs`);
      });
    if (differences.length) failures.push(`${where} differs from the home page's: ${differences.slice(0, 5).join("; ")}${differences.length > 5 ? ` (and ${differences.length - 5} more)` : ""}`);
    else console.log(`ok ${where} matches the home page`);
  }
}

await browser.close();
server.close();
if (failures.length) {
  console.error(failures.map((line) => `FAIL ${line}`).join("\n"));
  console.error("If the change was meant, update the baselines: npm run test:visual -- --update");
  process.exit(1);
}
console.log("visual check passed");
