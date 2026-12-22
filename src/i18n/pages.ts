import { allApps, pageApps } from "../data/apps";
import { fixedPaths } from "./config";
import { heldDocs } from "./held";

const files = Object.keys(import.meta.glob("../content/docs/docs/**/*.{md,mdx}"));

/** Every docs page that is translated, as a slug: all of them but the unreleased apps'. */
export const translatedDocs: string[] = files
  .map((file) => file.replace("../content/docs/", "").replace(/\.mdx?$/, "").replace(/\/index$/, ""))
  .filter((slug) => !heldDocs(allApps).includes(slug.split("/")[1]))
  .sort();

/** Every page that has a translation, as a path without a leading slash. */
export const translatedPaths: ReadonlySet<string> = new Set([...fixedPaths, ...pageApps.map((app) => `${app.slug}/`), ...translatedDocs.map((slug) => `${slug}/`)]);
