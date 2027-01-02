// A plain-text way into the docs, for AI assistants and scripts: a Markdown copy of each English docs
// page beside it (/docs/labs/build/ is also /docs/labs/build.md), and /llms.txt, which lists them.
// The copies are made from the built pages, so what a component draws (notes, steps, tabs, the icon
// list) is in them as text.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "parse5";
import { docsSets } from "./docs-sets.ts";

/** A docs page's address (docs/labs/build/) as its Markdown copy's (docs/labs/build.md). */
export const markdownPath = (path) => path.replace(/\/$/, ".md");

const attr = (node, name) => node.attrs?.find((a) => a.name === name)?.value;
const has = (node, name) => (attr(node, "class") ?? "").split(/\s+/).includes(name);
const text = (node) => node.value ?? (node.childNodes ?? []).map(text).join("");
function find(node, test) {
  if (test(node)) return node;
  for (const child of node.childNodes ?? []) {
    const found = find(child, test);
    if (found) return found;
  }
}
function findAll(node, test, found = []) {
  if (test(node)) found.push(node);
  for (const child of node.childNodes ?? []) findAll(child, test, found);
  return found;
}

const skippedTags = new Set(["script", "style", "svg", "button", "input", "label", "fieldset", "template", "link"]);
const skippedClasses = ["sl-anchor-link", "starlight-aside__title", "tablist-wrapper", "icon-tools", "icon-groups", "icon-count", "theme-shot-light", "light:sl-hidden"];
const skipped = (node) =>
  node.nodeName === "#comment" || skippedTags.has(node.tagName) || (attr(node, "hidden") !== undefined && attr(node, "role") !== "tabpanel") || skippedClasses.some((name) => has(node, name));
const blockTags = new Set(["p", "div", "section", "article", "ul", "ol", "li", "table", "pre", "figure", "blockquote", "aside", "details", "summary", "hr", "h1", "h2", "h3", "h4", "h5", "h6", "starlight-tabs"]);
const isBlock = (node) => blockTags.has(node.tagName);

/** Backticks around code, more of them than the code has in a row. */
function fence(code, least) {
  const longest = Math.max(0, ...[...code.matchAll(/`+/g)].map(([run]) => run.length));
  return "`".repeat(Math.max(least, longest + 1));
}
const indent = (block, by) => block.replace(/\n(?=[^\n])/g, `\n${by}`);

/** A built docs page as Markdown, or undefined when it has no docs content (a redirect). `address` makes a link's target absolute. */
export function pageMarkdown(html, url, address = (href) => new URL(href, url).href) {
  const page = parse(html);
  const content = find(page, (node) => has(node, "sl-markdown-content"));
  if (!content) return undefined;

  function inline(node) {
    if (node.nodeName === "#text") return node.value.replace(/\s+/g, " ").replace(/[\\*`]|<(?=[a-z/!])|(?<!\w)_|_(?!\w)/gi, "\\$&");
    if (skipped(node)) return "";
    const inner = () => (node.childNodes ?? []).map(inline).join("");
    const around = (mark) => {
      const [, before, words, after] = inner().match(/^(\s*)([\s\S]*?)(\s*)$/);
      return words ? before + mark + words + mark + after : before;
    };
    switch (node.tagName) {
      case "br": return "\n";
      case "strong": case "b": return around("**");
      case "em": case "i": return around("*");
      case "code": case "kbd": {
        const code = text(node).replace(/\s+/g, " ");
        const ticks = fence(code, 1);
        return /^`|`$/.test(code) ? `${ticks} ${code} ${ticks}` : ticks + code + ticks;
      }
      case "img": {
        const alt = (attr(node, "alt") ?? "").trim();
        return alt ? `![${alt.replace(/[[\]]/g, "\\$&")}](${new URL(attr(node, "src"), url).href})` : "";
      }
      case "a": {
        const href = attr(node, "href");
        const words = inner().trim();
        if (!words || !href) return words;
        if (has(node, "theme-shot-dark")) return words.replace(/\]\([^)]*\)$/, `](${new URL(href, url).href})`);
        return `[${words}](${address(href)})`;
      }
      default: return inner();
    }
  }

  function table(node) {
    const rows = findAll(node, (n) => n.tagName === "tr").map((row) =>
      row.childNodes.filter((cell) => cell.tagName === "th" || cell.tagName === "td").map((cell) => inline(cell).trim().replace(/\n/g, " ").replace(/\|/g, "\\|")),
    );
    const line = (cells) => `| ${cells.join(" | ")} |`;
    return [line(rows[0]), line(rows[0].map(() => "---")), ...rows.slice(1).map(line)].join("\n");
  }

  function block(node) {
    const tag = node.tagName;
    const heading = tag?.match(/^h([1-6])$/);
    if (heading) return [`${"#".repeat(Number(heading[1]))} ${inline(node).trim()}`];
    if (tag === "pre") {
      const lines = findAll(node, (n) => has(n, "ec-line"));
      const code = (lines.length ? lines.map((line) => text(line).replace(/\n$/, "")).join("\n") : text(node)).trimEnd();
      const ticks = fence(code, 3);
      const language = attr(node, "data-language") ?? "";
      return [`${ticks}${language === "plaintext" ? "" : language}\n${code}\n${ticks}`];
    }
    if (tag === "figure" && has(node, "frame")) {
      const title = find(node, (n) => has(n, "title"));
      const name = title ? text(title).trim() : "";
      return [...(name ? [`\`${name}\`:`] : []), ...block(find(node, (n) => n.tagName === "pre"))];
    }
    if (tag === "table") return [table(node)];
    if (tag === "hr") return ["---"];
    if (tag === "ul" || tag === "ol") {
      let number = Number(attr(node, "start") ?? 1);
      const items = node.childNodes.filter((item) => item.tagName === "li").map((item) => {
        const mark = tag === "ol" ? `${number++}. ` : "- ";
        const inside = blocks(item);
        return { loose: inside.some((part, i) => i > 0 && !/^(- |\d+\. )/.test(part)), body: mark + indent(inside.join(inside.length === 2 && /^(- |\d+\. )/.test(inside[1]) ? "\n" : "\n\n"), " ".repeat(mark.length)) };
      });
      return items.length ? [items.map((item) => item.body).join(items.some((item) => item.loose) ? "\n\n" : "\n")] : [];
    }
    const inside = blocks(node);
    if (tag === "blockquote" || tag === "aside") {
      const label = tag === "aside" && attr(node, "aria-label");
      return [[...(label ? [`**${label}**`] : []), ...inside].join("\n\n").replace(/^/gm, "> ").replace(/^> $/gm, ">")];
    }
    if (tag === "summary") return [`**${inside.join(" ")}**`];
    if (attr(node, "role") === "tabpanel") {
      const tab = find(content, (n) => attr(n, "id") === attr(node, "aria-labelledby"));
      return [`**${text(tab).trim()}**`, ...inside];
    }
    return inside;
  }

  /** What's in a node as blocks, with the words between block elements as paragraphs. */
  function blocks(node) {
    const out = [];
    let run = "";
    let last;
    const end = () => {
      const words = run.replace(/ *\n */g, "\n").replace(/ {2,}/g, " ").trim();
      if (words) out.push(words);
      run = "";
    };
    for (const child of node.childNodes ?? []) {
      if (skipped(child)) continue;
      if (isBlock(child) || (child.tagName && find(child, isBlock))) {
        end();
        out.push(...block(child));
      } else run += (child.tagName === "a" && last?.tagName === "a" ? ", " : "") + inline(child);
      last = child;
    }
    end();
    return out;
  }

  const title = text(find(page, (node) => node.tagName === "h1")).trim();
  const description = attr(find(page, (node) => node.tagName === "meta" && attr(node, "name") === "description") ?? {}, "content") ?? "";
  const body = [`# ${title}`, ...(description ? [`> ${description}`] : []), `Web page: ${url}`, ...blocks(content)].join("\n\n");
  return { title, description, markdown: `${body}\n` };
}

/** The list of the docs' Markdown copies, in the order of each set's sidebar (https://llmstxt.org). */
export function llmsText(pages, site, summary) {
  const sections = [...docsSets].reverse().map((set) => {
    const list = pages.filter((page) => page.set === set.id).map((page) => `- [${page.title}](${site}${markdownPath(page.path)})${page.description ? `: ${page.description}` : ""}`);
    return `## ${set.label}\n\n${set.line}.\n\n${list.join("\n")}`;
  });
  return `# Rivetsoft\n\n> ${summary}\n\n${sections.join("\n\n")}\n`;
}

export default function docsMarkdown({ summary }) {
  let site;
  return {
    name: "docs-markdown",
    hooks: {
      "astro:config:done": ({ config }) => {
        site = new URL(config.base, config.site).href;
      },
      "astro:build:done": ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        const found = new Map();
        for (const file of readdirSync(join(dist, "docs"), { recursive: true, encoding: "utf8" })) {
          const path = `docs/${file.replaceAll("\\", "/")}`;
          if (!path.endsWith("/index.html")) continue;
          const html = readFileSync(join(dist, path), "utf8");
          if (html.includes("sl-markdown-content")) found.set(path.slice(0, -"index.html".length), html);
        }
        // A link to another docs page leads to its copy, so a reader can go on in Markdown.
        const pages = [...found].map(([path, html]) => {
          const url = site + path;
          const address = (href) => {
            const to = new URL(href, url);
            const other = to.href.startsWith(site) ? to.pathname.slice(new URL(site).pathname.length) : "";
            return found.has(other) && other !== path ? site + markdownPath(other) + to.hash : to.href;
          };
          const page = pageMarkdown(html, url, address);
          writeFileSync(join(dist, markdownPath(path)), page.markdown);
          return { ...page, path, set: path.startsWith("docs/labs/") ? "labs" : "docs" };
        });
        const order = docsSets.flatMap((set) => {
          const sidebar = find(parse(found.get(set.path)), (node) => node.tagName === "nav" && has(node, "sidebar"));
          return findAll(sidebar, (node) => node.tagName === "a").map((link) => attr(link, "href").slice(1));
        });
        const place = (page) => (order.includes(page.path) ? order.indexOf(page.path) : order.length);
        pages.sort((a, b) => place(a) - place(b) || a.path.localeCompare(b.path));
        writeFileSync(join(dist, "llms.txt"), llmsText(pages, site, summary));
        logger.info(`${pages.length} docs pages as Markdown, listed in llms.txt`);
      },
    },
  };
}
