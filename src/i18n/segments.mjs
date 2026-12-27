// Finds the words in a built page and swaps in a language's own. English stays where it is written,
// in the components; this reads the HTML they make, so a page has no second copy of its words.
// The middleware translates with it, and scripts/i18n-extract.mjs collects en.json with it.
import { defaultTreeAdapter as tree, parse, serialize } from "parse5";

const INLINE = new Set(["a", "abbr", "b", "br", "code", "em", "i", "img", "kbd", "small", "span", "strong", "sub", "sup", "svg", "time", "wbr"]);
const SKIP = new Set(["script", "style", "pre", "svg", "noscript"]);
const OPAQUE = new Set(["br", "code", "img", "kbd", "svg", "wbr"]);
const ATTRS = ["alt", "title", "aria-label", "placeholder", "data-alt", "data-copied"];
const META = new Set(["description", "og:title", "og:description", "og:image:alt", "twitter:title", "twitter:description", "twitter:image:alt"]);
const STRUCTURED = new Set(["name", "headline", "description"]);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DATE_DMY = new RegExp(`\\b(\\d{1,2}) (${MONTHS.join("|")}) (\\d{4})\\b`, "g");
const DATE_MDY = new RegExp(`\\b(${MONTHS.join("|")}) (\\d{1,2}), (\\d{4})\\b`, "g");
// Starlight's heading anchors and the icons page's copy buttons. The third says whether the part
// in the middle is translated too.
const AROUND = [
  [/^Section titled “(.*)”$/, "Section titled “{0}”", true],
  [/^Copy the call for (.*)$/, "Copy the call for {0}", false],
];
const VERSION = /\b\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?\b/g;

const attr = (node, name) => node.attrs?.find((a) => a.name === name);
const isText = (node) => node.nodeName === "#text";
const isElement = (node) => Boolean(node.tagName);
const skipped = (node) =>
  SKIP.has(node.tagName) || attr(node, "translate")?.value === "no" || /(^| )(notes-body|download-name|download-size)( |$)/.test(attr(node, "class")?.value ?? "");
const squash = (s) => s.replace(/[\t\n\f\r ]+/g, " ");
const hasText = (node) => (isText(node) ? /\S/.test(node.value) : isElement(node) && !OPAQUE.has(node.tagName) && !skipped(node) && node.childNodes.some(hasText));
const inlineOnly = (node) => !isElement(node) || (INLINE.has(node.tagName) && (node.tagName === "svg" || node.childNodes.every(inlineOnly)));

/** Turns the versions and dates in a string into {0}, {1}…, so a new release needs no new string. */
function template(text, names = []) {
  const values = [];
  let out = text.replace(DATE_DMY, (_, d, m, y) => `{${values.push({ date: Date.UTC(+y, MONTHS.indexOf(m), +d) }) - 1}}`);
  out = out.replace(DATE_MDY, (_, m, d, y) => `{${values.push({ date: Date.UTC(+y, MONTHS.indexOf(m), +d) }) - 1}}`);
  out = out.replace(VERSION, (v) => `{${values.push({ text: v }) - 1}}`);
  for (const name of names) {
    out = out.split(name).join("\u0000");
    while (out.includes("\u0000")) out = out.replace("\u0000", `{${values.push({ text: name }) - 1}}`);
  }
  return { key: out, values };
}

const fill = (text, values, code) =>
  text.replace(/\{(\d+)\}/g, (whole, i) => {
    const value = values[+i];
    if (!value) return whole;
    return value.date === undefined ? value.text : new Intl.DateTimeFormat(code, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(value.date);
  });

/** Whether a string has anything to translate: letters beyond product names and placeholders. */
function wordy(text, names) {
  let rest = text.replace(/<\/?\d+\/?>|\{\d+\}/g, " ");
  for (const name of names) rest = rest.split(name).join(" ");
  return /\p{L}{2,}/u.test(rest);
}

/** The string for a run of nodes, with its inline elements as <0>…</0> and <1/>. */
function encode(nodes) {
  const elements = [];
  const walk = (node) => {
    if (isText(node)) return squash(node.value);
    if (!isElement(node)) return "";
    const n = elements.push(node) - 1;
    return hasText(node) ? `<${n}>${node.childNodes.map(walk).join("")}</${n}>` : `<${n}/>`;
  };
  return { text: nodes.map(walk).join(""), elements };
}

function decode(text, elements) {
  const root = { childNodes: [] };
  const stack = [root];
  for (const part of text.split(/(<\/?\d+\/?>)/)) {
    const tag = part.match(/^<(\/?)(\d+)(\/?)>$/);
    const top = stack[stack.length - 1];
    if (!tag) {
      if (part) top.childNodes.push({ nodeName: "#text", value: part, parentNode: top });
    } else if (tag[1]) stack.pop();
    else {
      const node = elements[+tag[2]];
      node.parentNode = top;
      top.childNodes.push(node);
      if (!tag[3]) {
        node.childNodes = [];
        stack.push(node);
      }
    }
  }
  return root.childNodes;
}

/**
 * Walks a page and calls `say(english)` for every string. When it returns a string, that replaces
 * the English. `names` are product names, which are never translated on their own.
 */
function visit(document, say, names, code) {
  const translate = (raw) => {
    const lead = raw.match(/^\s*/)[0];
    const tail = raw.match(/\s*$/)[0];
    const core = raw.trim();
    if (!core) return undefined;
    // A fixed phrase around a heading or a name: one string, whatever it goes around.
    for (const [pattern, english, inner] of AROUND) {
      const [, value] = core.match(pattern) ?? [];
      if (value === undefined) continue;
      const found = say({ key: english }, { key: english });
      const filled = inner ? (translate(value) ?? value) : value;
      return found && lead + found.text.replace("{0}", () => filled) + tail;
    }
    const plain = template(core);
    if (!wordy(plain.key, names)) return plain.values.some((v) => v.date !== undefined) ? lead + fill(plain.key, plain.values, code) + tail : undefined;
    const found = say(plain, template(core, names));
    return found && lead + fill(found.text, found.values, code) + tail;
  };
  const attributes = (node) => {
    const meta = node.tagName === "meta" && META.has((attr(node, "name") ?? attr(node, "property"))?.value);
    for (const a of node.attrs ?? []) {
      if (!ATTRS.includes(a.name) && !a.name.startsWith("data-t-") && !(meta && a.name === "content")) continue;
      const out = translate(a.value);
      if (out !== undefined) a.value = out;
    }
  };
  const inside = (node) => {
    attributes(node);
    for (const child of node.childNodes ?? []) if (isElement(child)) inside(child);
  };
  // Structured data: its words and the language it says it is in.
  const structured = (node) => {
    const text = node.childNodes[0];
    if (!text?.value) return;
    const walk = (value, key) => {
      if (Array.isArray(value)) return value.map((item) => walk(item));
      if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, walk(v, k)]));
      if (key === "inLanguage") return code;
      if (typeof value === "string" && STRUCTURED.has(key)) return translate(value)?.trim() ?? value;
      return value;
    };
    text.value = JSON.stringify(walk(JSON.parse(text.value))).replace(/</g, "\\u003c");
  };
  const element = (node) => {
    if (attr(node, "translate")?.value === "no") return;
    if (node.tagName === "script" && attr(node, "type")?.value === "application/ld+json") return structured(node);
    attributes(node);
    if (skipped(node)) return;
    const children = node.childNodes;
    if (children.some((c) => isText(c) && /\S/.test(c.value)) && children.every(inlineOnly)) {
      for (const child of children) if (isElement(child)) inside(child);
      const edge = (c) => !hasText(c);
      let start = 0;
      let end = children.length;
      while (start < end && edge(children[start])) start++;
      while (end > start && edge(children[end - 1])) end--;
      const run = children.slice(start, end);
      // One element around all of it: the words are its own.
      if (run.length === 1 && isElement(run[0])) return element(run[0]);
      const { text, elements } = encode(run);
      const out = translate(text);
      if (out !== undefined) node.childNodes = [...children.slice(0, start), ...decode(out, elements), ...children.slice(end)];
      return;
    }
    for (const child of children) {
      if (isElement(child)) element(child);
      else if (isText(child)) {
        const out = translate(squash(child.value));
        if (out !== undefined) child.value = out;
      }
    }
  };
  for (const child of document.childNodes) if (isElement(child)) element(child);
}

function each(node, fn) {
  for (const child of [...(node.childNodes ?? [])]) {
    if (!isElement(child)) continue;
    fn(child);
    each(child, fn);
  }
}

// What isn't released. In the docs, a row, list item, paragraph or table column that is about one
// of these is left out of the translated page.
const HELD = "(?:Rivet )?(?:Mail|Contacts|Bookmarks|Recap|Calc|Riveting|Burrow Bubble)";
const STARTS_HELD = new RegExp(`^\\s*(?:In |With (?:a )?|Site icons in )?${HELD}(?![\\p{L}-])`, "u");
const HELD_COLUMN = new RegExp(`^\\s*${HELD}\\s*$`);
const HELD_CRATE = /^\s*(rivet-(mailbox|team|integrations|marks|computer|computer-session|engine)|burrow-bubble-client)\s*$/;
const HELD_LINK = /^\/docs\/(mail|contacts|bookmarks|recap|riveting|calc|burrow-bubble)\//;

const textOf = (node) => (isText(node) ? node.value : (node.childNodes ?? []).map(textOf).join(""));
const hasClass = (node, name) => (attr(node, "class")?.value ?? "").split(" ").includes(name);
const all = (node, test, out = []) => {
  for (const child of node.childNodes ?? []) {
    if (!isElement(child)) continue;
    if (test(child)) out.push(child);
    all(child, test, out);
  }
  return out;
};
const heldLink = (node) => node.tagName === "a" && HELD_LINK.test(attr(node, "href")?.value ?? "");
const cells = (row) => row.childNodes.filter((c) => c.tagName === "td" || c.tagName === "th");

function trimDocs(content) {
  for (const table of all(content, (n) => n.tagName === "table")) {
    const rows = all(table, (n) => n.tagName === "tr");
    const held = cells(rows[0] ?? { childNodes: [] }).map((c) => HELD_COLUMN.test(textOf(c)));
    for (const row of rows) cells(row).forEach((cell, i) => held[i] && tree.detachNode(cell));
  }
  const about = (node) => {
    if (node.tagName === "tr") return cells(node).some((c) => STARTS_HELD.test(textOf(c)) || HELD_CRATE.test(textOf(c))) && !cells(node).every((c) => c.tagName === "th");
    if (node.tagName === "li") return STARTS_HELD.test(textOf(node)) || all(node, heldLink).length > 0;
    if (node.tagName === "p") return STARTS_HELD.test(textOf(node)) || all(node, heldLink).length > 0;
    return false;
  };
  for (const node of all(content, about)) tree.detachNode(node);
  for (const list of all(content, (n) => (n.tagName === "ul" || n.tagName === "ol") && !n.childNodes.some(isElement))) tree.detachNode(list);
}

/** Takes out what only the English page shows: everything about apps that aren't released. */
function trim(document) {
  each(document, (node) => {
    if (attr(node, "data-en-only")) tree.detachNode(node);
    else if (hasClass(node, "sl-markdown-content")) trimDocs(node);
  });
}

/** Every string on an English page: { plain, named }, the second with product names as placeholders. */
export function collect(html, names) {
  const document = parse(html);
  trim(document);
  const found = [];
  visit(document, (plain, named) => void found.push({ plain: plain.key, named: named.key }), names, "en");
  return found;
}

/**
 * The page in another language. `messages` maps English to that language; a string it lacks stays
 * English. `link(href)` gives a link's address in the language.
 */
export function translatePage(html, { code, messages, names, link }) {
  const document = parse(html);
  trim(document);
  visit(
    document,
    (plain, named) => {
      const whole = messages.get(plain.key);
      if (whole) return { text: whole, values: plain.values };
      const pattern = messages.get(named.key);
      return pattern ? { text: pattern, values: named.values } : undefined;
    },
    names,
    code,
  );
  each(document, (node) => {
    if (node.tagName === "html") attr(node, "lang").value = code;
    if (node.tagName === "meta" && attr(node, "property")?.value === "og:locale") attr(node, "content").value = code.replace("-", "_");
    const href = node.tagName === "a" && !attr(node, "hreflang") ? attr(node, "href") : undefined;
    if (href) href.value = link(href.value);
  });
  return serialize(document);
}
