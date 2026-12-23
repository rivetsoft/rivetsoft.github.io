/**
 * The languages the site is translated into, and which pages are. English is the source and stays
 * at /. Everything not listed here stays English, and a translated page's links to it go there.
 */
export const locales = [
  { path: "es", code: "es", name: "Español" },
  { path: "de", code: "de", name: "Deutsch" },
  { path: "fr", code: "fr", name: "Français" },
  { path: "pt-br", code: "pt-BR", name: "Português (Brasil)" },
  { path: "ja", code: "ja", name: "日本語" },
  { path: "zh-cn", code: "zh-CN", name: "简体中文" },
] as const;

export type Locale = (typeof locales)[number];

/** Translated pages that aren't an app's page or a docs page, without a leading slash. */
export const fixedPaths = ["", "releases/"];

export function localeFor(pathname: string): Locale | undefined {
  const first = pathname.split("/")[1];
  return locales.find((locale) => locale.path === first);
}

/** A page's path without its language or leading slash: "/de/files/" and "/files/" are "files/". */
export function barePath(pathname: string): string {
  const locale = localeFor(pathname);
  return (locale ? pathname.slice(locale.path.length + 1) : pathname).replace(/^\/+/, "");
}
