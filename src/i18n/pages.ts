import { pageApps } from "../data/apps";
import { fixedPaths } from "./config";

/** Every page that has a translation, as a path without a leading slash. */
export const translatedPaths: ReadonlySet<string> = new Set([...fixedPaths, ...pageApps.map((app) => `${app.slug}/`)]);
