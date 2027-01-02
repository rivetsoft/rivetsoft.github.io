import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { shorten, slug, syncedPages } from "../scripts/developers-sync.mjs";

const docs = "src/content/docs/docs";
const required = ["build/index", "build/anatomy", "build/components", "build/icons", "build/crates", "rivet-build", "build/releasing", "plugins/shell", "buckingbar", "catchcan", "snapset", "countersink", "driftpin"];
const text = (page: string) => readFileSync(`${docs}/${page}`, "utf8");

describe("the Labs pages that come from our repositories", () => {
  for (const name of required) {
    it(`labs/${name}.mdx is there with its title and description`, () => {
      const file = `${docs}/labs/${name}.mdx`;
      assert.ok(existsSync(file), `${file} is missing: run npm run developers:sync`);
      const front = readFileSync(file, "utf8").match(/^---\n([\s\S]*?)\n---\n/);
      assert.ok(front, `${file} has no frontmatter`);
      assert.match(front[1], /^title: \S/m);
      assert.match(front[1], /^description: \S/m);
    });
  }

  it("each template has its page, and each picture a page links is there", () => {
    const pages = syncedPages();
    for (const name of required) assert.ok(pages.includes(`labs/${name}.mdx`), `labs/${name}.mdx has no template in scripts/synced/`);
    for (const page of pages) {
      for (const [, path] of text(page).matchAll(/(?:\]\(|from ')(\.\.\/[^)']+\.(?:png|jpg))/g)) {
        assert.ok(existsSync(new URL(path, new URL(`../${docs}/${page}`, import.meta.url))), `${page} links ${path}, which isn't there`);
      }
    }
  });

  it("no page sends people to the old rivet-dev new", () => {
    for (const page of syncedPages()) assert.doesNotMatch(text(page), /rivet-dev new/, page);
  });

  it("each library says it's a work in progress and installs from git", () => {
    for (const name of ["buckingbar", "catchcan", "snapset", "countersink", "driftpin"]) {
      const page = text(`labs/${name}.mdx`);
      assert.match(page, /title="Work in progress"/, name);
      assert.match(page, new RegExp(`--git https://github.com/rivetsoft/${name} `), name);
      assert.match(page, /^## Limits$/m, name);
    }
  });
});

describe("the two sets of docs", { skip: existsSync("dist/docs/labs") ? false : "no dist/: run npm run build first" }, () => {
  const html = (path: string) => readFileSync(`dist/${path}index.html`, "utf8");
  const sidebar = (path: string) => [...html(path).match(/<nav class="sidebar[\s\S]*?<\/nav>/)![0].matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  const inLabs = (href: string) => /^(\/[a-z-]+)?\/docs\/labs\//.test(href);

  it("each page's sidebar holds only its own set", () => {
    for (const path of ["docs/", "docs/files/", "docs/contributing/", "de/docs/files/"]) assert.ok(sidebar(path).length > 10 && !sidebar(path).some(inLabs), path);
    for (const path of ["docs/labs/", "docs/labs/snapset/", "docs/labs/build/icons/", "de/docs/labs/build/"]) assert.ok(sidebar(path).length > 10 && sidebar(path).every(inLabs), path);
  });

  it("each page is marked with its set, for the switch and for search", () => {
    assert.match(html("docs/files/"), /data-pagefind-filter="set:docs"/);
    assert.match(html("docs/labs/snapset/"), /data-pagefind-filter="set:labs"/);
    assert.match(html("docs/labs/snapset/"), /<title>Snapset \| Rivetsoft Labs docs<\/title>/);
  });

  it("the old addresses lead to the new ones, in every language", () => {
    for (const language of ["", "es/", "de/", "fr/", "pt-br/", "ja/", "zh-cn/"]) {
      for (const [from, to] of [["developers/", "labs/build/"], ["developers/rivet-command/", "labs/rivet-build/"], ["developers/icons/", "labs/build/icons/"], ["contributing/building-an-app/", "labs/build/step-by-step/"], ["plugins/sharing/", "labs/plugins/sharing/"]]) {
        assert.ok(html(`${language}docs/${from}`).includes(`url=/${language}docs/${to}"`), `${language}docs/${from}`);
        assert.ok(existsSync(`dist/${language}docs/${to}index.html`), `${language}docs/${to}`);
      }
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
