import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, it } from "node:test";

import { shorten, slug } from "../scripts/developers-sync.mjs";

const dir = "src/content/docs/docs/developers";
const required = ["index", "anatomy", "components", "icons", "crates", "rivet-command", "releasing"];

describe("the Developers pages", () => {
  for (const name of required) {
    it(`${name}.mdx is there with its title and description`, () => {
      const file = `${dir}/${name}.mdx`;
      assert.ok(existsSync(file), `${file} is missing: run npm run developers:sync`);
      const front = readFileSync(file, "utf8").match(/^---\n([\s\S]*?)\n---\n/);
      assert.ok(front, `${file} has no frontmatter`);
      assert.match(front[1], /^title: \S/m);
      assert.match(front[1], /^description: \S/m);
    });
  }

  it("each page has a template, and each picture it links is there", () => {
    for (const page of readdirSync(dir).filter((f) => f.endsWith(".mdx"))) {
      assert.ok(existsSync(`scripts/developers/${page}`), `${page} has no template in scripts/developers/`);
      const text = readFileSync(`${dir}/${page}`, "utf8");
      for (const [, path] of text.matchAll(/(?:\]\(|from ')(\.\.\/[^)']+\.(?:png|jpg))/g)) {
        assert.ok(existsSync(new URL(path, new URL(`../${dir}/`, import.meta.url))), `${page} links ${path}, which isn't there`);
      }
    }
  });

  it("no page sends people to the old rivet-dev new", () => {
    for (const page of readdirSync(dir).filter((f) => f.endsWith(".mdx"))) {
      assert.doesNotMatch(readFileSync(`${dir}/${page}`, "utf8"), /rivet-dev new/, page);
    }
  });
});

describe("developers-sync", () => {
  it("makes GitHub's heading anchors", () => {
    assert.equal(slug("Outside Rivetsoft's repository"), "outside-rivetsofts-repository");
    assert.equal(slug("The manifest: `[package.metadata.rivet]`"), "the-manifest-packagemetadatarivet");
  });

  it("shortens a crate's description to its first sentence, without brackets", () => {
    assert.equal(shorten("Git with no interface, by running the `git` program."), "Git, by running the `git` program.");
    assert.equal(shorten("Checks and screenshots (in memory). Built optimised even in debug builds."), "Checks and screenshots.");
  });
});
