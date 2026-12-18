// Every app page, each page under the Apps and Desktop menus, drawn at a phone's width and a
// desktop's, failing on what broke them before: a page wider than the window, sections that run
// into each other, and text that touches the window's edge (a page drawn without its bands). The
// pages come from the built menus, so a new app's page is checked as soon as it is listed. Run
// after npm run build:  npm run test:layout
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright";

const dist = "dist";
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".woff2": "font/woff2", ".woff": "font/woff", ".json": "application/json" };
const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  let file = join(dist, path);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const base = `http://127.0.0.1:${server.address().port}/`;

// The pages the Apps and Desktop menus link to, on this site.
const home = readFileSync(join(dist, "index.html"), "utf8");
const paths = new Set(["apps/", "desktop/"]);
for (const id of ["menu-apps", "menu-desktop"]) {
  const start = home.indexOf(`id="${id}"`);
  if (start < 0) throw new Error(`No #${id} in the home page's menu`);
  const panel = home.slice(start, home.indexOf("data-menu-panel", start + 20) > 0 ? home.indexOf("data-menu-panel", start + 20) : undefined);
  for (const [, href] of panel.matchAll(/href="\/([^"#?]*)"/g)) {
    if (href && !href.startsWith("docs/") && existsSync(join(dist, href, "index.html"))) paths.add(href);
  }
}
const appPaths = ["files/", "snip/", "vice/", "calendar/", "fetch/"];
for (const path of appPaths) if (!paths.has(path)) throw new Error(`The menus no longer link ${path}; the page list is read from them`);

const browser = await chromium.launch();
const failures = [];
for (const width of [390, 1440]) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  for (const path of paths) {
    await page.goto(base + path, { waitUntil: "load" });
    const found = await page.evaluate(() => {
      const problems = [];
      const root = document.documentElement;
      const vw = root.clientWidth;
      if (root.scrollWidth > vw + 1) problems.push(`the page is ${root.scrollWidth - vw}px wider than the window`);
      const main = document.querySelector("main");
      const shown = (el) => {
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return s.display !== "none" && s.visibility !== "hidden" && s.position !== "absolute" && s.position !== "fixed" && r.width > 0 && r.height > 0;
      };
      const name = (el) => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}${el.classList.length ? `.${[...el.classList].join(".")}` : ""}`;
      // The page's sections, one under the next. A hub's menu sticks to the top, and its first band
      // may run up under it, so it isn't one of them.
      const sections = [...main.children].filter((el) => shown(el) && getComputedStyle(el).position !== "sticky" && el.getAttribute("aria-hidden") !== "true");
      for (let i = 1; i < sections.length; i++) {
        const above = sections[i - 1].getBoundingClientRect();
        const below = sections[i].getBoundingClientRect();
        if (below.top < above.bottom - 2) problems.push(`${name(sections[i])} runs ${Math.round(above.bottom - below.top)}px into ${name(sections[i - 1])}`);
      }
      // Inside a band, its parts side by side or one under the other, never on top of each other.
      for (const band of main.querySelectorAll(".band, .band-page")) {
        const parts = [...band.querySelectorAll(":scope > *, :scope > * > *")].filter((el) => !(el instanceof SVGElement) && shown(el) && el.getAttribute("aria-hidden") !== "true");
        for (let i = 0; i < parts.length; i++) {
          for (let j = i + 1; j < parts.length; j++) {
            if (parts[i].contains(parts[j]) || parts[j].contains(parts[i])) continue;
            const a = parts[i].getBoundingClientRect();
            const b = parts[j].getBoundingClientRect();
            const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
            const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            if (w > 4 && h > 4) problems.push(`${name(parts[j])} overlaps ${name(parts[i])} by ${Math.round(w)}x${Math.round(h)}px`);
          }
        }
      }
      // Text that starts at the window's edge.
      for (const el of main.querySelectorAll("h1, h2, h3, p, li")) {
        if (!shown(el) || el.closest("[aria-hidden='true'], nav, .hub-nav")) continue;
        const r = el.getBoundingClientRect();
        if (r.left < 8 || r.right > vw - 8) problems.push(`${name(el)} "${el.textContent.trim().slice(0, 30)}" touches the window's edge`);
      }
      return [...new Set(problems)].slice(0, 6);
    });
    for (const problem of found) failures.push(`${path} at ${width}px: ${problem}`);
  }
  await context.close();
}
await browser.close();
server.close();

if (failures.length) {
  console.error(failures.join("\n"));
  console.error(`\n${failures.length} layout problem(s).`);
  process.exit(1);
}
console.log(`Layout check passed: ${paths.size} pages at 390px and 1440px.`);
