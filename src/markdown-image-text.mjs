// Fixes the words Astro gives Markdown pictures. It passes each picture's alt text from one build
// step to the next as JSON in an HTML attribute, and the step that reads it back
// (astro/dist/content/runtime.js, updateImageReferencesInBody) decodes only the double quotes before
// it escapes everything again. An apostrophe then reaches the page as &amp;#x27;, which a screen
// reader reads aloud, and so do & and < the same way. This makes that step decode every character.
// The build stops if Astro's code has changed: check whether Astro decodes them itself by then, and
// delete this if so (test/image-alts.test.ts says).
const broken = `JSON.parse(imagePath.replaceAll("&#x22;", '"'))`;
const fixed = "JSON.parse(imagePath.replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16))))";

export function decodeImageText(code) {
  if (!code.includes(broken)) throw new Error("src/markdown-image-text.mjs: Astro's updateImageReferencesInBody has changed, so its fix no longer applies");
  return code.replace(broken, () => fixed);
}

export default function markdownImageText() {
  return {
    name: "markdown-image-text",
    enforce: "pre",
    transform(code, id) {
      if (/\/astro\/dist\/content\/runtime\.js(?:\?|$)/.test(id)) return { code: decodeImageText(code), map: null };
    },
  };
}
