import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";

import { decodeImageText } from "../src/markdown-image-text.mjs";

test("Astro's step that reads a Markdown picture's alt back decodes every character, once", () => {
  const code = decodeImageText(readFileSync("node_modules/astro/dist/content/runtime.js", "utf8"));
  const line = code.match(/const decodedImagePath = (.*);/)![1];
  const decode = new Function("imagePath", `return ${line}`) as (imagePath: string) => { alt: string };
  const alt = `Rivet's "A & B" <c> and a literal &#x27;`;
  const attribute = JSON.stringify({ alt }).replace(/[&"'<]/g, (char) => `&#x${char.charCodeAt(0).toString(16).toUpperCase()};`);
  assert.equal(decode(attribute).alt, alt);
});

test("no picture's alt in the built site is escaped twice", { skip: !existsSync("dist/index.html") && "no dist/; run npm run build" }, () => {
  const twice: string[] = [];
  let alts = 0;
  for (const file of readdirSync("dist", { recursive: true, encoding: "utf8" })) {
    if (!file.endsWith(".html")) continue;
    for (const [, alt] of readFileSync(`dist/${file}`, "utf8").matchAll(/\s(?:data-)?alt="([^"]*)"/g)) {
      alts += 1;
      if (/&(?:amp|#38|#x26);(?:#\d+|#x[0-9a-f]+|amp|lt|gt|quot|apos);/i.test(alt)) twice.push(`${file}: ${alt}`);
    }
  }
  assert.ok(alts > 0, "the site has pictures");
  assert.deepEqual(twice, []);
});
