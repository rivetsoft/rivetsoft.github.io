// A visitor on FreeBSD, in a browser: the download buttons and links become the FreeBSD build, or the
// install page's FreeBSD steps, or a note where an app has none, with the Linux AppImage as the other
// download. On Linux, and with JavaScript off, every page is as built. The rules themselves are tested
// in test/bsd.test.ts. Run after npm run build:  npm run test:bsd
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

const systems = {
  freebsd: { agent: "Mozilla/5.0 (X11; FreeBSD amd64; rv:146.0) Gecko/20100101 Firefox/146.0", platform: "FreeBSD amd64" },
  // GhostBSD's Firefox says FreeBSD, and a browser may name it only in the platform.
  ghostbsd: { agent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36", platform: "FreeBSD amd64" },
  // The FreeBSD builds don't run on OpenBSD, so it keeps the page as built.
  openbsd: { agent: "Mozilla/5.0 (X11; OpenBSD amd64; rv:146.0) Gecko/20100101 Firefox/146.0", platform: "OpenBSD amd64" },
  linux: { agent: "Mozilla/5.0 (X11; Linux x86_64; rv:146.0) Gecko/20100101 Firefox/146.0", platform: "Linux x86_64" },
};
const browser = await chromium.launch({ args: ["--host-resolver-rules=MAP analytics.rivetsoft.org ~NOTFOUND"] });
async function visit(system, path, { script = true } = {}) {
  const { agent, platform } = systems[system];
  const context = await browser.newContext({ userAgent: agent, javaScriptEnabled: script, reducedMotion: "reduce" });
  await context.addInitScript((platform) => Object.defineProperty(Navigator.prototype, "platform", { get: () => platform }), platform);
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: "domcontentloaded" });
  const seen = await page.evaluate(() => {
    const shown = (el) => !!el && getComputedStyle(el).display !== "none" && el.getClientRects().length > 0;
    const link = (selector) => {
      const el = [...document.querySelectorAll(selector)].find(shown);
      return el ? { href: el.getAttribute("href"), download: el.getAttribute("download"), text: el.textContent.replace(/\s+/g, " ").trim() } : null;
    };
    const text = (selector) => [...document.querySelectorAll(selector)].filter(shown).map((el) => el.textContent.replace(/\s+/g, " ").trim());
    return {
      os: document.documentElement.dataset.os ?? null,
      menu: link(".get-nav"),
      home: link(".statement-download"),
      homeSmall: text(".statement-small"),
      hero: link(".cta-actions .btn-primary"),
      band: link(".release-go .btn-primary"),
      bsdLines: text(".release-bsd"),
      archTab: shown(document.querySelector('[data-tab="arch"]')),
      linux: [...document.querySelectorAll("a")].filter(shown).map((a) => a.getAttribute("href") ?? "").filter((href) => /\.AppImage$/.test(href)),
      pointer: text("p.bsd-only"),
    };
  });
  await context.close();
  return seen;
}

const failures = [];
const check = (what, ok, got) => {
  if (!ok) failures.push(`${what}: ${JSON.stringify(got)}`);
};
const freebsdFile = (link) => !!link && /-x86_64-freebsd\.tar\.gz$/.test(link.href ?? "") && /-freebsd\.tar\.gz$/.test(link.download ?? "");

for (const system of ["freebsd", "ghostbsd"]) {
  const home = await visit(system, "");
  check(`${system}: the page knows`, home.os === "bsd", home.os);
  check(`${system}: home's Download is Rivet Manager's FreeBSD build`, freebsdFile(home.home) && /rivet-manager-/.test(home.home.href), home.home);
  check(`${system}: the menu's Download is too`, freebsdFile(home.menu) && /rivet-manager-/.test(home.menu.href), home.menu);
  check(`${system}: home says FreeBSD, not Linux`, home.homeSmall.some((line) => /FreeBSD/.test(line)) && !home.homeSmall.some((line) => /x86_64 Linux/.test(line)), home.homeSmall);
  check(`${system}: home keeps the Linux AppImage as the other download`, home.homeSmall.some((line) => /Other downloads/.test(line)) && home.linux.some((href) => /rivet-manager-.*\.AppImage$/.test(href)), home);

  const files = await visit(system, "files/");
  check(`${system}: Files' top Download is its FreeBSD build`, freebsdFile(files.hero) && /rivet-files-/.test(files.hero.href), files.hero);
  check(`${system}: Files' download band is its FreeBSD build`, freebsdFile(files.band) && /FreeBSD/.test(files.band.text), files.band);
  check(`${system}: Files keeps its Linux AppImage as the other download`, files.bsdLines.some((line) => /Other downloads/.test(line)) && files.linux.some((href) => /Rivet_Files-.*\.AppImage$/.test(href)), files);
  check(`${system}: Files hides the Arch tab`, files.archTab === false, files.archTab);

  for (const slug of ["shell", "softcore"]) {
    const page = await visit(system, `${slug}/`);
    check(`${system}: ${slug}'s downloads are its FreeBSD build`, freebsdFile(page.hero) && freebsdFile(page.band) && page.bsdLines.some((line) => /Other downloads/.test(line)), page);
  }

  for (const slug of ["greeter"]) {
    const page = await visit(system, `${slug}/`);
    check(`${system}: ${slug} says it isn't on FreeBSD yet`, page.bsdLines.some((line) => /Not available on FreeBSD yet/.test(line)) && /Not on FreeBSD yet/.test(page.hero?.text ?? ""), page);
    check(`${system}: ${slug} has no Linux download button`, !page.band && page.hero?.href === "#download", page);
    check(`${system}: ${slug} keeps an other downloads link`, page.bsdLines.some((line) => /Other downloads/.test(line)), page.bsdLines);
  }

  const install = await visit(system, "docs/getting-started/install/");
  check(`${system}: the install page points to its FreeBSD steps`, install.pointer.some((line) => /FreeBSD/.test(line)), install.pointer);
}

// Linux, OpenBSD, and a page with JavaScript off, are as built: nothing for a BSD shows.
for (const [system, options] of [["linux", {}], ["openbsd", {}], ["freebsd", { script: false }]]) {
  const what = options.script === false ? "FreeBSD without JavaScript" : system;
  const home = await visit(system, "", options);
  check(`${what}: home's Download is Rivet Manager's AppImage`, /rivet-manager-.*\.AppImage$/.test(home.home?.href ?? "") && /rivet-manager-.*\.AppImage$/.test(home.menu?.href ?? ""), home);
  check(`${what}: home says Linux`, home.homeSmall.length === 1 && /x86_64 Linux/.test(home.homeSmall[0]), home.homeSmall);
  const files = await visit(system, "files/", options);
  check(`${what}: Files' downloads go to its releases`, /^\/releases\/\?app=files/.test(files.hero?.href ?? "") && /^\/releases\/\?app=files/.test(files.band?.href ?? "") && files.bsdLines.length === 0, files);
  check(`${what}: Files shows the Arch tab`, files.archTab === true, files.archTab);
  const shell = await visit(system, "shell/", options);
  check(`${what}: Shell's downloads go to its releases`, /^\/releases\/\?app=shell/.test(shell.hero?.href ?? "") && /^\/releases\/\?app=shell/.test(shell.band?.href ?? "") && shell.bsdLines.length === 0, shell);
  const install = await visit(system, "docs/getting-started/install/", options);
  check(`${what}: the install page has no FreeBSD pointer`, install.pointer.length === 0, install.pointer);
}

await browser.close();
server.close();
if (failures.length) {
  console.error(`bsd check: ${failures.length} failed\n${failures.map((line) => `  ${line}`).join("\n")}`);
  process.exit(1);
}
console.log("bsd check: FreeBSD and GhostBSD get the FreeBSD downloads; Linux, OpenBSD and no JavaScript get the pages as built.");
