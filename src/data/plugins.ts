import { pageApps, programFor, repoUrl } from "./apps";
import fallback from "./plugins.fallback.json";
import saved from "./plugins.official.json";
import { readPluginConf, readRevoked, selectPlugins, withAppPages, type PluginEntry } from "./plugin-model";

const REGISTRY = "https://raw.githubusercontent.com/rivetsoft/plugins/main/shell/registry.json";

function registryUrl(): string {
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
  const override = env?.["RIVET_PLUGINS_REGISTRY"];
  return override && override !== "undefined" ? override : REGISTRY;
}

const OFFICIAL_DIR = "apps/rivet-shell/data/plugins";

const official = (id: string, name: string, description: string): PluginEntry => ({
  id,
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

/** Every listing in the registry, read when the site is built; the saved list if that can't be reached. */
const listedPlugins: PluginEntry[] = await (async () => {
  try {
    const registry = registryUrl();
    const response = await fetch(registry, { signal: AbortSignal.timeout(20_000) });
    if (!response.ok) throw new Error(`plugin list HTTP ${response.status}`);
    const list = await response.json();
    // revoked.json sits beside registry.json; with none there, nothing is revoked.
    const revokedResponse = await fetch(new URL("revoked.json", registry), { signal: AbortSignal.timeout(20_000) });
    if (!revokedResponse.ok && revokedResponse.status !== 404) throw new Error(`revoked list HTTP ${revokedResponse.status}`);
    const revoked = revokedResponse.ok ? readRevoked(await revokedResponse.json()) : [];
    const live = selectPlugins(list, revoked);
    console.log(`[plugins] registry: ${live.length} listed, ${revoked.length} revoked`);
    return live;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`[plugins] using saved plugin list (${message})`);
    return selectPlugins(fallback);
  }
})();

const listedOfficial = new Set(listedPlugins.filter((plugin) => plugin.official).map((plugin) => plugin.id));
const bundled = new Set(bundledPlugins.map((plugin) => plugin.id));

/** The plugins that come with Rivet Shell, less any that is also an official listing: that one shows as its listing. */
export const officialPlugins: PluginEntry[] = bundledPlugins.filter((plugin) => !listedOfficial.has(plugin.id));

/**
 * The listings: Rivetsoft's official ones and the ones other people shared. A third-party listing
 * that takes the id of a plugin that comes with the shell is left out, and so is an app's plugin
 * whose app has no page here (a held or coming soon app).
 */
export const sharedPlugins: PluginEntry[] = withAppPages(
  listedPlugins.filter((plugin) => plugin.official || !bundled.has(plugin.id)),
  pagePrograms,
);

/** Whether a plugin comes with Rivet Shell, so there is nothing to install. */
export const isBundled = (plugin: PluginEntry) => bundled.has(plugin.id) && !listedOfficial.has(plugin.id);

/** The page of the app a plugin is for, as a site path for `url()`, when it has one. */
export function appPageFor(plugin: PluginEntry): string | undefined {
  const app = plugin.requires && pageApps.find((entry) => programFor(entry) === plugin.requires?.program);
  return app ? `${app.slug}/` : undefined;
}

/** The plugin guide in the docs (a site path, for `url()`). */
export const pluginsGuidePath = "docs/shell/plugins/";
