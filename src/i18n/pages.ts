import { allApps, pageApps } from "../data/apps";
import { fixedPaths } from "./config";
import { heldDocs } from "./held";

/** Docs pages kept only in English, as paths: the libraries' change with their repositories while they're being built. */
export const englishDocs = ["buckingbar", "buckingbar/checking", "buckingbar/doors", "buckingbar/ci", "buckingbar/testing", "catchcan", "catchcan/downloads", "catchcan/packages", "catchcan/workflow", "catchcan/signing", "catchcan/config", "catchcan/commands", "snapset", "snapset/tests", "snapset/references", "snapset/renderer", "countersink", "countersink/colors", "countersink/menus", "countersink/notify", "countersink/files", "driftpin", "driftpin/tools", "driftpin/switches", "driftpin/apps"].map((name) => `docs/labs/${name}/`);

const files = Object.keys(import.meta.glob("../content/docs/docs/**/*.{md,mdx}"));

/** Every docs page that is translated, as a slug: all of them but the unreleased apps' and the English-only ones. */
export const translatedDocs: string[] = files
  .map((file) => file.replace("../content/docs/", "").replace(/\.mdx?$/, "").replace(/\/index$/, ""))
  .filter((slug) => !heldDocs(allApps).includes(slug.split("/")[1]))
  .filter((slug) => !englishDocs.includes(`${slug}/`))
  .sort();

/** Every page that has a translation, as a path without a leading slash. */
export const translatedPaths: ReadonlySet<string> = new Set([...fixedPaths, ...pageApps.map((app) => `${app.slug}/`), ...translatedDocs.map((slug) => `${slug}/`)]);
