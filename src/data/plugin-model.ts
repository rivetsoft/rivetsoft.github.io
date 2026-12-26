/** A plugin, as the Marketplace lists it. */
export interface PluginEntry {
  id: string;
  /** The apps it's for, by id: `shell`, `notes`, `edit`, `files`, `softcore`. */
  apps: string[];
  /** What it may see and change, as its listing names them. */
  permissions: string[];
  /** Its pictures, each with its caption. */
  screenshots: { url: string; caption: string }[];
  /**
   * Its cover, the picture its card shows: an https address of a 1280×720 PNG or WebP from its
   * listing, or a picture of the site's own for a plugin that comes with Rivet Shell. Missing when
   * the listing has none, or it couldn't be read when the site was built.
   */
  cover?: string;
  name: string;
  description: string;
  author: string;
  /** Where its source can be read. */
  homepage: string;
  /** The version Rivet Shell installs: the newest release that isn't revoked. Empty for one that comes with Rivet Shell. */
  version: string;
  /** The oldest Rivet Shell that release runs on, when its listing names one. */
  minVersion?: string;
  /** The oldest version of each app that release runs on, for the apps it names one for. */
  minVersions: Record<string, string>;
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

/** A plugin's cover, as rivetsoft/plugins holds every listing to: 1280×720, a PNG or WebP, at most 1 MiB. */
export const COVER = { width: 1280, height: 720, maxBytes: 1024 * 1024 };

/** A listing's cover address: https, ending in .png or .webp. */
export const coverUrlOk = (v: string) => /^https:\/\/\S+\.(png|webp)$/i.test(v);

/** Whether a cover's bytes are a PNG or WebP of exactly the cover's size, from the header. */
export function coverOk(b: Uint8Array): boolean {
  if (b.length > COVER.maxBytes || b.length < 30) return false;
  const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const ascii = (from: number, to: number) => String.fromCharCode(...b.subarray(from, to));
  let size: [number, number] | null = null;
  if (view.getUint32(0) === 0x89504e47 && ascii(12, 16) === "IHDR") size = [view.getUint32(16), view.getUint32(20)];
  else if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") {
    const chunk = ascii(12, 16);
    const u24 = (at: number) => b[at]! | (b[at + 1]! << 8) | (b[at + 2]! << 16);
    if (chunk === "VP8X") size = [1 + u24(24), 1 + u24(27)];
    else if (chunk === "VP8 ") size = [view.getUint16(26, true) & 0x3fff, view.getUint16(28, true) & 0x3fff];
    else if (chunk === "VP8L" && b[20] === 0x2f) {
      const bits = view.getUint32(21, true);
      size = [1 + (bits & 0x3fff), 1 + ((bits >>> 14) & 0x3fff)];
    }
  }
  return size !== null && size[0] === COVER.width && size[1] === COVER.height;
}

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

const VERSION = /^[0-9]+(\.[0-9]+)*$/;

/** A release's oldest version of each app, from the index's `min_versions`; null when it isn't one. */
function perApp(raw: unknown): Record<string, string> | null {
  if (raw === undefined) return {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const out: Record<string, string> = {};
  for (const [app, version] of Object.entries(raw as Record<string, unknown>)) {
    if (!ID.test(app) || typeof version !== "string" || !VERSION.test(version.trim())) return null;
    out[app] = version.trim();
  }
  return out;
}

interface Release {
  version: string;
  minVersion?: string;
  minVersions: Record<string, string>;
}

/** A listing's releases the apps would install, newest first, less the revoked ones. */
function releases(id: string, raw: unknown, revoked: Revocation[]): Release[] {
  if (!Array.isArray(raw)) return [];
  const out: Release[] = [];
  const seen = new Set<string>();
  for (const row of raw as Record<string, unknown>[]) {
    if (!row || typeof row !== "object") continue;
    const version = text(row, "version");
    const min = row["min_version"];
    const each = perApp(row["min_versions"]);
    const ok =
      each !== null &&
      version !== "" &&
      version.length <= 40 &&
      !seen.has(version) &&
      text(row, "download").startsWith("https://") &&
      /^[0-9a-fA-F]{64}$/.test(text(row, "sha256")) &&
      (min === undefined || (typeof min === "string" && VERSION.test(min.trim())));
    if (!ok || each === null) continue;
    seen.add(version);
    if (isRevoked(revoked, id, version)) continue;
    const shell = typeof min === "string" ? min.trim() : each["shell"];
    out.push({ version, ...(shell ? { minVersion: shell } : {}), minVersions: shell ? { ...each, shell } : each });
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
    const strings = (key: string) => (Array.isArray(row[key]) ? (row[key] as unknown[]).flatMap((v) => (typeof v === "string" && v.trim() ? [v.trim().toLowerCase()] : [])) : []);
    const apps = strings("apps").filter((app) => ID.test(app));
    const shots = Array.isArray(row["screenshots"]) ? (row["screenshots"] as Record<string, unknown>[]) : [];
    const cover = text(row, "cover");
    out.push({
      id,
      // A listing from Rivet Shell's own list names no app: it's the shell's.
      apps: apps.length ? apps : ["shell"],
      permissions: strings("permissions").filter((p) => p in PERMISSIONS),
      screenshots: shots.flatMap((shot) => (shot && typeof shot === "object" && text(shot, "url").startsWith("https://") ? [{ url: text(shot, "url"), caption: text(shot, "caption") }] : [])),
      ...(coverUrlOk(cover) ? { cover } : {}),
      minVersions: newest.minVersions,
      name: text(row, "name"),
      description: text(row, "description"),
      author: text(row, "author"),
      homepage: text(row, "homepage"),
      version: newest.version,
      ...(newest.minVersion ? { minVersion: newest.minVersion } : {}),
      official: typeof row["official"] === "boolean" ? row["official"] : row["homepage"] === OFFICIAL_HOME + row["id"],
      ...(requires.program && requires.name ? { requires } : {}),
    });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * What a plugin may see and change, as its listing's `permissions` name them: the word on its
 * badge, and the sentence behind it. The first three are the apps' (rivet-ext), the rest what a
 * plugin may ask Rivet Shell for (Shell plugin API 2).
 */
export const PERMISSIONS: Record<string, { label: string; means: string }> = {
  read: { label: "Reads", means: "Reads the file or note you have open" },
  write: { label: "Changes", means: "Changes the file or note you have open" },
  network: { label: "Network", means: "Uses the internet" },
  apps: { label: "Apps", means: "Sees which apps are installed" },
  launch: { label: "Opens Apps", means: "Opens apps, files and folders" },
  pins: { label: "Pins", means: "Sees and changes the dock's pinned apps" },
  recent: { label: "Recent Files", means: "Sees your recent files" },
  user: { label: "Your Name", means: "Sees your name and picture" },
  power: { label: "Power", means: "Locks, suspends, and asks to log out, restart or shut down" },
  keys: { label: "Super Key", means: "Opens when you tap the Super key" },
};

/**
 * The Marketplace's plugins from `index.json` in rivetsoft/plugins: every listing of the apps'
 * list and Rivet Shell's, each with its `list` and the apps it's for, and both lists'
 * revocations. Each list is read with [selectPlugins]'s rules, less its own revoked releases.
 */
export function selectMarket(raw: unknown): PluginEntry[] {
  const index = raw as { plugins?: unknown; revoked?: unknown };
  if (!Array.isArray(index?.plugins)) throw new Error("the index has no plugins array");
  const rows = index.plugins as Record<string, unknown>[];
  const lists = [...new Set(rows.flatMap((row) => (row && typeof row === "object" && typeof row["list"] === "string" ? [row["list"]] : [])))];
  const out: PluginEntry[] = [];
  for (const list of lists) {
    const revoked = Array.isArray(index.revoked) ? readRevoked({ revoked: (index.revoked as Record<string, unknown>[]).filter((row) => row?.["list"] === list) }) : [];
    out.push(...selectPlugins({ plugins: rows.filter((row) => row?.["list"] === list) }, revoked));
  }
  return out.sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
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
