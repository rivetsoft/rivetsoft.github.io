#!/usr/bin/env node
// The words check, the site's half of `rivet-build check-copy` in rivetsoft/apps (docs/copy.md there).
// Every app's card line and summary, each app page's hero, the home page's description and
// call to action, and the brand book's one-line description come from src/data/copy.json; this
// fails when a page says them in its own words instead, and holds every lead to the same rules as
// the apps repository, read from the same file:
//
//   built-with  "No GTK or Qt", "Rust and egui", "built on Rivet's core" in a lead
//   british     colour, grey, centre and the rest
//   name        a product's name as an ordinary word in another product's words (riveting, recap)
//   length      a headline over the limit
//
// After `npm run build` it also reads every page's title, description and leads in dist/.
//   node --experimental-strip-types scripts/copy-check.mjs
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { allApps, words } from "../src/data/apps.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const rules = words.rules;
const findings = [];
const notes = [];
const say = (where, rule, text, pending = false) => (pending ? notes : findings).push(`${where}: ${rule}: ${text}`);
const read = (p) => readFileSync(join(root, p), "utf8");

const forms = new Set(["Riveting", "Softcore", "Burrow Bubble", "Long Shot", "Rivet Shell", "Peek"]);
for (const w of Object.values(words.apps)) {
  forms.add(w.name);
  const bare = w.name.replace(/^Rivet /, "");
  if (bare !== w.name && bare.includes(" ")) forms.add(bare);
}
const byLength = [...forms].sort((a, b) => b.length - a.length);

/** What breaks a rule in one lead that `owner` (an app's slug, or home) says. */
export function wordFindings(owner, text, { names = true } = {}) {
  const out = [];
  for (const pat of rules["built-with"] ?? []) {
    const m = text.match(new RegExp(pat, "i"));
    if (m) out.push(["built-with", `"${m[0]}" in a lead`]);
  }
  for (const pat of rules.british ?? []) {
    const m = text.match(new RegExp(pat, "i"));
    if (m) out.push(["british", `"${m[0]}"`]);
  }
  if (names) {
    let plain = text;
    for (const f of byLength) plain = plain.split(f).join(" ");
    for (const [product, pats] of Object.entries(rules.names ?? {})) {
      if (product === owner) continue;
      for (const pat of pats) {
        const m = plain.match(new RegExp(pat, "i"));
        if (m) out.push(["name", `"${m[0]}" is ${product === "*" ? "a pun on Rivet" : `${product} (the product)`}`]);
      }
    }
  }
  return out;
}

function check(where, owner, text, opts = {}) {
  for (const [rule, what] of wordFindings(owner, text, opts)) say(where, rule, what, opts.pending);
}

// The words themselves, where the site shows them.
const max = rules["headline-max"];
for (const app of allApps) {
  const w = words.apps[app.slug] ?? app.words;
  if (!w) {
    say("src/data/apps.ts", "missing", `${app.slug} has no words in src/data/copy.json (npm run copy:sync)`);
    continue;
  }
  if (max && w.headline.length > max) say(`${app.slug}`, "length", `the headline is ${w.headline.length} characters, over ${max}`, w.pending);
  check(`${app.slug} line`, app.slug, app.line, { pending: w.pending });
  check(`${app.slug} summary`, app.slug, app.summary, { pending: w.pending });
}
check("home headline", "home", words.home.headline);
check("home line", "home", words.home.line ?? "");
check("the call to action", "home", words.cta.headline, { pending: words.cta.pending });

// No page says them in its own words.
const bodies = readdirSync(join(root, "src/bodies")).map((f) => `src/bodies/${f}`);
const pages = [...bodies, "src/pages/[slug].astro", "src/pages/riveting.astro", "src/pages/burrow-bubble/index.astro", "src/components/AppPage.astro"];
for (const p of pages) {
  const text = read(p);
  if (/<AppPage[^>]*?\n\s+(lead|text)=/.test(text)) say(p, "drift", "an app page's lead or text is written here; it's the app's words (pass more= for what only this page says)");
  for (const m of text.matchAll(/class="band-page-lead">([^<{][^<]*)</g)) say(p, "drift", `the hero's lead "${m[1].trim()}" is written here; read it from the app's words`);
}
const appsTs = read("src/data/apps.ts");
for (const m of appsTs.matchAll(/^ {4}(line|summary):/gm)) say("src/data/apps.ts", "drift", `an app's ${m[1]} is written here; it comes from src/data/copy.json`);
if (!/const description = words\.home\.line/.test(read("src/pages/index.astro"))) say("src/pages/index.astro", "drift", "the home page's description is written here; it's words.home.line");
const decode = (s) => s.replace(/&rsquo;/g, "’").replace(/&amp;/g, "&");
const flat = (s) => decode(s).replace(/[’']/g, "'");
const oneline = read("src/brand-book/body.html").match(/<p class="oneline">([^<]*)<\/p>/);
if (!oneline || flat(oneline[1]) !== flat(words.home.line ?? "")) say("src/brand-book/body.html", "drift", "the official one-line description isn't the home page's line in src/data/copy.json");
const footer = read("src/components/SiteFooter.astro").match(/<div class="rf-brand">[\s\S]*?<p>([^<]*)<\/p>/);
if (footer) check("src/components/SiteFooter.astro (tagline)", "home", footer[1]);

// What the build made: every title, description and lead, after the build.
const dist = join(root, "dist");
if (existsSync(dist)) {
  const files = [];
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.isDirectory()) walk(join(d, e.name));
      else if (e.name.endsWith(".html")) files.push(join(d, e.name));
    }
  };
  walk(dist);
  const strip = (s) => decode(s.replace(/<[^>]+>/g, "")).replace(/&#39;/g, "'").replace(/&quot;/g, '"').trim();
  for (const f of files) {
    const rel = relative(root, f);
    // The docs are reference pages, with their own descriptions; the apps' leads are checked above.
    if (rel.startsWith("dist/docs/")) continue;
    const html = readFileSync(f, "utf8");
    const leads = [
      ...[...html.matchAll(/<title>([^<]*)<\/title>/g)].map((m) => m[1]),
      ...[...html.matchAll(/<meta name="description" content="([^"]*)"/g)].map((m) => m[1]),
      ...[...html.matchAll(/class="(?:band-page-lead|app-card-line|mega-line|home-pick-line|lede)"[^>]*>([\s\S]*?)<\/(?:p|span)>/g)].map((m) => m[1]),
    ];
    for (const lead of leads) check(rel, "", strip(lead), { names: false });
  }
}

for (const n of notes) console.log(`  ${n} (pending, not failing)`);
for (const f of findings) console.log(`  ${f}`);
if (findings.length) {
  console.error(`copy check: ${findings.length} findings. The words come from rivetsoft/apps: change them in the app's [package.metadata.rivet.copy] there, run rivet-build copy sync, then npm run copy:sync here.`);
  process.exit(1);
}
console.log(`copy check: ${allApps.length} apps, the home page and the brand book match src/data/copy.json.`);
