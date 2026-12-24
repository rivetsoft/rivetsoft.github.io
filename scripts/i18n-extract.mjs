#!/usr/bin/env node
// Writes src/i18n/en.json and src/i18n/docs/en.json from the built English pages, keeping each string's note for translators,
// and lists what each language still lacks. Run after npm run build:  npm run i18n:extract
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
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

// What isn't released is left off translated pages, so a sentence that names one of them among
// others is translated without it.
const HELD = /\b(Rivet Mail|Mail|Rivet Contacts|Contacts|Bookmarks|Recap|Riveting|Burrow Bubble|Calc)\b/g;

const before = read("en");
const notes = new Map(Object.values(before).map((entry) => [entry.message, entry.note]));
const site = {};
const docs = {};
for (const [message, pages] of await englishStrings()) {
  const onlyDocs = [...pages].every((page) => page.startsWith("docs/"));
  const parts = [`Shown ${where(pages)}.`];
  if (/<\/?\d+\/?>/.test(message)) parts.push("Keep every <0>…</0> and <0/> tag around the matching words; they are links, emphasis, code and pictures.");
  if (/\{\d+\}/.test(message)) parts.push("Keep {0}, {1}: a date, version, heading or product name goes there.");
  const held = onlyDocs ? [...new Set(message.match(HELD))] : [];
  if (held.length) parts.push(`Not released yet: leave ${held.join(", ")} out of the translation where it names a Rivet app.`);
  const note = notes.get(message);
  (onlyDocs ? docs : site)[keyFor(message)] = { message, description: note ? `${note} ${parts.join(" ")}` : parts.join(" "), ...(note && { note }) };
}
// Strings a page draws only for some releases, so a build may not show them yet. Their description
// is written by hand and kept, at the end of the catalog, whether the build shows them or not.
const handWritten = [
  ["Portable build (tar.gz)", "Shown on /releases/, beside a release's Linux archive."],
  ["FreeBSD build (tar.gz)", "Shown on /releases/, beside a release's FreeBSD download."],
];
for (const [message, description] of handWritten) {
  delete site[keyFor(message)];
  site[keyFor(message)] = { message, description };
}

// A language's entry follows its string to whichever catalog holds it now; a string that left the
// English leaves them all.
for (const language of ["en", ...languages]) {
  const entries = language === "en" ? undefined : read(language);
  for (const [folder, source] of [["", site], ["docs", docs]]) {
    const file = join(dir, folder, `${language}.json`);
    const out = entries ? Object.fromEntries(Object.keys(source).flatMap((key) => (entries[key] ? [[key, entries[key]]] : []))) : source;
    mkdirSync(join(dir, folder), { recursive: true });
    writeFileSync(file, `${JSON.stringify(out, null, 2)}\n`);
  }
  if (!entries) console.log(`en.json: ${Object.keys(site).length} strings, docs/en.json: ${Object.keys(docs).length}`);
  else console.log(`${language}: ${Object.keys({ ...site, ...docs }).filter((key) => !entries[key]?.message).length} without a translation`);
}
