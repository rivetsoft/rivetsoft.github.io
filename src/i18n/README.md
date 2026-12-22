# Translations

The home page, each released app's page, Releases and the docs are in Spanish, German, French and
Brazilian Portuguese. Everything else (the blog, the brand book and the rest) is English only, and
says so to a reader who picked another language. English is the source and stays at /.

Apps that aren't released (`held.ts`) have no translated docs, and translated docs leave out the
rows, columns, list items and paragraphs about them. The language picked in the menu is kept in the
reader's browser (`rivet-lang`), with no tracking.

English is written in the components. After `npm run build`, `npm run i18n:extract` reads the built
pages, writes `en.json` and `docs/en.json` (strings only the docs have) and lists what each language
lacks. A string without a translation shows in
English.

The files are WebExtension JSON, which Weblate reads. To give translators context, add a `note` to
a string in `en.json`; extraction keeps it.

The current es, de, fr and pt-BR text is machine-drafted and hasn't been checked by native speakers.
Each entry says so in its `description`; remove that line when a person has checked the entry.
