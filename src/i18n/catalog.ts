// The catalogs are WebExtension JSON, which Weblate reads with the note for translators beside
// each string. en.json is the source; see src/i18n/README.md.
import en from "./en.json";
import es from "./es.json";
import de from "./de.json";
import fr from "./fr.json";
import ptBr from "./pt-br.json";
import ja from "./ja.json";
import zhCn from "./zh-cn.json";
import docsEn from "./docs/en.json";
import docsEs from "./docs/es.json";
import docsDe from "./docs/de.json";
import docsFr from "./docs/fr.json";
import docsPtBr from "./docs/pt-br.json";
import docsJa from "./docs/ja.json";
import docsZhCn from "./docs/zh-cn.json";

type Catalog = Record<string, { message: string; description?: string }>;
const source: Catalog = { ...en, ...docsEn };
const translations: Record<string, Catalog> = { es: { ...es, ...docsEs }, de: { ...de, ...docsDe }, fr: { ...fr, ...docsFr }, "pt-br": { ...ptBr, ...docsPtBr }, ja: { ...ja, ...docsJa }, "zh-cn": { ...zhCn, ...docsZhCn } };

export const messages: Record<string, Map<string, string>> = Object.fromEntries(
  Object.entries(translations).map(([path, catalog]) => [
    path,
    new Map(Object.entries(source).flatMap(([key, { message }]) => (catalog[key]?.message ? [[message, catalog[key].message] as const] : []))),
  ]),
);
