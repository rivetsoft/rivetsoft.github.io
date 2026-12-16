import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it, test } from "node:test";

import { count, discussionOf, inColumn, plainLine, readSaved, selectRoadmap, summaryOf, withUpvotes, type RawIssue } from "../src/data/roadmap-model.ts";

const issue = (over: Partial<RawIssue> = {}): RawIssue => ({
  number: 12,
  title: "Keyboard shortcuts you can change",
  body: "Pick your own keys in every app.\n\nMore detail here.",
  html_url: "https://github.com/rivetsoft/apps/issues/12",
  state: "open",
  comments: 3,
  updated_at: "2026-12-10T00:00:00Z",
  labels: [{ name: "roadmap" }, { name: "roadmap: now" }, { name: "app: notes" }, { name: "app: edit" }, { name: "enhancement" }],
  reactions: { "+1": 4 },
  ...over,
});

describe("summaryOf", () => {
  it("takes the first paragraph, as one plain line", () => {
    assert.equal(summaryOf("Pick **your own** keys in [every app](https://x.org).\nOn two lines.\n\nNot this."), "Pick your own keys in every app. On two lines.");
  });

  it("prefers a Summary: line anywhere in the body", () => {
    assert.equal(summaryOf("Long background first.\n\nSummary: The short version.\n"), "The short version.");
    assert.equal(summaryOf("**Summary:** Bold label."), "Bold label.");
  });

  it("reads the paragraph under the issue form's Summary heading", () => {
    assert.equal(summaryOf("### Summary\n\nWhat it is.\n\n### Apps\n\nNotes"), "What it is.");
  });

  it("skips headings, comments, empty form answers and code", () => {
    assert.equal(summaryOf("<!-- hidden -->\n# Title\n\n_No response_\n\n```\ncode\n```\n\nThe real one."), "The real one.");
    assert.equal(summaryOf(""), "");
    assert.equal(summaryOf(null), "");
  });

  it("clips a long paragraph at a word", () => {
    const long = summaryOf("word ".repeat(80));
    assert.ok(long.length <= 200);
    assert.ok(long.endsWith("word…"));
  });

  it("drops HTML and pictures", () => {
    assert.equal(plainLine('<img src="x"> ![shot](a.png) Hello <b>there</b>'), "Hello there");
  });
});

describe("discussionOf", () => {
  it("finds a linked discussion in rivetsoft/apps only", () => {
    assert.equal(discussionOf("From https://github.com/rivetsoft/apps/discussions/41#top"), 41);
    assert.equal(discussionOf("https://github.com/someone/else/discussions/41"), undefined);
    assert.equal(discussionOf(undefined), undefined);
  });
});

describe("selectRoadmap", () => {
  it("makes a card from an open roadmap issue", () => {
    const [item] = selectRoadmap([issue({ body: "Summary: Pick keys.\n\nIdea: https://github.com/rivetsoft/apps/discussions/7" })]);
    assert.equal(item.column, "now");
    assert.equal(item.summary, "Pick keys.");
    assert.deepEqual(item.apps, ["notes", "edit"]);
    assert.equal(item.comments, 3);
    assert.equal(item.upvotes, 4);
    assert.equal(item.discussion, 7);
  });

  it("leaves out pull requests, closed issues, and issues without exactly one column", () => {
    const items = selectRoadmap([
      issue({ number: 1, pull_request: {} }),
      issue({ number: 2, state: "closed" }),
      issue({ number: 3, labels: ["roadmap"] }),
      issue({ number: 4, labels: ["roadmap", "roadmap: now", "roadmap: later"] }),
      issue({ number: 5, labels: ["roadmap: next"] }),
      issue({ number: 6, html_url: "javascript:alert(1)" }),
      "not an issue" as unknown as RawIssue,
      issue({ number: 7, labels: ["Roadmap", "Roadmap: Later"] }),
    ]);
    assert.deepEqual(
      items.map((item) => [item.number, item.column]),
      [[7, "later"]],
    );
    assert.throws(() => selectRoadmap({}));
  });

  it("sorts by upvotes, then the newest change", () => {
    const items = selectRoadmap([
      issue({ number: 1, reactions: { "+1": 1 }, updated_at: "2026-12-01T00:00:00Z" }),
      issue({ number: 2, reactions: { "+1": 1 }, updated_at: "2026-12-05T00:00:00Z" }),
      issue({ number: 3, reactions: { "+1": 9 } }),
    ]);
    assert.deepEqual(
      items.map((item) => item.number),
      [3, 2, 1],
    );
  });

  it("uses the discussion's upvotes when it has them", () => {
    const items = selectRoadmap([
      issue({ number: 1, reactions: { "+1": 2 }, body: "https://github.com/rivetsoft/apps/discussions/5" }),
      issue({ number: 2, reactions: { "+1": 3 } }),
    ]);
    const ranked = withUpvotes(items, new Map([[5, 10]]));
    assert.deepEqual(
      ranked.map((item) => [item.number, item.upvotes]),
      [
        [1, 10],
        [2, 3],
      ],
    );
  });

  it("splits into columns", () => {
    const items = selectRoadmap([issue({ number: 1 }), issue({ number: 2, labels: ["roadmap", "roadmap: next"] })]);
    assert.deepEqual(
      inColumn(items, "next").map((item) => item.number),
      [2],
    );
    assert.deepEqual(inColumn(items, "later"), []);
  });
});

describe("readSaved", () => {
  it("takes a saved copy only when every item is a card", () => {
    const items = selectRoadmap([issue({})]);
    assert.deepEqual(readSaved({ items }), items);
    assert.deepEqual(readSaved({ items: [] }), []);
    assert.equal(readSaved({ items: [{ ...items[0], column: "someday" }] }), undefined);
    assert.equal(readSaved({ items: [{ ...items[0], url: "http://evil.example" }] }), undefined);
    assert.equal(readSaved("<html>"), undefined);
  });

  it("the committed copy publishes no roadmap", () => {
    assert.deepEqual(JSON.parse(readFileSync("src/data/roadmap.fallback.json", "utf8")), { items: [] });
  });
});

test("count says one or many", () => {
  assert.equal(count(1, "upvote"), "1 upvote");
  assert.equal(count(0, "comment"), "0 comments");
});

test("the built roadmap page has its columns, the idea button and its data", { skip: existsSync("dist") ? false : "no dist/: run npm run build first" }, () => {
  const html = readFileSync("dist/roadmap/index.html", "utf8");
  for (const column of ["Now", "Next", "Later"]) assert.match(html, new RegExp(`id="road-${column.toLowerCase()}-title"`));
  assert.match(html, /href="https:\/\/github\.com\/rivetsoft\/apps\/discussions\/new\?category=ideas"/);
  assert.ok(Array.isArray(JSON.parse(readFileSync("dist/roadmap.json", "utf8")).items));
  assert.match(readFileSync("dist/resources/index.html", "utf8"), /href="[^"]*roadmap\/"/);
});
