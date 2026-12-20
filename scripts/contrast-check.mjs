// Text contrast on every built page, against WCAG 2.2 AA: 4.5:1, or 3:1 for large text (24 px, or
// 18.66 px bold). Each page is opened in light and dark, and every element with text of its own is
// measured against the background it sits on, found by walking up through its parents. Text over a
// picture or a gradient, and text drawn by CSS (::before), can't be measured this way and is skipped.
// It fails on pink text or text on a pink fill below AA: the brand guide's rule is pink text in
// --pink-text and #d53f8c only for fills, the logo and large type. Every other pairing below AA is
// listed too, without failing, until those are fixed. A color specimen that shows a pairing on small
// text on purpose, such as the brand book's Large-only pairs, is marked data-contrast-specimen and
// skipped. Run after npm run build:
//   npm run test:contrast              every page
//   npm run test:contrast -- blog/ assets/   only pages whose path starts with one of these
// Needs Playwright's Chromium once: npx playwright install chromium.
import { createServer } from "node:http";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize, relative } from "node:path";
import { chromium } from "playwright";

const dist = "dist";
const only = process.argv.slice(2).filter((arg) => !arg.startsWith("-"));

const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".woff2": "font/woff2", ".woff": "font/woff", ".json": "application/json", ".xml": "application/xml" };
const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  let file = join(dist, path);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const base = `http://127.0.0.1:${server.address().port}/`;

function pages(dir) {
  const found = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) found.push(...pages(path));
    else if (name === "index.html" && !/http-equiv="refresh"/i.test(readFileSync(path, "utf8"))) found.push(relative(dist, dir).split("\\").join("/") + (dir === dist ? "" : "/"));
  }
  return found;
}
// Pages that only send you on elsewhere (a meta refresh) have nothing of their own to measure.
const paths = pages(dist).filter((path) => !path.startsWith("_") && (!only.length || only.some((prefix) => path.startsWith(prefix)))).sort();

// The pages load Umami's script from analytics.rivetsoft.org. When that server stops answering, every
// page's load event waits for it and each goto times out, so the checks never ask for it.
const browser = await chromium.launch({ args: ["--host-resolver-rules=MAP analytics.rivetsoft.org ~NOTFOUND"] });
const failures = new Map();

// Pink: a hue between magenta and red, with some color in it.
function pink(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max - min < 0.25) return false;
  let hue = max === r ? ((g - b) / (max - min)) % 6 : max === g ? (b - r) / (max - min) + 2 : (r - g) / (max - min) + 4;
  hue = (hue * 60 + 360) % 360;
  return hue >= 300 && hue <= 355;
}

for (const theme of ["light", "dark"]) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: theme, reducedMotion: "reduce" });
  await context.addInitScript((t) => { localStorage.setItem("rivet-theme", t); localStorage.setItem("starlight-theme", t); }, theme);
  const page = await context.newPage();
  for (const path of paths) {
    await page.goto(base + path, { waitUntil: "load" });
    await page.evaluate(() => document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in", "in", "visible")));
    const found = await page.evaluate(measure);
    for (const item of found) {
      const key = `${theme}  ${item.fg} on ${item.bg}  ${item.ratio}:1 (needs ${item.need})  ${item.where}`;
      if (!failures.has(key)) failures.set(key, { ...item, theme, pages: [] });
      failures.get(key).pages.push("/" + path);
    }
  }
  await context.close();
}
await browser.close();
server.close();

const lines = (entries) => entries.map(([key, item]) => `${key}\n    "${item.text}" on ${item.pages.length} page(s): ${item.pages.slice(0, 4).join(" ")}${item.pages.length > 4 ? " …" : ""}`);
const entries = [...failures];
const pinks = entries.filter(([, item]) => pink(item.fg) || pink(item.bg));
const others = entries.filter(([, item]) => !(pink(item.fg) || pink(item.bg)));
if (others.length) console.log(`Other text below AA, not failing yet (${others.length}):\n${lines(others).join("\n")}\n`);
if (pinks.length) {
  console.log(`Pink text below AA (${pinks.length}): use --pink-text for text, and keep #d53f8c fills for large or bold labels.\n${lines(pinks).join("\n")}`);
  process.exit(1);
}
console.log(`contrast check passed: no pink text below AA on ${paths.length} pages, light and dark`);

// Runs in the page: every element with visible text of its own that falls short of AA.
function measure() {
  const parse = (value) => {
    const m = value.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return [r, g, b, a];
  };
  const over = (top, under) => {
    const a = top[3];
    return [0, 1, 2].map((i) => top[i] * a + under[i] * (1 - a)).concat(1);
  };
  const luminance = ([r, g, b]) => {
    const c = [r, g, b].map((v) => {
      v /= 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const hex = (c) => "#" + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  const describe = (el) => {
    const parts = [];
    for (let node = el; node && node !== document.body && parts.length < 3; node = node.parentElement) {
      let part = node.tagName.toLowerCase();
      const cls = [...node.classList].filter((c) => !c.startsWith("astro-") && !/^sl-/.test(c)).slice(0, 2);
      if (cls.length) part += "." + cls.join(".");
      parts.unshift(part);
    }
    return parts.join(" > ");
  };
  // The background under an element, or null when a picture or gradient is in the way.
  const background = (el) => {
    const layers = [];
    for (let node = el; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.backgroundImage !== "none") return null;
      const color = parse(style.backgroundColor);
      if (color && color[3] > 0) {
        layers.push(color);
        if (color[3] >= 1) break;
      }
    }
    let result = [255, 255, 255, 1];
    for (const layer of layers.reverse()) result = over(layer, result);
    return result;
  };
  const found = [];
  for (const el of document.body.querySelectorAll("*")) {
    if (["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "svg", "SVG"].includes(el.tagName) || el.closest("svg")) continue;
    const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
    if (!own) continue;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) continue;
    const style = getComputedStyle(el);
    if (style.visibility !== "visible" || el.closest("[hidden], [inert], .vh, .sr-only, .sr-only-focusable, [data-contrast-specimen]")) continue;
    if (style.clipPath !== "none" && style.clip !== "auto") continue;
    let hidden = false;
    for (let node = el; node; node = node.parentElement) if (Number(getComputedStyle(node).opacity) < 0.1) hidden = true;
    if (hidden) continue;
    const bg = background(el);
    if (!bg) continue;
    const fgRaw = parse(style.color);
    if (!fgRaw) continue;
    const fg = over(fgRaw, bg);
    const [hi, lo] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
    const ratio = (hi + 0.05) / (lo + 0.05);
    const size = parseFloat(style.fontSize);
    const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
    const need = large ? 3 : 4.5;
    if (ratio + 0.005 < need) found.push({ fg: hex(fg), bg: hex(bg), ratio: ratio.toFixed(2), need, where: describe(el), text: own.slice(0, 40) });
  }
  return found;
}
