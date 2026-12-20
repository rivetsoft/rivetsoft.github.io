/** A Rivet Shell plugin, as the Plugins page lists it. */
export interface PluginEntry {
  id: string;
  name: string;
  description: string;
  author: string;
  /** Where its source can be read. */
  homepage: string;
  /** The version Rivet Shell installs: the newest release that isn't revoked. Empty for one that comes with Rivet Shell. */
  version: string;
  /** The oldest Rivet Shell that release runs on, when its listing names one. */
  minVersion?: string;
  /** Rivetsoft's: comes with Rivet Shell, or is listed from rivetsoft/plugins' own folder. */
  official: boolean;
  /** An app's plugin: the program it needs, and that app's name. */
  requires?: { program: string; name: string };
}

/** A revocation from `shell/revoked.json`: those versions of that plugin, or every version when `versions` is empty. */
export interface Revocation {
  id: string;
  versions: string[];
}

const ID = /^[a-z0-9][a-z0-9_-]{0,39}$/;
const LISTING_KEYS = ["id", "name", "description", "author", "homepage", "license"] as const;

/** A listing is official exactly when its homepage is its folder here (Rivet Shell's and rivetsoft/plugins' rule). */
export const OFFICIAL_HOME = "https://github.com/rivetsoft/plugins/tree/main/shell/plugins/";

const text = (row: Record<string, unknown>, key: string) => (typeof row[key] === "string" ? (row[key] as string).trim() : "");

/** Whether `version` of plugin `id` is revoked. */
export function isRevoked(revoked: Revocation[], id: string, version: string): boolean {
  return revoked.some((entry) => entry.id === id && (entry.versions.length === 0 || entry.versions.includes(version)));
}

/** The revocations in `shell/revoked.json`; an entry with no id is skipped. */
export function readRevoked(raw: unknown): Revocation[] {
  const rows = (raw as { revoked?: unknown })?.revoked;
  if (!Array.isArray(rows)) throw new Error("the revoked list has no revoked array");
  const out: Revocation[] = [];
  for (const row of rows as Record<string, unknown>[]) {
    if (!row || typeof row !== "object") continue;
    const id = text(row, "id");
    if (!id) continue;
    const versions = Array.isArray(row["versions"]) ? (row["versions"] as unknown[]).flatMap((v) => (typeof v === "string" && v.trim() ? [v.trim()] : [])) : [];
    out.push({ id, versions });
  }
  return out;
}

/** A listing's releases Rivet Shell would install, newest first, less the revoked ones. */
function releases(id: string, raw: unknown, revoked: Revocation[]): { version: string; minVersion?: string }[] {
  if (!Array.isArray(raw)) return [];
  const out: { version: string; minVersion?: string }[] = [];
  const seen = new Set<string>();
  for (const row of raw as Record<string, unknown>[]) {
    if (!row || typeof row !== "object") continue;
    const version = text(row, "version");
    const min = row["min_version"];
    const ok =
      version !== "" &&
      version.length <= 40 &&
      !seen.has(version) &&
      text(row, "download").startsWith("https://") &&
      /^[0-9a-fA-F]{64}$/.test(text(row, "sha256")) &&
      (min === undefined || (typeof min === "string" && /^[0-9]+(\.[0-9]+)*$/.test(min.trim())));
    if (!ok) continue;
    seen.add(version);
    if (isRevoked(revoked, id, version)) continue;
    out.push(typeof min === "string" ? { version, minVersion: min.trim() } : { version });
  }
  return out;
}

/**
 * The shared plugins from `shell/registry.json` in rivetsoft/plugins (listing v2). The rules match
 * Rivet Shell's own (`plugin_store.rs`): a listing the shell would leave out of Get Plugins is not
 * shown here either. That includes a v1 listing (`release` and no `releases`), and one whose every
 * release is revoked.
 */
export function selectPlugins(raw: unknown, revoked: Revocation[] = []): PluginEntry[] {
  const rows = (raw as { plugins?: unknown })?.plugins;
  if (!Array.isArray(rows)) throw new Error("the plugin list has no plugins array");
  const out: PluginEntry[] = [];
  for (const row of rows as Record<string, unknown>[]) {
    if (!row || typeof row !== "object") continue;
    const id = text(row, "id");
    const ok =
      LISTING_KEYS.every((key) => typeof row[key] === "string") &&
      ID.test(id) &&
      text(row, "name") !== "" &&
      text(row, "homepage").startsWith("https://") &&
      text(row, "license") !== "" &&
      !out.some((entry) => entry.id === id);
    if (!ok) continue;
    const [newest] = releases(id, row["releases"], revoked);
    if (!newest) continue;
    const needs = row["requires"] && typeof row["requires"] === "object" ? (row["requires"] as Record<string, unknown>) : {};
    const requires = { program: text(needs, "program"), name: text(needs, "name") };
    out.push({
      id,
      name: text(row, "name"),
      description: text(row, "description"),
      author: text(row, "author"),
      homepage: text(row, "homepage"),
      version: newest.version,
      ...(newest.minVersion ? { minVersion: newest.minVersion } : {}),
      official: row["homepage"] === OFFICIAL_HOME + row["id"],
      ...(requires.program && requires.name ? { requires } : {}),
    });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

/** The plugins whose app has a page on the site: one that requires a program no page installs is left out. */
export function withAppPages(plugins: PluginEntry[], programs: Iterable<string>): PluginEntry[] {
  const onSite = new Set(programs);
  return plugins.filter((plugin) => !plugin.requires || onSite.has(plugin.requires.program));
}

/** The name and description from a plugin's `plugin.conf` (`key=value` lines, `#` comments). */
export function readPluginConf(text: string): { name: string; description: string } {
  const found: Record<string, string> = {};
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    const at = trimmed.indexOf("=");
    if (trimmed.startsWith("#") || at < 1) continue;
    found[trimmed.slice(0, at).trim()] = trimmed.slice(at + 1).trim();
  }
  return { name: found["name"] ?? "", description: found["description"] ?? "" };
}
