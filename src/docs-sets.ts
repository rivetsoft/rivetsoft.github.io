import { barePath } from "./i18n/config.ts";

/** The docs are two sets in one Starlight site: how to use Rivetsoft's apps and desktop, and how to build with them. */
export const docsSets = [
  { id: "docs", label: "Docs", path: "docs/", line: "Use the apps and the desktop" },
  { id: "labs", label: "Labs docs", path: "docs/labs/", line: "Build apps, plugins and your own projects" },
] as const;

export type DocsSet = (typeof docsSets)[number]["id"];

/** The sidebar group in astro.config.mjs that holds the Labs docs. It's never shown by this name. */
export const labsGroup = "Labs docs";

export const docsSet = (pathname: string): DocsSet => (barePath(pathname).startsWith("docs/labs/") ? "labs" : "docs");
