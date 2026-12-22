// Starlight has no locales of its own here, so it doesn't know that /de/docs/files/ is the sidebar's
// /docs/files/. On a translated docs page: leave out what isn't released, mark the current page and
// work out previous and next again.
import { defineRouteMiddleware, type StarlightRouteData } from "@astrojs/starlight/route-data";
import { barePath, localeFor } from "./config";
import { translatedPaths } from "./pages";

type Entry = StarlightRouteData["sidebar"][number];
type Link = Extract<Entry, { type: "link" }>;

export const onRequest = defineRouteMiddleware((context) => {
  if (!localeFor(context.url.pathname)) return;
  const route = context.locals.starlightRoute;
  const here = barePath(context.url.pathname);
  const flat: Link[] = [];
  const keep = (entries: Entry[]): Entry[] =>
    entries.flatMap((entry) => {
      if (entry.type === "group") {
        const inner = keep(entry.entries);
        return inner.length ? [{ ...entry, entries: inner }] : [];
      }
      const path = entry.href.slice(1);
      if (!translatedPaths.has(path)) return [];
      const link = { ...entry, isCurrent: path === here };
      flat.push(link);
      return [link];
    });
  route.sidebar = keep(route.sidebar);
  const at = flat.findIndex((link) => link.isCurrent);
  route.pagination = { prev: at > 0 ? flat[at - 1] : undefined, next: at < 0 ? undefined : flat[at + 1] };
});
