/** The public roadmap: issues in rivetsoft/apps labeled `roadmap` and one of `roadmap: now`, `roadmap: next` or `roadmap: later`. */

export const roadmapRepo = "rivetsoft/apps";
export const ideasUrl = "https://github.com/rivetsoft/apps/discussions/categories/ideas";
export const newIdeaUrl = "https://github.com/rivetsoft/apps/discussions/new?category=ideas";

export const columns = [
  { id: "now", label: "Now" },
  { id: "next", label: "Next" },
  { id: "later", label: "Later" },
] as const;
export type ColumnId = (typeof columns)[number]["id"];

/** One card on the page. */
export interface RoadmapItem {
  number: number;
  title: string;
  summary: string;
  url: string;
  column: ColumnId;
  /** The value of each `app: X` label, as written, such as "notes". */
  apps: string[];
  comments: number;
  /** The Ideas discussion it came from, when the issue links one. */
  discussion?: number;
  /** The discussion's upvotes when it has one, else the issue's thumbs up. */
  upvotes: number;
  /** When the issue last changed, for the order within a column (newest first). */
  updated: string;
}

/** The fields the GitHub REST API's issue list gives that the page uses. */
export interface RawIssue {
  number: number;
  title: string;
  body?: string | null;
  html_url: string;
  state?: string;
  comments?: number;
  updated_at?: string;
  pull_request?: unknown;
  labels?: (string | { name?: string | null })[];
  reactions?: Record<string, unknown>;
}

const SUMMARY_MAX = 200;

/** Markdown made into one plain line: links keep their words, marks, pictures and HTML go. */
export function plainLine(text: string): string {
  return text
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/(\*\*|__|\*|_|~~)(?=\S)([^*_~]*?\S)\1/g, "$2")
    .replace(/^\s*(?:[-*+]|\d+[.)]|>)\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

function clip(text: string): string {
  if (text.length <= SUMMARY_MAX) return text;
  const cut = text.slice(0, SUMMARY_MAX - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > SUMMARY_MAX / 2 ? cut.slice(0, space) : cut).replace(/[\s,;:.]+$/, "")}…`;
}

/**
 * The card's one line: a `Summary:` line when the issue has one, or the paragraph under a
 * `Summary` heading (the issue form's), or else the first paragraph that isn't a heading.
 */
export function summaryOf(body: string | null | undefined): string {
  const text = (body ?? "").replace(/\r\n?/g, "\n").replace(/<!--[\s\S]*?-->/g, "");
  const line = text.match(/^\s*(?:\*\*|__)?summary(?:\*\*|__)?\s*:(?:\*\*|__)?\s*(.+)$/im);
  if (line && plainLine(line[1])) return clip(plainLine(line[1]));
  const blocks = text.split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean);
  const heading = blocks.findIndex((block) => /^#{1,6}\s+summary\s*$/i.test(block));
  if (heading >= 0 && blocks[heading + 1] && !blocks[heading + 1].startsWith("#")) {
    const found = plainLine(blocks[heading + 1]);
    if (found && found !== "_No response_") return clip(found);
  }
  for (const block of blocks) {
    if (/^#{1,6}\s/.test(block) || /^(```|~~~|---|\|)/.test(block)) continue;
    const found = plainLine(block);
    if (found && found !== "No response") return clip(found);
  }
  return "";
}

/** The number of the Ideas discussion in rivetsoft/apps that an issue's body links, if any. */
export function discussionOf(body: string | null | undefined): number | undefined {
  const found = (body ?? "").match(/https:\/\/github\.com\/rivetsoft\/apps\/discussions\/(\d+)/i);
  return found ? Number(found[1]) : undefined;
}

function labelNames(issue: RawIssue): string[] {
  return (issue.labels ?? []).map((label) => (typeof label === "string" ? label : (label?.name ?? ""))).map((name) => name.trim());
}

/** Open roadmap issues, as cards: pull requests, closed issues and issues without one column label are left out. */
export function selectRoadmap(raw: unknown): RoadmapItem[] {
  if (!Array.isArray(raw)) throw new Error("the roadmap list is not an array");
  const out: RoadmapItem[] = [];
  for (const issue of raw as RawIssue[]) {
    if (!issue || typeof issue !== "object" || issue.pull_request || (issue.state && issue.state !== "open")) continue;
    if (typeof issue.number !== "number" || typeof issue.title !== "string" || typeof issue.html_url !== "string") continue;
    if (!issue.html_url.startsWith("https://github.com/")) continue;
    const names = labelNames(issue);
    const lower = names.map((name) => name.toLowerCase());
    if (!lower.includes("roadmap")) continue;
    const picked = columns.filter((column) => lower.includes(`roadmap: ${column.id}`));
    if (picked.length !== 1) continue;
    const thumbs = Number(issue.reactions?.["+1"] ?? 0);
    out.push({
      number: issue.number,
      title: issue.title.trim(),
      summary: summaryOf(issue.body),
      url: issue.html_url,
      column: picked[0].id,
      apps: names.flatMap((name) => {
        const app = name.match(/^app:\s*(.+)$/i)?.[1].trim();
        return app ? [app] : [];
      }),
      comments: Number(issue.comments ?? 0) || 0,
      discussion: discussionOf(issue.body),
      upvotes: Number.isFinite(thumbs) ? thumbs : 0,
      updated: issue.updated_at ?? "",
    });
  }
  return sortRoadmap(out);
}

/** Most upvoted first, then most recently changed, then by number. */
export function sortRoadmap(items: RoadmapItem[]): RoadmapItem[] {
  return [...items].sort((a, b) => b.upvotes - a.upvotes || b.updated.localeCompare(a.updated) || a.number - b.number);
}

/** The cards with each linked discussion's upvotes in place of the issue's thumbs up. */
export function withUpvotes(items: RoadmapItem[], upvotes: Map<number, number>): RoadmapItem[] {
  return sortRoadmap(items.map((item) => (item.discussion && upvotes.has(item.discussion) ? { ...item, upvotes: upvotes.get(item.discussion) ?? item.upvotes } : item)));
}

/** The cards of one column. */
export function inColumn(items: RoadmapItem[], column: ColumnId): RoadmapItem[] {
  return items.filter((item) => item.column === column);
}

/** "1 upvote", "3 comments". */
export function count(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

/** A saved copy (the last deploy's roadmap.json, or the file in the repository), checked like live data. */
export function readSaved(raw: unknown): RoadmapItem[] | undefined {
  const items = (raw as { items?: unknown })?.items;
  if (!Array.isArray(items)) return undefined;
  const ids = new Set<string>(columns.map((column) => column.id));
  const ok = items.every(
    (item) =>
      item &&
      typeof item.number === "number" &&
      typeof item.title === "string" &&
      typeof item.summary === "string" &&
      typeof item.url === "string" &&
      item.url.startsWith("https://github.com/") &&
      ids.has(item.column) &&
      Array.isArray(item.apps),
  );
  return ok ? sortRoadmap(items as RoadmapItem[]) : undefined;
}
