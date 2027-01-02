// The home page and the end of a docs page compared with saved screenshots, the footer checked
// for fit and the header's menus checked by pointer, keyboard and touch, so a gap between
// sections, a clipped row, a moved band, a footer in the docs, a sidebar that stops short of the
// window or a menu the keyboard can't reach fails before it ships. Run after npm run build:
//   npm run test:visual            compare with test/visual/*.png
//   npm run test:visual -- --update  save new baselines after a change you meant to make
// Needs Playwright's Chromium once: npx playwright install chromium. Differences are written to
// test/visual/out/ (ignored by git) as the new shot and a diff with changed pixels in red.
import { createServer } from "node:http";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, normalize, relative, sep } from "node:path";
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

// The pages load Umami's script from analytics.rivetsoft.org. When that server stops answering, every
// page's load event waits for it and each goto times out, so the checks never ask for it.
const browser = await chromium.launch({ args: ["--host-resolver-rules=MAP analytics.rivetsoft.org ~NOTFOUND"] });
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
// Versions and dates come from GitHub at build time, and the recolor slideshow's frame depends
// on when its pictures finish loading, so both are covered.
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
    const broken = await page.evaluate(async () => {
      document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in", "in", "visible"));
      // A picture left to decode on its own time (decoding="async", as astro:assets writes) can be
      // missing from the screenshot even once it has loaded, so decode in step with the paint.
      document.querySelectorAll("img").forEach((img) => {
        img.loading = "eager";
        img.decoding = "sync";
      });
      // decode() gives up on a picture whose download hasn't started (one in a row that scrolls
      // sideways, still lazy when the page scrolled past it), so wait for it to load first.
      const loaded = (img) => img.complete || new Promise((done) => { img.addEventListener("load", done, { once: true }); img.addEventListener("error", done, { once: true }); setTimeout(done, 5000); });
      await Promise.all([...document.images].map(loaded));
      await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
      document.querySelectorAll("body *").forEach((el) => {
        const position = getComputedStyle(el).position;
        if (position === "fixed" || position === "sticky") el.style.setProperty("position", "absolute", "important");
      });
      await document.fonts.ready;
      window.scrollTo(0, 0);
      // The waits above give up quietly, so a picture that never loaded, or loaded as nothing,
      // is named here: a small one changes too few pixels to fail the comparison.
      return [...document.images].filter((img) => !img.complete || img.naturalWidth === 0).map((img) => img.currentSrc || img.getAttribute("src"));
    });
    if (broken.length) failures.push(`${name}: pictures that didn't load: ${broken.join(", ")}`);
    await page.waitForTimeout(300);
    const full = await page.screenshot({ fullPage: true, animations: "disabled", caret: "hide", mask: [page.locator(".card-version, .welcome-version, .release-meta, .recolor-slides")], maskColor: "#888888" });
    const shot = await shrink(page, full);
    await context.close();
    await match(name, shot);
  }
}
// The end of a docs page, scrolled to the bottom of the window. The docs have no site footer, and
// from 50rem the sidebars are Starlight's own fixed columns, so each one runs to the foot of the
// window. Privacy is a page with every column: the sidebar, the page's contents and the previous
// and next links.
for (const width of [1440, 390]) {
  for (const theme of ["light", "dark"]) {
    const name = `docs-bottom-${width}-${theme}`;
    const { context, page } = await open(width, theme, "docs/privacy/");
    await page.evaluate(async () => {
      await document.fonts.ready;
      window.scrollTo(0, document.documentElement.scrollHeight);
    });
    await page.waitForTimeout(300);
    const problems = await page.evaluate(() => {
      const found = [];
      if (document.querySelector(".rivet-footer")) found.push("the site footer is on the page");
      for (const el of document.querySelectorAll(".sidebar-pane, .right-sidebar")) {
        const style = getComputedStyle(el);
        if (style.visibility === "hidden" || !["fixed", "sticky"].includes(style.position)) continue;
        const bottom = el.getBoundingClientRect().bottom;
        if (Math.abs(bottom - innerHeight) > 0.5) found.push(`.${el.className.split(" ")[0]} ends at ${bottom}px, not the window's foot at ${innerHeight}px`);
      }
      return found;
    });
    if (problems.length) failures.push(`${name}: ${problems.join("; ")}`);
    const shot = await shrink(page, await page.screenshot({ animations: "disabled", caret: "hide" }));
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
// small phone to a wide screen, on the site's pages. The docs have none.
for (const width of [360, 390, 600, 800, 1024, 1185, 1280, 1440, 1920]) {
  const { context, page } = await open(width, "light", "");
  for (const path of ["", "releases/", "blog/", "plugins/", "files/", "resources/", "assets/"]) {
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

// The header's Apps, Desktop, Cloud and Resources: on a wide screen a click on the name goes to the hub, the pointer
// resting on it opens the menu under it and inside the screen, and the keyboard reaches every link in it (Down from
// the name or the arrow, Escape back to the arrow); on a phone the Menu sheet folds each list open in place. Blog
// is in Resources, not a link of its own.
{
  const check = (label, ok) => ok || failures.push("header menu: " + label);
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(base, { waitUntil: "load" });
  for (const [name, hub, panel] of [["Apps", "apps/", "#menu-apps"], ["Desktop", "desktop/", "#menu-desktop"], ["Cloud", "burrow-bubble/", "#menu-cloud"], ["Resources", "resources/", "#menu-resources"]]) {
    const link = page.locator(".site-nav a.menu-top", { hasText: name });
    const arrow = page.getByRole("button", { name: name + " menu" });
    check(name + " is a link to /" + hub, (await link.getAttribute("href")).endsWith("/" + hub) && (await link.isVisible()));
    await link.hover();
    await page.waitForTimeout(400);
    check(name + "'s menu opens when the pointer rests on it", await page.locator(panel).isVisible());
    const box = await page.locator(panel).boundingBox();
    check(name + "'s menu stays inside the screen", box && box.x >= 0 && box.x + box.width <= 1440);
    await page.mouse.move(100, 850);
    await page.waitForTimeout(600);
    check(name + "'s menu closes when the pointer leaves", !(await page.locator(panel).isVisible()));
    await link.focus();
    await page.keyboard.press("ArrowDown");
    check("Down on " + name + " opens its menu at its first link", (await arrow.getAttribute("aria-expanded")) === "true" && (await page.evaluate((sel) => document.activeElement === document.querySelector(sel + " a"), panel)));
    await page.keyboard.press("Escape");
    check("Escape closes " + name + "'s menu and returns to its arrow", !(await page.locator(panel).isVisible()) && (await arrow.evaluate((el) => el === document.activeElement)));
    await page.keyboard.press("Enter");
    check("Enter on " + name + "'s arrow opens its menu", await page.locator(panel).isVisible());
    await page.keyboard.press("Escape");
    await link.click();
    await page.waitForURL("**/" + hub);
    check("a click on " + name + " goes to /" + hub, new URL(page.url()).pathname.endsWith("/" + hub));
    await page.goto(base, { waitUntil: "load" });
  }
  await context.close();
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const tap = await phone.newPage();
  await tap.goto(base, { waitUntil: "load" });
  await tap.getByRole("button", { name: "Menu" }).click();
  const apps = tap.getByRole("button", { name: "Apps menu" });
  check("the phone's sheet shows Apps as a button", await apps.isVisible());
  await apps.click();
  check("the phone's sheet folds the Apps list open", await tap.locator("#menu-apps").isVisible());
  await tap.getByRole("button", { name: "Resources menu" }).click();
  check("the phone's sheet folds the Resources list open", await tap.locator("#menu-resources").isVisible());
  check("the Resources list holds learning, building, and the blog, roadmap and assets", (await tap.locator("#menu-resources .mega-name").allTextContents()).join(",") === "Docs,Install,Releases,Labs docs,Build a Rivetsoft app,Marketplace,Blog,Roadmap,Assets");
  check("Blog is in Resources, not a link of its own", (await tap.locator(".nav-main > a", { hasText: "Blog" }).count()) === 0);
  await tap.getByRole("button", { name: "Cloud menu" }).click();
  check("the phone's sheet folds the Cloud list open", await tap.locator("#menu-cloud").isVisible());
  check("the Cloud list starts with Burrow Bubble's page", (await tap.locator("#menu-cloud a").first().getAttribute("href")).endsWith("/burrow-bubble/"));
  await phone.close();
}

// Every page on a phone, upright and on its side: nothing scrolls the page sideways, and every link in a page's sub menus
// (a hub's bar, the blog's categories, tabs) can be reached by touch: the current one is in view
// when the page opens, a bar that runs past the screen shows an arrow at the edge with more, and
// each link is at least 44 px tall. Then the header's Menu with each of its lists open in turn:
// every link in the sheet inside the screen's width, 44 px tall, and reached by scrolling the
// sheet. The brand book's contents is a printed page drawn to scale, so it isn't one of these.
{
  const pages = [];
  (function walk(folder) {
    for (const name of readdirSync(folder)) {
      const path = join(folder, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (name === "index.html" && !/http-equiv="refresh"/i.test(readFileSync(path, "utf8"))) pages.push(relative(dist, folder).split(sep).join("/").replace(/(.)$/, "$1/"));
    }
  })(dist);
  for (const [width, height] of [[390, 844], [844, 390]]) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
    const page = await context.newPage();
    for (const path of pages.sort()) {
      await page.goto(base + path, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      const problems = await page.evaluate(async () => {
        const found = [];
        const width = document.documentElement.clientWidth;
        if (document.documentElement.scrollWidth > width) found.push(`the page scrolls sideways (${document.documentElement.scrollWidth}px wide)`);
        const menus = [...document.querySelectorAll("nav, [role=tablist]")].filter((el) => !el.closest(".site-menu, .rivet-footer, .sidebar, .right-sidebar, mobile-starlight-toc, .pagination-links, nav.toc") && el.getClientRects().length);
        const inside = (el) => {
          const r = el.getBoundingClientRect();
          let left = 0;
          let right = width;
          for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
            if (getComputedStyle(p).overflowX === "visible") continue;
            const box = p.getBoundingClientRect();
            left = Math.max(left, box.left);
            right = Math.min(right, box.right);
          }
          return r.left >= left - 1 && r.right <= right + 1;
        };
        for (const menu of menus) {
          const name = menu.getAttribute("aria-label") || menu.className;
          const items = [...menu.querySelectorAll("a, [role=tab]")].filter((el) => el.getClientRects().length);
          const current = items.find((el) => el.matches("[aria-current=page], [aria-selected=true]"));
          if (current && !inside(current)) found.push(`${name}: the current "${current.textContent.trim()}" is out of view`);
          const hidden = items.filter((el) => !inside(el));
          if (hidden.length && !menu.querySelector(".hub-nav-more:not([hidden])")) found.push(`${name}: ${hidden.map((el) => `"${el.textContent.trim()}"`).join(", ")} past the edge with no arrow`);
          for (const el of items) {
            const label = el.textContent.trim();
            if (el.getBoundingClientRect().height < 43.5) found.push(`${name}: "${label}" is ${Math.round(el.getBoundingClientRect().height)}px tall`);
            el.scrollIntoView({ block: "center", inline: "center" });
            await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
            const r = el.getBoundingClientRect();
            const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            if (!inside(el) || !hit || !(el === hit || el.contains(hit))) found.push(`${name}: "${label}" can't be reached`);
          }
        }
        return found;
      });
      for (const problem of problems) failures.push(`phone ${width}×${height} /${path}: ${problem}`);
    }
    for (const path of ["", "docs/files/"]) {
      for (const list of ["Apps menu", "Desktop menu", "Resources menu"]) {
        await page.goto(base + path, { waitUntil: "load" });
        await page.locator("#menu-toggle").click();
        await page.getByRole("button", { name: list }).click();
        const problems = await page.evaluate(() => {
          const found = [];
          const width = document.documentElement.clientWidth;
          if (document.documentElement.scrollWidth > width) found.push("the page scrolls sideways");
          for (const el of [...document.querySelectorAll("#site-nav a, #site-nav button")].filter((el) => el.getClientRects().length)) {
            const label = el.textContent.trim().replace(/\s+/g, " ").slice(0, 30) || el.getAttribute("aria-label");
            el.scrollIntoView({ block: "center" });
            const r = el.getBoundingClientRect();
            const hit = document.elementFromPoint(r.left + Math.min(r.width / 2, 20), r.top + r.height / 2);
            if (r.left < -1 || r.right > width + 1 || !hit || !(el === hit || el.contains(hit))) found.push(`"${label}" can't be reached`);
            if (r.height < 43.5) found.push(`"${label}" is ${Math.round(r.height)}px tall`);
          }
          return found;
        });
        for (const problem of problems) failures.push(`phone ${width}×${height} Menu on /${path} with ${list} open: ${problem}`);
      }
    }
    await context.close();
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
