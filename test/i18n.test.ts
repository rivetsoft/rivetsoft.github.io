import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

import { languages, read, translatedPages } from "../scripts/i18n-catalog.mjs";

const marks = (text: string) => (text.match(/<\/?\d+\/?>|\{[a-z0-9]+\}/g) ?? []).sort().join(" ");
const en = read("en");

test("every translation keeps its English string's tags and placeholders", () => {
  for (const language of languages) {
    for (const [key, { message }] of Object.entries<{ message: string }>(read(language))) {
      // A string that left the English file is left behind, not an error.
      if (en[key]) assert.equal(marks(message), marks(en[key].message), `${language}: ${key}`);
    }
  }
});

test("a page that isn't translated sends each language's address to the English page", { skip: existsSync("dist/404.html") ? false : "no dist/: run npm run build first" }, () => {
  const html = readFileSync("dist/404.html", "utf8");
  for (const language of languages) assert.ok(html.includes(`"/${language}/"`), `404.html lacks /${language}/`);
});

test("translated pages say their language, list the others and leave unreleased apps out", { skip: existsSync("dist/es") ? false : "no dist/: run npm run build first" }, () => {
  const pages = translatedPages("dist");
  assert.ok(pages.includes("") && pages.includes("releases/") && pages.includes("docs/getting-started/install/"));
  assert.ok(pages.includes("docs/") && pages.includes("docs/files/") && pages.includes("docs/developers/icons/"));
  assert.ok(!pages.some((page) => /^docs\/(mail|contacts|bookmarks|recap|riveting|calc|burrow-bubble)\//.test(page)), "an unreleased app's docs are translated");
  const sitemap = readFileSync("dist/sitemap-0.xml", "utf8");
  for (const language of languages) for (const page of pages) assert.ok(sitemap.includes(`/${language}/${page}</loc>`), `the sitemap lacks /${language}/${page}`);
  for (const language of languages) {
    for (const page of pages) {
      const html = readFileSync(`dist/${language}/${page}index.html`, "utf8");
      const where = `/${language}/${page}`;
      assert.match(html, new RegExp(`<html[^>]* lang="${language}"`, "i"), where);
      for (const data of html.matchAll(/"inLanguage":"([^"]*)"/g)) assert.equal(data[1].toLowerCase(), language, `${where} structured data`);
      for (const other of ["en", ...languages, "x-default"]) assert.match(html, new RegExp(`<link rel="alternate" hreflang="${other}"`, "i"), `${where} lacks ${other}`);
      // Releases lists every release's own notes, in English.
      if (page !== "releases/") assert.doesNotMatch(html.replace(/<head>[\s\S]*?<\/head>/, ""), /Rivet (Mail|Contacts|Bookmarks|Recap|Calc)|Riveting|Burrow Bubble/, where);
    }
  }
});
