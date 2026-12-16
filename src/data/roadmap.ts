import { siteRoot } from "../seo";
import saved from "./roadmap.fallback.json";
import { readSaved, roadmapRepo, selectRoadmap, withUpvotes, type RoadmapItem } from "./roadmap-model";

// The roadmap is read from GitHub when the site is built (deploy.yml builds it every hour, so the
// page follows the issues). When GitHub can't be read, the page keeps what the last deploy
// published (its roadmap.json), and failing that the copy in roadmap.fallback.json: the build
// never fails over the roadmap.

function env(name: string): string | undefined {
  const value = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.[name];
  return value && value !== "undefined" ? value : undefined;
}

const token = env("GITHUB_TOKEN") || env("GH_TOKEN");
const issuesUrl = env("RIVET_ROADMAP_API") ?? `https://api.github.com/repos/${roadmapRepo}/issues?labels=roadmap&state=open&per_page=100`;
const lastDeployUrl = env("RIVET_ROADMAP_SAVED") ?? `${siteRoot}roadmap.json`;

function headers(): Record<string, string> {
  const out: Record<string, string> = { Accept: "application/vnd.github+json", "User-Agent": "rivet-web", "X-GitHub-Api-Version": "2022-11-28" };
  if (token) out.Authorization = `Bearer ${token}`;
  return out;
}

async function live(): Promise<RoadmapItem[]> {
  const raw: unknown[] = [];
  let next: string | undefined = issuesUrl;
  for (let page = 0; next && page < 5; page += 1) {
    const response = await fetch(next, { headers: headers(), signal: AbortSignal.timeout(20_000) });
    if (!response.ok) throw new Error(`roadmap issues HTTP ${response.status}`);
    const rows = await response.json();
    if (!Array.isArray(rows)) throw new Error("roadmap issues: not a list");
    raw.push(...rows);
    next = (response.headers.get("link") ?? "").match(/<([^>]+)>;\s*rel="next"/)?.[1];
  }
  const items = selectRoadmap(raw);
  return withUpvotes(items, await discussionUpvotes(items));
}

/** Each linked discussion's upvotes, in one GraphQL call. GraphQL needs a token; without one the issue's thumbs up stand in. */
async function discussionUpvotes(items: RoadmapItem[]): Promise<Map<number, number>> {
  const numbers = [...new Set(items.flatMap((item) => (item.discussion ? [item.discussion] : [])))].slice(0, 100);
  const found = new Map<number, number>();
  if (!token || numbers.length === 0 || env("RIVET_ROADMAP_API")) return found;
  try {
    const [owner, name] = roadmapRepo.split("/");
    const fields = numbers.map((n) => `d${n}: discussion(number: ${n}) { upvoteCount }`).join(" ");
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { ...headers(), "Content-Type": "application/json" },
      body: JSON.stringify({ query: `query { repository(owner: "${owner}", name: "${name}") { ${fields} } }` }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const repository = ((await response.json()) as { data?: { repository?: Record<string, { upvoteCount?: number } | null> } }).data?.repository ?? {};
    for (const n of numbers) {
      const upvotes = repository[`d${n}`]?.upvoteCount;
      if (typeof upvotes === "number") found.set(n, upvotes);
    }
  } catch (error) {
    console.warn(`[roadmap] discussion upvotes unavailable (${error instanceof Error ? error.message : String(error)})`);
  }
  return found;
}

async function lastDeploy(): Promise<RoadmapItem[]> {
  const response = await fetch(lastDeployUrl, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`last deploy's roadmap.json HTTP ${response.status}`);
  const items = readSaved(await response.json());
  if (!items) throw new Error("last deploy's roadmap.json is not a roadmap");
  return items;
}

export const roadmap: { items: RoadmapItem[]; source: "github" | "last-deploy" | "saved" } = await (async () => {
  try {
    const items = await live();
    console.log(`[roadmap] ${items.length} items from GitHub`);
    return { items, source: "github" as const };
  } catch (error) {
    console.warn(`[roadmap] GitHub unavailable (${error instanceof Error ? error.message : String(error)})`);
  }
  try {
    const items = await lastDeploy();
    console.warn(`[roadmap] using the last deploy's ${items.length} items`);
    return { items, source: "last-deploy" as const };
  } catch (error) {
    console.warn(`[roadmap] using the saved copy (${error instanceof Error ? error.message : String(error)})`);
  }
  return { items: readSaved(saved) ?? [], source: "saved" as const };
})();
