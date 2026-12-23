# Translations

The home page, each released app's page, Releases and the docs are in Spanish, German, French,
Brazilian Portuguese, Japanese and Simplified Chinese. Everything else (the blog, the brand book and
the rest) is English only, and says so to a reader who picked another language. English is the
source and stays at /.

Apps that aren't released (`held.ts`) have no translated docs, and translated docs leave out the
rows, columns, list items and paragraphs about them. The language picked in the menu is kept in the
reader's browser (`rivet-lang`), with no tracking.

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
