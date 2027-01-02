#!/usr/bin/env node
// Copies Rivet's public words from rivetsoft/apps into src/data/copy.json: each app's headline, the
// line under it and its short summary, the home page's, and the rules the words check holds them to.
// They're written there by `rivet-build copy sync` from each app's Cargo.toml (docs/copy.md in that repo),
// so a headline is changed there, never here.
//
//   npm run copy:sync                          GitHub, at main
//   RIVET_APPS_REF=some-branch npm run copy:sync
//   RIVET_APPS=../apps npm run copy:sync       a local checkout
//
// Commit what it writes. The build reads only the committed file, so a change in rivetsoft/apps
// reaches the site when someone runs this and the site's checks pass on it.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "src/data/copy.json");
const local = process.env.RIVET_APPS;
const ref = process.env.RIVET_APPS_REF || "main";

let text;
if (local) {
  text = readFileSync(join(local, "copy.json"), "utf8");
} else {
  const res = await fetch(`https://raw.githubusercontent.com/rivetsoft/apps/${ref}/copy.json`);
  if (!res.ok) throw new Error(`copy.json at ${ref}: ${res.status} ${res.statusText}`);
  text = await res.text();
}
const words = JSON.parse(text);
if (!words.apps || !words.home || !words.rules) throw new Error("copy.json has no apps, home or rules");
const before = (() => {
  try {
    return readFileSync(out, "utf8");
  } catch {
    return "";
  }
})();
writeFileSync(out, text);
console.log(before === text ? "src/data/copy.json: no change" : `src/data/copy.json: ${Object.keys(words.apps).length} apps, from ${local ?? `rivetsoft/apps@${ref}`}`);
