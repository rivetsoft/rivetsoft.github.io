// Accessibility check of one page of each template, in light and dark, at a desktop's width and a
// phone's: axe-core (WCAG 2.2 AA and its best practices), with the header menus, the language menu
// and the reading settings open too; then what axe can't see: the skip link, a visible focus on
// everything Tab reaches, the menus by keyboard, and the reading settings themselves. Run after
// npm run build:  npm run test:a11y
// One experimental axe rule is off: label-content-name-mismatch, which asks a button that shows
// "EN" or "Ctrl K" to have that in its name.
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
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
const axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");

const post = readdirSync(join(dist, "blog"), { withFileTypes: true }).find((entry) => entry.isDirectory() && entry.name !== "category").name;
const pages = ["", "files/", "shell/", "apps/", "desktop/", "releases/", "blog/", `blog/${post}/`, "plugins/", "roadmap/", "resources/", "assets/", "privacy/", "burrow-bubble/", "riveting/", "404.html", "docs/", "docs/files/", "docs/apps/install/", "docs/labs/", "docs/labs/snapset/", "docs/labs/build/", "de/", "de/docs/", "de/docs/softcore/"];

const browser = await chromium.launch({ args: ["--host-resolver-rules=MAP analytics.rivetsoft.org ~NOTFOUND"] });
const failures = new Map();
const fail = (what, where) => failures.set(what, (failures.get(what) ?? new Set()).add(where));

// The docs' code blocks that scroll get their tabindex from a script, a quarter of a second after
// the page is laid out and then once the browser is idle, which on a slow machine is later than any
// fixed wait. A block still without one after 15 seconds is left for axe to report.
async function codeBlocksReady(page) {
  const ready = () => [...document.querySelectorAll(".expressive-code pre")].every((pre) => pre.scrollWidth <= pre.clientWidth || pre.hasAttribute("tabindex"));
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await page.waitForFunction(ready, undefined, { timeout: 15000 }).catch((error) => {
    if (error.name !== "TimeoutError") throw error;
  });
}

async function open(width, theme, path, options = {}) {
  const context = await browser.newContext({ viewport: { width, height: 850 }, colorScheme: theme, reducedMotion: "reduce", ...options });
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: "load" });
  await page.evaluate(() => document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in")));
  await codeBlocksReady(page);
  return { context, page };
}

async function scan(page, where, include) {
  if (!(await page.evaluate(() => Boolean(window.axe)))) await page.addScriptTag({ content: axe });
  const violations = await page.evaluate(async (include) => {
    const result = await window.axe.run(include ?? document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"], resultTypes: ["violations"], rules: { "label-content-name-mismatch": { enabled: false } } });
    return result.violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(" ")} :: ${(n.any[0]?.message ?? n.failureSummary ?? "").split("\n")[0].slice(0, 170)}`));
  }, include);
  for (const violation of violations) fail(violation, where);
}

for (const width of [1280, 390]) {
  for (const theme of ["light", "dark"]) {
    for (const path of pages) {
      const { context, page } = await open(width, theme, path);
      const where = `/${path} ${width} ${theme}`;
      await scan(page, where);
      // Several code blocks scroll here, each with a name of its own in the page's language.
      if (path === "de/docs/softcore/") {
        const names = await page.locator('.expressive-code pre[role="region"]').evaluateAll((blocks) => blocks.map((block) => block.ariaLabel));
        if (names.length < 2 || new Set(names).size < names.length || !names.every((name) => /^Codeblock \d+$/.test(name))) fail(`code blocks that scroll are named ${names.join(", ")}`, where);
      }
      await context.close();
    }
  }
}

// The menus, the language menu and the reading settings, open.
for (const theme of ["light", "dark"]) {
  for (const path of ["", "docs/files/"]) {
    const { context, page } = await open(1280, theme, path);
    for (const id of ["menu-apps", "menu-desktop", "menu-cloud", "menu-resources"]) {
      const button = page.locator(`[aria-controls="${id}"]`);
      await button.focus();
      await page.keyboard.press("Enter");
      await scan(page, `/${path} ${theme} ${id} open`, `#${id}`);
      await page.keyboard.press("ArrowDown");
      if (!(await page.evaluate((id) => document.getElementById(id).contains(document.activeElement), id))) fail(`keyboard: ArrowDown doesn't move into ${id}`, `/${path}`);
      await page.keyboard.press("Escape");
      if (!(await button.evaluate((el) => el === document.activeElement && el.getAttribute("aria-expanded") === "false"))) fail(`keyboard: Escape doesn't close ${id} and return focus`, `/${path}`);
    }
    const language = page.locator("details.lang summary").first();
    await language.focus();
    await page.keyboard.press("Enter");
    await scan(page, `/${path} ${theme} language menu open`, "details.lang");
    await page.keyboard.press("Escape");
    if (!(await language.evaluate((el) => el === document.activeElement && !el.parentElement.open))) fail("keyboard: Escape doesn't close the language menu and return focus", `/${path}`);
    await context.close();
  }
}

// Tab from the top: the skip link first, then everything with a focus you can see.
for (const theme of ["light", "dark"]) {
  for (const path of ["", "files/", "docs/files/", "releases/", "blog/"]) {
    const { context, page } = await open(1280, theme, path);
    const where = `/${path} ${theme}`;
    await page.keyboard.press("Tab");
    if (!(await page.evaluate(() => (document.activeElement.getAttribute("href") ?? "").startsWith("#")))) fail("keyboard: the first Tab stop isn't the skip link", where);
    for (let i = 0; i < 60; i++) {
      const unseen = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        // A ring may be drawn on the element, or on what sits beside a hidden input.
        const ringed = [el, el.nextElementSibling, el.nextElementSibling?.nextElementSibling].some((node) => {
          if (!node) return false;
          const s = getComputedStyle(node);
          return (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || (node === el && s.boxShadow !== "none");
        });
        const box = el.getBoundingClientRect();
        if (ringed && box.width && box.height) return null;
        return `${el.tagName.toLowerCase()}.${[...el.classList].filter((c) => !c.startsWith("astro-")).join(".")} "${el.textContent.trim().slice(0, 30)}"`;
      });
      if (unseen) fail(`focus not visible: ${unseen}`, where);
      await page.keyboard.press("Tab");
    }
    await context.close();
  }
}

// The reading settings: by keyboard, kept over a reload, applied before the page is drawn, and
// following the system.
for (const [width, path] of [[1280, ""], [390, ""], [1280, "docs/files/"], [390, "docs/files/"], [1280, "de/"]]) {
  const { context, page } = await open(width, "light", path, { reducedMotion: "no-preference" });
  const where = `/${path} ${width}`;
  const expect = (ok, what) => ok || fail(`reading settings: ${what}`, where);
  if (width < 960) {
    expect(!(await page.locator(".reading-fab").isVisible()), "a button floats over a phone's page");
    await page.locator(path.startsWith("docs/") ? ".docs-bar .menu-toggle" : "#menu-toggle").click();
  }
  const button = page.locator("[data-reading-open]:visible");
  expect((await button.count()) === 1, "there isn't exactly one button");
  await button.focus();
  await page.keyboard.press("Enter");
  const panel = page.locator("#reading-panel");
  expect(await panel.isVisible(), "Enter doesn't open the panel");
  await scan(page, `${where} reading settings open`, "#reading-panel");
  for (let i = 0; i < 16; i++) {
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => document.activeElement === document.body || Boolean(document.activeElement.closest("#reading-panel"))), "Tab leaves the open panel");
  }
  await page.keyboard.press("Escape");
  expect(!(await panel.isVisible()), "Escape doesn't close the panel");
  expect(await button.evaluate((el) => el === document.activeElement), "focus doesn't return to the button");

  await page.keyboard.press("Enter");
  for (const name of ["contrast", "motion", "links", "font", "spacing"]) await page.locator(`[data-reading="${name}"]`).check();
  await page.locator('input[name="reading-text"][value="3"]').check();
  await page.keyboard.press("Escape");
  await page.addInitScript(() => {
    new MutationObserver((_, seen) => {
      if (!document.body) return;
      window.beforeBody = document.documentElement.hasAttribute("data-a11y-contrast");
      seen.disconnect();
    }).observe(document, { childList: true, subtree: true });
  });
  await page.reload({ waitUntil: "load" });
  expect(await page.evaluate(() => window.beforeBody), "the choices aren't applied before the page is drawn");
  const state = await page.evaluate(() => ({
    size: parseFloat(getComputedStyle(document.documentElement).fontSize),
    moving: document.getAnimations().filter((a) => a.playState === "running" && a.effect.getTiming().iterations === Infinity).length,
    wider: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }));
  expect(state.size === 24, `the largest text is ${state.size}px, not 24px`);
  expect(state.moving === 0, `${state.moving} animations still loop with motion reduced`);
  expect(state.wider <= 1, `with everything on, the page is ${state.wider}px wider than the window`);
  await codeBlocksReady(page);
  await scan(page, `${where} everything on`);
  if (width < 960) await page.locator(path.startsWith("docs/") ? ".docs-bar .menu-toggle" : "#menu-toggle").click();
  await page.locator("[data-reading-open]:visible").click();
  await page.locator("[data-reading-reset]").click();
  expect(await page.evaluate(() => localStorage.getItem("rivet-reading") === null && ![...document.documentElement.attributes].some((a) => a.name.startsWith("data-a11y-"))), "Reset doesn't clear the choices");
  await context.close();
}
// Every setting on, in the dark theme: higher contrast has colors of its own there.
for (const path of ["", "docs/files/", "releases/"]) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 850 }, colorScheme: "dark", reducedMotion: "no-preference" });
  await context.addInitScript(() => localStorage.setItem("rivet-reading", JSON.stringify({ text: 3, contrast: true, motion: true, links: true, font: true, spacing: true })));
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: "load" });
  await page.evaluate(() => document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in")));
  await codeBlocksReady(page);
  await scan(page, `/${path} dark everything on`);
  await context.close();
}
{
  const { context, page } = await open(1280, "light", "", { contrast: "more", reducedMotion: "reduce" });
  await page.locator(".reading-fab").click();
  for (const name of ["contrast", "motion"]) {
    const box = page.locator(`[data-reading="${name}"]`);
    if (!((await box.isChecked()) && (await box.isDisabled()))) fail(`reading settings: ${name} doesn't follow the system`, "/");
  }
  await context.close();
}
{
  const { context, page } = await open(1280, "light", "", { forcedColors: "active" });
  if (!(await page.evaluate(() => document.documentElement.hasAttribute("data-a11y-contrast")))) fail("reading settings: forced colors don't count as asking for contrast", "/");
  await context.close();
}

await browser.close();
server.close();

if (failures.size) {
  for (const [what, where] of failures) console.error(`${what}\n    on ${where.size}: ${[...where].slice(0, 3).join(" | ")}`);
  console.error(`\n${failures.size} accessibility problem(s).`);
  process.exit(1);
}
console.log(`Accessibility check passed on ${pages.length} pages.`);
