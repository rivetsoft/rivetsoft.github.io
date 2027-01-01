// The translated pages' strings, read from the built English pages. Used by i18n-extract.mjs and
// the tests. Run after npm run build.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { collect } from "../src/i18n/segments.mjs";

export const root = new URL("..", import.meta.url).pathname;
export const dir = join(root, "src/i18n");
export const languages = ["es", "de", "fr", "pt-br", "ja", "zh-cn"];
const json = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {});
/** A language's two catalogs as one: the site's strings and the docs'. */
export const read = (name) => ({ ...json(join(dir, `${name}.json`)), ...json(join(dir, "docs", `${name}.json`)) });

/** The translated pages: whatever the build made under the first language, which has them all. */
export function translatedPages(dist) {
  const found = [];
  const walk = (at) => {
    for (const entry of readdirSync(join(dist, languages[0], at), { withFileTypes: true })) {
      if (entry.isDirectory()) walk(`${at}${entry.name}/`);
      else if (entry.name === "index.html" && !readFileSync(join(dist, languages[0], at, entry.name), "utf8").startsWith("<!doctype html><title>Redirecting to:")) found.push(at);
    }
  };
  walk("");
  return found.sort();
}

export async function productNames() {
  return (await import("../src/i18n/names.ts")).names;
}

/** Every English string on the translated pages, with the pages it is on. */
export async function englishStrings(dist = join(root, "dist")) {
  if (!existsSync(join(dist, languages[0]))) throw new Error("No built translations: run npm run build first");
  const names = await productNames();
  const all = [];
  for (const page of translatedPages(dist)) {
    for (const found of collect(readFileSync(join(dist, page, "index.html"), "utf8"), names)) all.push({ ...found, page });
  }
  // A sentence that differs only in the product it names, three times or more, is one string.
  const patterns = new Map();
  for (const { plain, named } of all) if (plain !== named) patterns.set(named, (patterns.get(named) ?? new Set()).add(plain));
  const strings = new Map();
  for (const { plain, named, page } of all) {
    const key = (patterns.get(named)?.size ?? 0) >= 3 ? named : plain;
    strings.set(key, (strings.get(key) ?? new Set()).add(page));
  }
  return strings;
}
