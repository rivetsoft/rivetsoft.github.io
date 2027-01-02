// Each docs page shows one set's sidebar, the user docs' or the Labs docs' (src/docs-sets.ts), with
// previous and next inside it, and a Labs page says so in its title. And Starlight has no locales of
// its own here, so it doesn't know that /de/docs/files/ is the sidebar's /docs/files/: on a
// translated page, leave out what isn't released and mark the current page.
import { defineRouteMiddleware, type StarlightRouteData } from "@astrojs/starlight/route-data";
import { docsSet, labsGroup } from "../docs-sets";
import { barePath, localeFor } from "./config";
import { englishDocs, translatedPaths } from "./pages";

type Entry = StarlightRouteData["sidebar"][number];
type Link = Extract<Entry, { type: "link" }>;

export const onRequest = defineRouteMiddleware((context) => {
  const route = context.locals.starlightRoute;
  const labs = docsSet(context.url.pathname) === "labs";
  const isLabs = (entry: Entry) => entry.type === "group" && entry.label === labsGroup;
  const sidebar = labs ? route.sidebar.flatMap((entry) => (isLabs(entry) && entry.type === "group" ? entry.entries : [])) : route.sidebar.filter((entry) => !isLabs(entry));
  const translated = Boolean(localeFor(context.url.pathname));
  const here = barePath(context.url.pathname);
  const flat: Link[] = [];
  const keep = (entries: Entry[]): Entry[] =>
    entries.flatMap((entry) => {
      if (entry.type === "group") {
        const inner = keep(entry.entries);
        return inner.length ? [{ ...entry, entries: inner }] : [];
      }
      const path = entry.href.slice(1);
      if (translated && !translatedPaths.has(path)) return englishDocs.includes(path) ? [entry] : [];
      const link = { ...entry, isCurrent: path === here };
      flat.push(link);
      return [link];
    });
  route.sidebar = keep(sidebar);
  const at = flat.findIndex((link) => link.isCurrent);
  route.pagination = { prev: at > 0 ? flat[at - 1] : undefined, next: at < 0 ? undefined : flat[at + 1] };
  if (labs) {
    const title = route.head.find((tag) => tag.tag === "title");
    if (title) title.content = here === "docs/labs/" ? "Rivetsoft Labs docs" : `${route.entry.data.title} | Rivetsoft Labs docs`;
  }
});
