import { appCategories, type AppCategory } from "./apps";

/** Each app group's page in the Apps hub, under apps/. */
export const groupPaths: Record<AppCategory, string> = {
  files: "apps/files-and-documents/",
  development: "apps/development/",
  media: "apps/graphics-and-media/",
  organize: "apps/organize/",
};

/** One line under each group's name on its page. */
export const groupLines: Record<AppCategory, string> = {
  files: "Find, open, pack and read your files.",
  development: "Write code, run a shell, reach your servers and size up your computer.",
  media: "Pick colors, mark up screenshots, look at pictures and play video.",
  organize: "Notes, calendars, mail, contacts, bookmarks and meetings, kept in plain files you can open anywhere.",
};

/** The Apps hub's pages, in the order its sub nav shows them. */
export const appsPages = [{ path: "apps/", label: "Overview" }, ...appCategories.map((category) => ({ path: groupPaths[category.id], label: category.label }))];

/** The Desktop hub's pages, in the order its sub nav shows them. Rivet Mixtape has no page on the site, so its entry goes to its docs. */
export const desktopPages = [
  { path: "desktop/", label: "Overview" },
  { path: "shell/", label: "Rivet Shell" },
  { path: "softcore/", label: "Softcore" },
  { path: "greeter/", label: "Rivet Greeter" },
  { path: "plugins/", label: "Plugins" },
  { path: "docs/mixtape/", label: "Rivet Mixtape" },
] as const;
