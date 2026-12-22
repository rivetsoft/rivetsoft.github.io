#!/usr/bin/env node
// Writes src/i18n/en.json from the built English pages, keeping each string's note for translators,
// and lists what each language still lacks. Run after npm run build:  npm run i18n:extract
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { dir, englishStrings, languages, read } from "./i18n-catalog.mjs";

const keyFor = (message) => {
  const slug = message.replace(/<\/?\d+\/?>|\{\d+\}/g, " ").toLowerCase().normalize("NFKD").match(/[a-z0-9]+/g)?.slice(0, 5).join("_") ?? "string";
  return `${slug}_${createHash("sha1").update(message).digest("hex").slice(0, 6)}`;
};
const where = (pages) => {
  const list = [...pages].map((page) => `/${page}`);
  return list.length > 3 ? `on ${list.length} pages` : `on ${list.join(", ")}`;
};

const before = read("en");
const notes = new Map(Object.values(before).map((entry) => [entry.message, entry.note]));
const en = {};
for (const [message, pages] of await englishStrings()) {
  const parts = [`Shown ${where(pages)}.`];
  if (/<\/?\d+\/?>/.test(message)) parts.push("Keep every <0>…</0> and <0/> tag around the matching words; they are links, emphasis and pictures.");
  if (/\{\d+\}/.test(message)) parts.push("Keep {0}, {1}: a date, version or product name goes there.");
  const note = notes.get(message);
  en[keyFor(message)] = { message, description: note ? `${note} ${parts.join(" ")}` : parts.join(" "), ...(note && { note }) };
}
// Strings a page draws only for some releases, so a build may not show them yet.
const notShownYet = [["FreeBSD build (tar.gz)", "Shown on /releases/, beside a release's FreeBSD download."]];
for (const [message, description] of notShownYet) en[keyFor(message)] ??= { message, description };
writeFileSync(join(dir, "en.json"), `${JSON.stringify(en, null, 2)}\n`);
console.log(`en.json: ${Object.keys(en).length} strings`);
for (const language of languages) {
  const catalog = read(language);
  const missing = Object.keys(en).filter((key) => !catalog[key]?.message);
  console.log(`${language}: ${missing.length} without a translation`);
}
