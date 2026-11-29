import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import test from "node:test";

import { blogCategoryIds } from "../src/data/blog.ts";

// Every post needs what search results and link previews show: a description, a category, at
// least one keyword, and a cover picture with words for people who can't see it. The build
// checks the same through the collection's schema; this says which post and what is missing.
const dir = "src/content/blog";
const posts = readdirSync(dir).filter((name) => name.endsWith(".md"));

/** The frontmatter's plain keys, and its lists (`key:` followed by `  - item` lines). */
function frontmatter(text: string) {
  const block = text.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
  const fields: Record<string, string | string[]> = {};
  let list: string[] | undefined;
  for (const line of block.split("\n")) {
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && list) {
      list.push(item[1].trim());
      continue;
    }
    const pair = line.match(/^([A-Za-z]+):\s*(.*)$/);
    if (!pair) continue;
    if (pair[2] === "") {
      list = [];
      fields[pair[1]] = list;
    } else {
      list = undefined;
      fields[pair[1]] = pair[2].trim();
    }
  }
  return fields;
}

test("there are posts to check", () => {
  assert.ok(posts.length > 0);
});

for (const name of posts) {
  test(`${name} has a description, a category, keywords and a cover`, () => {
    const data = frontmatter(readFileSync(resolve(dir, name), "utf8"));
    assert.ok(typeof data.description === "string" && data.description.length >= 50, "description: a sentence or two for search results");
    assert.ok(typeof data.description === "string" && data.description.length <= 170, "description: at most about 160 characters, or search results cut it");
    assert.ok(typeof data.category === "string" && (blogCategoryIds as string[]).includes(data.category), `category: one of ${blogCategoryIds.join(", ")}`);
    assert.ok(Array.isArray(data.keywords) && data.keywords.length > 0, "keywords: a list of the searches this post answers");
    assert.ok(typeof data.cover === "string", "cover: a real screenshot");
    assert.ok(existsSync(resolve(dirname(resolve(dir, name)), data.cover as string)), `cover: ${data.cover} is missing`);
    assert.ok(typeof data.coverAlt === "string" && data.coverAlt.length > 0, "coverAlt: what the cover shows");
    if (data.category === "comparisons") {
      assert.ok(typeof data.shortTitle === "string" && /\svs\s/.test(data.shortTitle), 'shortTitle: "X vs Y", the name the site footer shows');
    }
    if (typeof data.shortTitle === "string") {
      assert.ok(data.shortTitle.length <= 40 && !data.shortTitle.includes(":"), "shortTitle: at most 40 characters, the names only, with no tagline");
    }
  });
}
