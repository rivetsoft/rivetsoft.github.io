import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

// src/i18n/detect.js is inlined into the pages as it is, so it declares functions rather than
// exporting them.
const source = readFileSync(new URL("../src/i18n/detect.js", import.meta.url), "utf8");
const { rivetLanguageFor, rivetLanguageRoute } = new Function(`${source}; return { rivetLanguageFor, rivetLanguageRoute };`)();

const homes = { es: "/es/", de: "/de/", fr: "/fr/", "pt-BR": "/pt-br/", ja: "/ja/", "zh-CN": "/zh-cn/" };
const translated = { en: "/files/", es: "/es/files/", de: "/de/files/", fr: "/fr/files/", "pt-BR": "/pt-br/files/", ja: "/ja/files/", "zh-CN": "/zh-cn/files/" };
const page = (more = {}) => ({ lang: "en", search: "", alternates: translated, ...more });
const visitor = (more = {}) => ({ saved: null, preferred: ["en-US"], agent: "Mozilla/5.0 (X11; Linux x86_64) Firefox/146.0", robot: false, ...more });
const route = (p: object, v: object) => rivetLanguageRoute(page(p), visitor(v), homes);

test("each of the site's languages is matched from the browser's tags", () => {
  assert.equal(rivetLanguageFor(["es-MX"]), "es");
  assert.equal(rivetLanguageFor(["es-419"]), "es");
  assert.equal(rivetLanguageFor(["de-AT"]), "de");
  assert.equal(rivetLanguageFor(["fr-CA"]), "fr");
  assert.equal(rivetLanguageFor(["pt-BR"]), "pt-BR");
  assert.equal(rivetLanguageFor(["pt-PT"]), "pt-BR");
  assert.equal(rivetLanguageFor(["pt"]), "pt-BR");
  assert.equal(rivetLanguageFor(["ja-JP"]), "ja");
  assert.equal(rivetLanguageFor(["zh-CN"]), "zh-CN");
  assert.equal(rivetLanguageFor(["zh-Hans-CN"]), "zh-CN");
  assert.equal(rivetLanguageFor(["zh-SG"]), "zh-CN");
});

test("traditional Chinese, unknown languages and lookalike tags stay in English", () => {
  for (const tag of ["zh-TW", "zh-HK", "zh-Hant", "zh-Hant-TW", "zh-MO", "it-IT", "nl", "est", "ptx"]) assert.equal(rivetLanguageFor([tag]), null, tag);
  assert.equal(rivetLanguageFor([]), null);
  assert.equal(rivetLanguageFor(undefined), null);
});

test("the browser's languages are read in order, and English ahead of ours keeps English", () => {
  assert.equal(rivetLanguageFor(["it-IT", "zh-TW", "de-DE", "fr"]), "de");
  assert.equal(rivetLanguageFor(["en-GB", "fr-FR"]), null);
  assert.equal(rivetLanguageFor(["fr-FR", "en-US"]), "fr");
});

test("a first visit goes to the same page in the visitor's language and saves it", () => {
  assert.deepEqual(route({}, { preferred: ["de-DE", "en"] }), { go: "/de/files/", same: true, save: "de" });
});

test("a page with no translation sends the visitor to that language's home page", () => {
  assert.deepEqual(route({ alternates: {} }, { preferred: ["ja"] }), { go: "/ja/", same: false, save: "ja" });
});

test("English visitors and unknown languages stay where they are", () => {
  assert.equal(route({}, { preferred: ["en-US", "es"] }), null);
  assert.equal(route({}, { preferred: ["it", "nl"] }), null);
});

test("a language picked in the menu always wins and is never overridden", () => {
  assert.equal(route({}, { saved: "en", preferred: ["fr"] }), null);
  assert.deepEqual(route({}, { saved: "es", preferred: ["fr"] }), { go: "/es/files/", same: true });
  // A page only in English keeps the picked language's visitor on it, as before.
  assert.equal(route({ alternates: {} }, { saved: "es", preferred: ["fr"] }), null);
});

test("a page with a language in its address is never redirected", () => {
  assert.equal(route({ lang: "es" }, { preferred: ["de"] }), null);
  assert.equal(route({ lang: "zh-CN" }, { saved: "fr", preferred: ["fr"] }), null);
});

test("bots are never redirected", () => {
  assert.equal(route({}, { preferred: ["de"], robot: true }), null);
  for (const agent of ["Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)", "Mozilla/5.0 (compatible; bingbot/2.0)", "facebookexternalhit/1.1", "Mozilla/5.0 HeadlessChrome/131.0", "Slackbot-LinkExpanding 1.0", "Mozilla/5.0 (compatible; Chrome-Lighthouse)"]) {
    assert.equal(route({}, { preferred: ["de"], agent }), null, agent);
  }
});

test("a link that names a language with ?lang= is followed as it is", () => {
  assert.equal(route({ search: "?lang=en" }, { preferred: ["de"] }), null);
  assert.equal(route({ search: "?ref=x&lang=fr" }, { preferred: ["de"] }), null);
  assert.deepEqual(route({ search: "?slang=x" }, { preferred: ["de"] }), { go: "/de/files/", same: true, save: "de" });
});
