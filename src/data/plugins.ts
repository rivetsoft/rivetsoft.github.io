import { pageApps, programFor, repoUrl } from "./apps";
import fallback from "./plugins.index.json";
import saved from "./plugins.official.json";
import type { ImageMetadata } from "astro";
import diskCover from "../assets/plugins/disk.png";
import startMenuCover from "../assets/plugins/start-menu.png";
import { COVER, coverOk, readPluginConf, selectMarket, withAppPages, type PluginEntry } from "./plugin-model";

/** The marketplace index: every listing of the apps' list and Rivet Shell's, with the apps each is for. */
const INDEX = "https://raw.githubusercontent.com/rivetsoft/plugins/main/index.json";

function indexUrl(): string {
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
  const override = env?.["RIVET_PLUGINS_INDEX"];
  return override && override !== "undefined" ? override : INDEX;
}

const OFFICIAL_DIR = "apps/rivet-shell/data/plugins";

const official = (id: string, name: string, description: string): PluginEntry => ({
  id,
  apps: ["shell"],
  permissions: [],
  screenshots: [],
  minVersions: {},
  name,
  // Listed as a sentence, whether or not the plugin's own line ends with a period.
  description: /[.!?]$/.test(description) || description === "" ? description : `${description}.`,
  author: "Rivetsoft",
  homepage: `${repoUrl}/tree/main/${OFFICIAL_DIR}/${id}`,
  version: "",
  official: true,
});

/** The plugins that come with Rivet Shell as of the last time plugins.official.json was edited: used when GitHub can't be read. */
const savedBundled: PluginEntry[] = saved
  .map(({ id, name, description }) => official(id, name, description))
  .sort((a, b) => a.name.localeCompare(b.name));

function githubHeaders(): Record<string, string> {
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
  const token = env?.["GITHUB_TOKEN"] || env?.["GH_TOKEN"];
  const headers: Record<string, string> = { Accept: "application/vnd.github+json", "User-Agent": "rivet-web" };
  if (token && token !== "undefined") headers.Authorization = `Bearer ${token}`;
  return headers;
}

/** The plugins that come with Rivet Shell: each folder of `data/plugins` in rivet-apps, read when the site is built. */
const bundledPlugins: PluginEntry[] = await (async () => {
  try {
    const listing = await fetch(`https://api.github.com/repos/rivetsoft/apps/contents/${OFFICIAL_DIR}`, {
      headers: githubHeaders(),
      signal: AbortSignal.timeout(20_000),
    });
    if (!listing.ok) throw new Error(`official plugins HTTP ${listing.status}`);
    const folders = ((await listing.json()) as { name: string; type: string }[]).filter((entry) => entry.type === "dir");
    const live = await Promise.all(
      folders.map(async ({ name: id }) => {
        const conf = await fetch(`https://raw.githubusercontent.com/rivetsoft/apps/main/${OFFICIAL_DIR}/${id}/plugin.conf`, {
          signal: AbortSignal.timeout(20_000),
        });
        if (!conf.ok) throw new Error(`${id}/plugin.conf HTTP ${conf.status}`);
        const { name, description } = readPluginConf(await conf.text());
        return official(id, name || id, description);
      }),
    );
    if (live.length === 0) throw new Error("no official plugins found");
    console.log(`[plugins] bundled: ${live.map((plugin) => plugin.id).join(", ")}`);
    return live.sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`[plugins] using saved official plugins (${message})`);
    return savedBundled;
  }
})();

/** The commands of the apps with a page on the site: an app's plugin shows only when its app has one. */
const pagePrograms = pageApps.map((app) => programFor(app));

/** Every listing in the index, read when the site is built; the saved index if that can't be reached. */
const listedPlugins: PluginEntry[] = await (async () => {
  try {
    const response = await fetch(indexUrl(), { signal: AbortSignal.timeout(20_000) });
    if (!response.ok) throw new Error(`plugin index HTTP ${response.status}`);
    const live = selectMarket(await response.json());
    console.log(`[plugins] index: ${live.length} listed`);
    return live;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`[plugins] using saved plugin index (${message})`);
    return selectMarket(fallback);
  }
})();

/**
 * Each listing's cover, read when the site is built. One that can't be read, or isn't a 1280×720
 * PNG or WebP of at most 1 MiB (rivetsoft/plugins checks the same), is left out, and its card goes
 * without, so the site still builds when a cover's host is down.
 */
async function readCover(address: string): Promise<boolean> {
  try {
    const response = await fetch(address, { signal: AbortSignal.timeout(20_000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    if (Number(response.headers.get("content-length") ?? 0) > COVER.maxBytes) throw new Error("too big");
    if (!coverOk(new Uint8Array(await response.arrayBuffer()))) throw new Error("not a 1280×720 PNG or WebP of at most 1 MiB");
    return true;
  } catch (error) {
    console.warn(`[plugins] no cover from ${address} (${error instanceof Error ? error.message : String(error)})`);
    return false;
  }
}
await Promise.all(
  listedPlugins.map(async (plugin) => {
    if (plugin.cover && !(await readCover(plugin.cover))) delete plugin.cover;
  }),
);

/** The covers of the plugins that come with Rivet Shell, drawn with rivetsoft/plugins' template (scripts/covers.mjs). */
export const bundledCovers: Record<string, ImageMetadata> = { disk: diskCover, "start-menu": startMenuCover };

const forShell = (plugin: PluginEntry) => plugin.apps.includes("shell");
const listedOfficial = new Set(listedPlugins.filter((plugin) => plugin.official && forShell(plugin)).map((plugin) => plugin.id));
const bundled = new Set(bundledPlugins.map((plugin) => plugin.id));

/** The plugins that come with Rivet Shell, less any that is also an official listing: that one shows as its listing. */
export const officialPlugins: PluginEntry[] = bundledPlugins.filter((plugin) => !listedOfficial.has(plugin.id));

/**
 * The listings: Rivetsoft's official ones and the ones other people shared. A third-party listing
 * that takes the id of a plugin that comes with the shell is left out, and so is an app's plugin
 * whose app has no page here (a held or coming soon app).
 */
const listed = listedPlugins.filter((plugin) => plugin.official || !forShell(plugin) || !bundled.has(plugin.id));
// What a Rivet Shell plugin requires is an app; what an apps plugin requires is a program such as Python, which is no reason to hide it.
export const sharedPlugins: PluginEntry[] = [...withAppPages(listed.filter(forShell), pagePrograms), ...listed.filter((plugin) => !forShell(plugin))].sort((a, b) => a.name.localeCompare(b.name));

/** Whether a plugin comes with Rivet Shell, so there is nothing to install. */
export const isBundled = (plugin: PluginEntry) => forShell(plugin) && bundled.has(plugin.id) && !listedOfficial.has(plugin.id);

/**
 * The apps the Marketplace filters by, in this order, with the name each goes by. An app shows
 * in the filter once it has a page here.
 */
const MARKET_APPS = ["shell", "notes", "edit", "files", "softcore"];
export const marketApps: { id: string; name: string; slug: string }[] = MARKET_APPS.flatMap((id) => {
  const app = pageApps.find((entry) => entry.slug === id);
  return app ? [{ id, name: app.name, slug: app.slug }] : [];
});

/** An app's name from its id in a listing, for an app with a page here. */
export const marketAppName = (id: string) => marketApps.find((app) => app.id === id)?.name;

/** The page of the app a plugin is for, as a site path for `url()`, when it has one. */
export function appPageFor(plugin: PluginEntry): string | undefined {
  const app = plugin.requires && pageApps.find((entry) => programFor(entry) === plugin.requires?.program);
  return app ? `${app.slug}/` : undefined;
}

/** Every plugin the Marketplace lists, for the apps with a page here. */
export const marketPlugins: PluginEntry[] = [...officialPlugins, ...sharedPlugins]
  .map((plugin) => ({ ...plugin, apps: plugin.apps.filter((app) => marketAppName(app)) }))
  .filter((plugin) => plugin.apps.length > 0);

/** How many plugins the Marketplace lists for an app. */
export const marketCount = (id: string) => marketPlugins.filter((plugin) => plugin.apps.includes(id)).length;

/** The Marketplace filtered to one app's plugins (a site path, for `url()`). */
export const marketPath = (id: string) => `plugins/?app=${id}`;

/** The apps with plugins in the Marketplace, for links to their filtered view. */
export const marketAppsWithPlugins = marketApps.filter((app) => marketCount(app.id) > 0);

/** The plugin guide in the docs (a site path, for `url()`). */
export const pluginsGuidePath = "docs/labs/plugins/shell/";
