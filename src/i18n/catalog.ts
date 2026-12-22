// The catalogs are WebExtension JSON, which Weblate reads with the note for translators beside
// each string. en.json is the source; see src/i18n/README.md.
import en from "./en.json";
import es from "./es.json";
import de from "./de.json";
import fr from "./fr.json";
import ptBr from "./pt-br.json";

type Catalog = Record<string, { message: string; description?: string }>;
const source = en as Catalog;
const translations: Record<string, Catalog> = { es, de, fr, "pt-br": ptBr };

export const messages: Record<string, Map<string, string>> = Object.fromEntries(
  Object.entries(translations).map(([path, catalog]) => [
    path,
    new Map(Object.entries(source).flatMap(([key, { message }]) => (catalog[key]?.message ? [[message, catalog[key].message] as const] : []))),
  ]),
);
