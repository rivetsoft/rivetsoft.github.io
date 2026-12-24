import { releaseApps } from "./apps";
import fallback from "./releases.fallback.json";
import softcoreRepo from "./releases.softcore-repo.json";
import { url } from "../paths";
import { listReleases, newestFullAsset, releaseAnchor, selectReleases, type AppRelease, type RawRelease } from "./release-model";

const APPS_API = "https://api.github.com/repos/rivetsoft/apps/releases?per_page=100";

function env(name: string): string | undefined {
  const value = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.[name];
  return value && value !== "undefined" ? value : undefined;
}

export interface ReleaseCatalog {
  /** Where rivetsoft/apps' releases came from. */
  source: "github" | "fallback";
  /** Each app's newest release. */
  bySlug: Record<string, AppRelease>;
  /** Every release of every listed app, newest first, for the releases page. */
  all: AppRelease[];
  /** Apps whose release info is the saved copy, because GitHub couldn't be reached. */
  fallbackSlugs: string[];
}

function githubToken(): string | undefined {
  return env("GITHUB_TOKEN") || env("GH_TOKEN");
}

async function fetchReleases(first: string): Promise<RawRelease[]> {
  const token = githubToken();
  const all: RawRelease[] = [];
  let url: string | undefined = first;
  for (let page = 0; url && page < 20; page += 1) {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "User-Agent": "rivet-web",
      "X-GitHub-Api-Version": "2022-11-28",
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(url, { headers, signal: AbortSignal.timeout(20_000) });
    if (!response.ok) {
      throw new Error(`GitHub releases HTTP ${response.status}`);
    }
    const data: unknown = await response.json();
    if (!Array.isArray(data)) throw new Error("GitHub releases response was not a list");
    all.push(...(data as RawRelease[]));
    const link = response.headers.get("link") ?? "";
    const next = link.split(",").find((part) => part.includes('rel="next"'));
    url = next?.match(/<([^>]+)>/)?.[1];
    if (!url && data.length === 100) {
      const base = new URL(first);
      base.searchParams.set("page", String(page + 2));
      url = base.toString();
    }
  }
  return all;
}

function summary(releases: readonly AppRelease[]): string {
  return releases.map((release) => `${release.slug} ${release.version}${release.prerelease ? " pre" : ""}`).join(", ") || "none";
}

/**
 * Softcore's releases from rivetsoft/softcore, from before it moved into rivetsoft/apps (0.1.0).
 * They stay listed, with their downloads where they are, beside its releases here.
 */
const earlier = softcoreRepo as RawRelease[];

/** rivetsoft/apps: having no matching release at all means something is wrong, so the saved copy is used. */
async function appsReleases(): Promise<{ releases: AppRelease[]; all: AppRelease[]; fallback: boolean }> {
  try {
    const raw = await fetchReleases(env("RIVET_RELEASES_API") ?? APPS_API);
    if (selectReleases(raw, releaseApps).length === 0) throw new Error("GitHub returned no matching releases");
    const releases = selectReleases([...raw, ...earlier], releaseApps);
    console.log(`[releases] rivetsoft/apps: ${summary(releases)}`);
    return { releases, all: listReleases([...raw, ...earlier], releaseApps), fallback: false };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`[releases] rivetsoft/apps: using saved release info (${message})`);
    const raw = [...(fallback as RawRelease[]), ...earlier];
    return { releases: selectReleases(raw, releaseApps), all: listReleases(raw, releaseApps), fallback: true };
  }
}

export const catalog: ReleaseCatalog = await (async () => {
  console.log(`[releases] github token: ${githubToken() ? "yes" : "no"}`);
  const apps = await appsReleases();
  return {
    source: apps.fallback ? "fallback" : "github",
    bySlug: Object.fromEntries(apps.releases.map((release) => [release.slug, release])),
    all: [...apps.all].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt) || a.slug.localeCompare(b.slug)),
    fallbackSlugs: apps.fallback ? releaseApps.map((app) => app.slug) : [],
  };
})();

export function releaseFor(slug: string): AppRelease | undefined {
  return catalog.bySlug[slug];
}

/** The releases page, filtered to one app, at that app's newest release when it has one. */
export function releasesLink(slug?: string): string {
  if (!slug) return url("releases/");
  const release = releaseFor(slug);
  return url(`releases/?app=${encodeURIComponent(slug)}`) + (release ? `#${releaseAnchor(release)}` : "");
}

/**
 * Rivet Manager's AppImage from its newest full release, for the home page's Download button. The
 * site is built every hour and on every release (deploy.yml), so the link follows new releases.
 */
export const managerDownload = newestFullAsset(catalog.all, "manager", "appimage");

/** Rivet Manager's FreeBSD build from its newest full release that has one, for the same buttons on a BSD. */
export const managerFreeBSD = newestFullAsset(catalog.all, "manager", "freebsd");
