import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

import { allApps, apps, releaseApps } from "../src/data/apps.ts";
import { isEdge, listReleases, selectReleases, type RawRelease } from "../src/data/release-model.ts";

const raw = (tag: string, published: string, extra: Partial<RawRelease> = {}): RawRelease => ({
  tag_name: tag,
  published_at: published,
  html_url: `https://github.com/rivetsoft/apps/releases/tag/${tag}`,
  ...extra,
});

test("edge builds are never listed, by tag or by version", () => {
  assert.ok(isEdge("rivet-notes-edge"));
  assert.ok(isEdge("v0.12.0-edge.20261127.gabc1234"));
  assert.ok(!isEdge("rivet-notes-v0.4.2"));
  const data = [
    raw("rivet-notes-v0.4.2", "2026-11-26T00:00:00Z"),
    raw("rivet-notes-edge", "2026-11-28T00:00:00Z", { prerelease: true }),
    raw("v0.12.0-edge.20261127.gabc1234", "2026-11-28T01:00:00Z", { prerelease: true }),
    raw("v0.11.1", "2026-11-27T00:00:00Z"),
  ];
  assert.deepEqual(
    listReleases(data, releaseApps).map((release) => release.tag),
    ["v0.11.1", "rivet-notes-v0.4.2"],
  );
  assert.deepEqual(selectReleases(data, releaseApps).map((release) => release.tag).sort(), ["rivet-notes-v0.4.2", "v0.11.1"]);
});

test("held and coming soon apps' releases are left out until they release", () => {
  const hidden = allApps.filter((app) => app.held || app.comingSoon);
  assert.ok(hidden.length > 0);
  const data = hidden.flatMap((app) => app.tagPrefixes.map((prefix) => raw(`${prefix}0.1.0`, "2026-11-28T00:00:00Z")));
  assert.deepEqual(listReleases(data, releaseApps), []);
});

test("drafts are left out, and every release is listed newest first", () => {
  const data = [
    raw("rivet-edit-v0.3.1", "2026-11-25T00:00:00Z"),
    raw("rivet-edit-v0.3.2", "2026-11-26T00:00:00Z"),
    raw("rivet-edit-v0.4.0", "2026-11-27T00:00:00Z", { draft: true }),
  ];
  assert.deepEqual(
    listReleases(data, releaseApps).map((release) => release.version),
    ["0.3.2", "0.3.1"],
  );
});

const page = "dist/releases/index.html";

test("the built releases page shows only listed apps, and no edge build", { skip: !existsSync(page) && "no dist/; run npm run build" }, () => {
  const html = readFileSync(page, "utf8");
  const shown = new Set([...html.matchAll(/<li class="rel"[^>]*data-app="([^"]+)"/g)].map((match) => match[1]));
  assert.ok(shown.size > 0, "the page lists releases");
  const listed = new Set(apps.filter((app) => !app.comingSoon).map((app) => app.slug));
  for (const slug of shown) assert.ok(listed.has(slug), `${slug} is held or coming soon, or unknown`);
  for (const id of html.matchAll(/<li class="rel"[^>]*id="([^"]+)"/g)) assert.ok(!/edge/.test(id[1]), `${id[1]} is an edge build`);
});
