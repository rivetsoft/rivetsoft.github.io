import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

// Mistakes the docs audit (APPS-272) found more than once: steps that can't work when copied.

const roots = ["src/content/docs", "src/bodies", "src/pages", "src/data/apps.ts"];

function files(path: string): string[] {
  try {
    return readdirSync(path, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(path, e.name)) : [join(path, e.name)]));
  } catch {
    return [path];
  }
}

const docs = roots.flatMap(files).filter((f) => /\.(md|mdx|astro|ts)$/.test(f));

/** Each fenced code block: its language and its lines with their line numbers in the file. */
export function codeBlocks(text: string): { lang: string; lines: { n: number; text: string }[] }[] {
  const blocks: { lang: string; lines: { n: number; text: string }[] }[] = [];
  let open: { mark: string; lang: string; lines: { n: number; text: string }[] } | null = null;
  text.split("\n").forEach((line, i) => {
    const fence = line.match(/^\s*(`{3,}|~{3,})\s*([\w+-]*)/);
    if (!open && fence) open = { mark: fence[1], lang: fence[2].toLowerCase(), lines: [] };
    else if (open && line.trim().startsWith(open.mark) && line.trim().replace(/[`~]/g, "") === "") {
      blocks.push({ lang: open.lang, lines: open.lines });
      open = null;
    } else if (open) open.lines.push({ n: i + 1, text: line });
  });
  return blocks;
}

// Rivet's settings files and plugin.conf read a line as a comment only when it starts with #:
// a # after a value becomes part of the value. Shell and TOML blocks are left alone, since their
// trailing comments are real ones.
const configLangs = new Set(["", "ini", "conf", "config", "text", "txt", "properties"]);
export const trailingComment = /^\s*[^\s#=][^\s=]*\s*=\s*\S.*?\s#/;

describe("the docs' examples", () => {
  it("never run --install-… from a build folder, which the apps refuse", () => {
    const found: string[] = [];
    for (const file of docs) {
      readFileSync(file, "utf8")
        .split("\n")
        .forEach((line, i) => {
          if (/target\/(release|debug)\/\S*.*--install-/.test(line)) found.push(`${file}:${i + 1}: ${line.trim()}`);
        });
    }
    assert.deepEqual(found, [], "Use utilities/rivet-dev install APP instead: a program run from target/ refuses to add a launcher entry, a service or a sign-in entry");
  });

  it("keep comments in key=value settings on lines of their own", () => {
    const found: string[] = [];
    for (const file of docs.filter((f) => /\.mdx?$/.test(f))) {
      for (const block of codeBlocks(readFileSync(file, "utf8"))) {
        if (!configLangs.has(block.lang)) continue;
        for (const line of block.lines) if (trailingComment.test(line.text)) found.push(`${file}:${line.n}: ${line.text.trim()}`);
      }
    }
    assert.deepEqual(found, [], "Put each comment on its own line above its key: a # after a value is read as part of the value");
  });

  it("the check catches what it is for", () => {
    assert.ok(trailingComment.test("logo=none             # mascot, none, or a path"));
    assert.ok(trailingComment.test("output.HDMI-A-1=layout=scrolling   # this display"));
    assert.ok(!trailingComment.test("# a comment of its own"));
    assert.ok(!trailingComment.test("logo=none"));
    assert.ok(!trailingComment.test("color=#d53f8c"));
    assert.deepEqual(codeBlocks("a\n```ini\nx=1\n```\n").map((b) => [b.lang, b.lines.map((l) => l.n)]), [["ini", [3]]]);
  });
});
