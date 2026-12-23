# Translations

The home page, each released app's page, Releases and the docs are in Spanish, German, French,
Brazilian Portuguese, Japanese and Simplified Chinese. Everything else (the blog, the brand book and
the rest) is English only, and says so to a reader who picked another language. English is the
source and stays at /.

Apps that aren't released (`held.ts`) have no translated docs, and translated docs leave out the
rows, columns, list items and paragraphs about them. The language picked in the menu is kept in the
reader's browser (`rivet-lang`), with no tracking.

On a first visit with nothing kept, an English page whose visitor's browser prefers one of these
languages (`navigator.languages`, in order, stopping at English) sends them to the same page in it,
or to that language's home page, and keeps that language as if it were picked
(`src/i18n/detect.js`, run in `<head>` by `src/components/Alternates.astro`). Traditional Chinese
stays in English. It never happens on a page with a language in its address, for a bot, or on a
link with `?lang=`, and a language picked in the menu always wins. `test/i18n-detect.test.ts` and
`npm run test:language` check each rule.

English is written in the components. After `npm run build`, `npm run i18n:extract` reads the built
pages, writes `en.json` and `docs/en.json` (strings only the docs have) and lists what each language
lacks. A string without a translation shows in
English.

The files are WebExtension JSON, which Weblate reads. To give translators context, add a `note` to
a string in `en.json`; extraction keeps it.

The current es, de, fr, pt-BR, ja and zh-CN text is machine-drafted and hasn't been checked by native speakers.
Each entry says so in its `description`; remove that line when a person has checked the entry.

Japanese and Chinese are set in the computer's own fonts (`src/styles/cjk.css`), so nothing is downloaded
for them. Each language in the menu has a small flag (`src/components/Flag.astro`) beside its own name.
