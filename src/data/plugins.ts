import { repoUrl } from "./apps";
import fallback from "./plugins.fallback.json";
import saved from "./plugins.official.json";
import { readPluginConf, readRevoked, selectPlugins, type PluginEntry } from "./plugin-model";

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

/** The official plugins as of the last time plugins.official.json was edited: used when GitHub can't be read. */
const savedOfficial: PluginEntry[] = saved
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
export const officialPlugins: PluginEntry[] = await (async () => {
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
    console.log(`[plugins] official: ${live.map((plugin) => plugin.id).join(", ")}`);
    return live.sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`[plugins] using saved official plugins (${message})`);
    return savedOfficial;
  }
})();

/** The shared plugins, read when the site is built; the saved list if that can't be reached. */
export const sharedPlugins: PluginEntry[] = await (async () => {
  const taken = new Set(officialPlugins.map((plugin) => plugin.id));
  try {
    const registry = registryUrl();
    const response = await fetch(registry, { signal: AbortSignal.timeout(20_000) });
    if (!response.ok) throw new Error(`plugin list HTTP ${response.status}`);
    const list = await response.json();
    // revoked.json sits beside registry.json; with none there, nothing is revoked.
    const revokedResponse = await fetch(new URL("revoked.json", registry), { signal: AbortSignal.timeout(20_000) });
    if (!revokedResponse.ok && revokedResponse.status !== 404) throw new Error(`revoked list HTTP ${revokedResponse.status}`);
    const revoked = revokedResponse.ok ? readRevoked(await revokedResponse.json()) : [];
    const live = selectPlugins(list, revoked).filter((plugin) => !taken.has(plugin.id));
    console.log(`[plugins] registry: ${live.length} shared, ${revoked.length} revoked`);
    return live;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`[plugins] using saved plugin list (${message})`);
    return selectPlugins(fallback).filter((plugin) => !taken.has(plugin.id));
  }
})();

/** The plugin guide in the docs (a site path, for `url()`). */
export const pluginsGuidePath = "docs/shell/plugins/";
