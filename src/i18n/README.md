# Translations

The home page, each released app's page, Install and Releases are in Spanish, German, French and
Brazilian Portuguese. Everything else is English only. English is the source and stays at /.

English is written in the components. After `npm run build`, `npm run i18n:extract` reads the built
pages, writes `en.json` and lists what each language lacks. A string without a translation shows in
English.

The files are WebExtension JSON, which Weblate reads. To give translators context, add a `note` to
a string in `en.json`; extraction keeps it.

The current es, de, fr and pt-BR text is machine-drafted and hasn't been checked by native speakers.
Each entry says so in its `description`; remove that line when a person has checked the entry.
