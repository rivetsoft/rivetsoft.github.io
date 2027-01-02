import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { markdownPath, pageMarkdown } from "../src/docs-markdown.mjs";

const page = (body: string) =>
  pageMarkdown(`<head><meta name="description" content="What it is."></head><h1>Title</h1><div class="sl-markdown-content">${body}</div>`, "https://rivetsoft.org/docs/x/")!.markdown.split("\n\n").slice(3).join("\n\n").trim();

describe("a docs page as Markdown", () => {
  it("starts with its title, description and address", () => {
    const made = pageMarkdown('<meta name="description" content="What it is."><h1>Title</h1><div class="sl-markdown-content"><p>Hi.</p></div>', "https://rivetsoft.org/docs/x/")!;
    assert.equal(made.markdown, "# Title\n\n> What it is.\n\nWeb page: https://rivetsoft.org/docs/x/\n\nHi.\n");
  });

  it("leaves a redirect out", () => assert.equal(pageMarkdown("<h1>Moved</h1>", "https://rivetsoft.org/docs/x/"), undefined));

  it("keeps a code block's lines as they are", () => {
    assert.equal(page('<figure class="frame"><figcaption><span class="title">a.sh</span></figcaption><pre data-language="sh"><code><div class="ec-line"><span>if x; then</span></div><div class="ec-line">  echo *</div></code></pre></figure>'), "`a.sh`:\n\n```sh\nif x; then\n  echo *\n```");
  });

  it("writes a note as a quote with its title", () => {
    assert.equal(page('<aside aria-label="Early" class="starlight-aside"><p class="starlight-aside__title">Early</p><div><p>It is.</p></div></aside>'), "> **Early**\n>\n> It is.");
  });

  it("writes every tab, hidden ones too", () => {
    assert.equal(page('<starlight-tabs><div class="tablist-wrapper"><a id="a">Files</a><a id="b">Notes</a></div><div role="tabpanel" aria-labelledby="a"><p>One</p></div><div role="tabpanel" aria-labelledby="b" hidden><p>Two</p></div></starlight-tabs>'), "**Files**\n\nOne\n\n**Notes**\n\nTwo");
  });

  it("writes tables, nested lists and links", () => {
    assert.equal(page("<table><tr><th>A</th><th>B</th></tr><tr><td><code>x|y</code></td><td>2</td></tr></table>"), "| A | B |\n| --- | --- |\n| `x\\|y` | 2 |");
    assert.equal(page('<ul><li>One<ul><li>In</li></ul></li><li><a href="/files/">Two</a></li></ul>'), "- One\n  - In\n- [Two](https://rivetsoft.org/files/)");
  });
});

describe("the docs' Markdown copies", { skip: existsSync("dist/docs/labs") ? false : "no dist/: run npm run build first" }, () => {
  const source = "src/content/docs/docs";
  const paths = readdirSync(source, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.mdx?$/.test(file))
    .map((file) => `docs/${file.replace(/\.mdx?$/, "").replace(/(^|\/)index$/, "")}/`.replace(/\/\/$/, "/"));
  const read = (path: string) => readFileSync(`dist/${path}`, "utf8");

  it("every docs page has one, links to it and is in llms.txt", () => {
    assert.ok(paths.filter((path) => path.startsWith("docs/labs/")).length > 15);
    const list = read("llms.txt");
    for (const path of paths) {
      const copy = markdownPath(path);
      assert.ok(existsSync(`dist/${copy}`), `${copy} is missing`);
      assert.match(read(copy), /^# \S.*\n\n> \S/, copy);
      assert.ok(list.includes(`](https://rivetsoft.org/${copy}): `), `llms.txt lacks ${copy}`);
      assert.match(read(`${path}index.html`), new RegExp(`<a href="/${copy}"[^>]*>Read as Markdown<`), path);
    }
  });

  it("they hold no markup outside code, and their links to the docs lead somewhere", () => {
    for (const path of paths) {
      const copy = read(markdownPath(path));
      const words = copy.replace(/^( *(?:> )?)(`{3,})[\s\S]*?^\1\2$/gm, "").replace(/(`+)[\s\S]*?\1/g, "");
      assert.doesNotMatch(words, /(?<!\\)<\/?[a-z]/i, path);
      for (const [, to] of `${words}\n${read("llms.txt")}`.matchAll(/\]\(https:\/\/rivetsoft\.org\/([^)#?]*)/g)) {
        assert.ok(existsSync(`dist/${decodeURI(to)}${to === "" || to.endsWith("/") ? "index.html" : ""}`), `${path} links ${to}`);
      }
    }
  });
});
