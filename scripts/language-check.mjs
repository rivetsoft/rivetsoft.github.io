// The first visit's language, in a browser: someone whose browser prefers one of the site's languages
// lands on the page in it once, and every rule that keeps them where they are holds (the rules
// themselves are tested in test/i18n-detect.test.ts). Run after npm run build:  npm run test:language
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

const browser = await chromium.launch({ args: ["--host-resolver-rules=MAP analytics.rivetsoft.org ~NOTFOUND"] });
// A person's browser: not driven by automation, and not headless.
const person = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
async function open(locale, { saved, bot } = {}) {
  const context = await browser.newContext({ locale, userAgent: bot ? undefined : person, reducedMotion: "reduce" });
  await context.addInitScript(({ saved, bot }) => {
    if (!bot) Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false });
    if (saved && !sessionStorage.getItem("seeded")) {
      localStorage.setItem("rivet-lang", saved);
      sessionStorage.setItem("seeded", "1");
    }
  }, { saved, bot });
  return context;
}
async function visit(locale, path, options) {
  const context = await open(locale, options);
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: "load" });
  const url = new URL(page.url());
  const result = { at: url.pathname + url.search + url.hash, saved: await page.evaluate(() => localStorage.getItem("rivet-lang")) };
  await context.close();
  return result;
}

const failures = [];
const expect = (what, got, at, saved) => {
  if (got.at !== at || got.saved !== saved) failures.push(`${what}: at ${got.at} with ${got.saved}, expected ${at} with ${saved}`);
};
expect("German, a translated page", await visit("de-DE", "files/#keys"), "/de/files/#keys", "de");
expect("Japanese, a page only in English", await visit("ja-JP", "blog/"), "/ja/", "ja");
expect("Simplified Chinese, the docs", await visit("zh-CN", "docs/files/"), "/zh-cn/docs/files/", "zh-CN");
expect("European Portuguese", await visit("pt-PT", ""), "/pt-br/", "pt-BR");
expect("Traditional Chinese", await visit("zh-TW", ""), "/", null);
expect("English", await visit("en-US", "files/"), "/files/", null);
expect("Italian", await visit("it-IT", "files/"), "/files/", null);
expect("a ?lang= link", await visit("de-DE", "files/?lang=en"), "/files/?lang=en", null);
expect("English picked before", await visit("de-DE", "files/", { saved: "en" }), "/files/", "en");
expect("French picked before", await visit("de-DE", "files/", { saved: "fr" }), "/fr/files/", "fr");
expect("a bot", await visit("de-DE", "files/", { bot: true }), "/files/", null);
expect("a language in the address", await visit("de-DE", "es/files/"), "/es/files/", null);
{
  // Sent to French once, then English picked in the menu: English from then on.
  const context = await open("fr-FR");
  const page = await context.newPage();
  await page.goto(base + "files/", { waitUntil: "load" });
  const first = new URL(page.url()).pathname;
  await page.locator("details.lang summary").first().click();
  await page.locator('details.lang a[hreflang="en"]').first().click();
  await page.waitForLoadState("load");
  await page.goto(base + "notes/", { waitUntil: "load" });
  expect("French, then English from the menu", { at: `${first} ${new URL(page.url()).pathname}`, saved: await page.evaluate(() => localStorage.getItem("rivet-lang")) }, "/fr/files/ /notes/", "en");
  await context.close();
}
await browser.close();
server.close();

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("Language check passed: 13 visits.");
