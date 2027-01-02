#!/usr/bin/env node
// Writes the docs pages that come from our repositories, so they say what the repositories' own docs
// say: Build a Rivetsoft app and the library pages in the Labs docs, and a few of the user docs. A page
// starts as a template in scripts/synced/, at the same path it has in src/content/docs/docs/
// (scripts/synced/labs/build/icons.mdx writes docs/labs/build/icons.mdx): frontmatter and the
// site's own words, with lines that pull in a repository's docs:
//
//   @include docs/cli.md#outside-rivetsofts-repository   one section (or the whole file, with no #)
//   @include docs/cli.md without=how-its-built        the same, less some sections
//   @include docs/cli.md since=commands until=bundles    from one place to another: a heading's
//                                                    anchor, or the start of a line written like one
//   @include? docs/components.md                     optional: with no such file, the page is left as it is
//   @include? snapset:README.md                      another rivetsoft repository's file
//   @crates AGENTS.md without=driftpin               the crate table, shortened, less some crates
//
// Links to pages the site has become site links, the rest point at GitHub. Pictures are copied to
// src/assets/screenshots/developers/, so they go through the image pipeline, and a dark picture
// with a -light twin shows the one that matches the docs' theme.
//
//   npm run developers:sync                              GitHub, at main
//   RIVET_APPS_REF=capy/developer-docs npm run developers:sync
//   RIVET_APPS=../apps npm run developers:sync           a local checkout
//   RIVET_LABS=.. npm run developers:sync                the folder with the libraries' checkouts
//
// Commit what it writes. The build reads only the committed pages.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const templates = join(root, "scripts/synced");
const docsDir = join(root, "src/content/docs/docs");
const picturesDir = join(root, "src/assets/screenshots/developers");
const local = process.env.RIVET_APPS;
const labs = process.env.RIVET_LABS;
const ref = process.env.RIVET_APPS_REF || "main";
const repoUrl = "https://github.com/rivetsoft/apps";

// Repo docs that are pages here. The rest of the repository is linked on GitHub.
const sitePages = {
  "docs/cli.md": "/docs/labs/rivet-build/",
  "docs/cli.md#outside-rivetsofts-repository": "/docs/labs/build/releasing/",
  "docs/components.md": "/docs/labs/build/components/",
  "docs/icons.md": "/docs/labs/build/icons/",
  "docs/new-app.md": "/docs/labs/build/",
  "docs/ecosystem.md#anatomy-of-a-rivetsoft-app-window": "/docs/labs/build/anatomy/",
  "AGENTS.md": "/docs/labs/build/crates/",
  "apps/rivet-shell/PLUGINS.md": "/docs/labs/plugins/shell/",
  "apps/rivet-shell/PLUGINS.md#installing-one": "/docs/shell/plugins/#installing-one",
  "apps/rivet-shell/PLUGINS.md#hooks": "/docs/shell/plugins/#hooks",
  "docs/portal.md": "/docs/desktop/portals/",
};

// Repo docs a page shows only part of: their headings aren't on it, so a link to one goes to GitHub.
const partial = new Set(["AGENTS.md"]);

const cache = new Map();
/** "snapset:README.md" is README.md in rivetsoft/snapset; a path with no repository is in rivetsoft/apps. */
function inRepo(path) {
  const [, repo = "apps", file] = path.match(/^(?:([a-z-]+):)?(.*)$/);
  return { repo, file, url: `https://github.com/rivetsoft/${repo}` };
}

/** A file of one of our repositories as a Buffer, or null when it isn't there. */
async function source(path) {
  if (cache.has(path)) return cache.get(path);
  let bytes = null;
  const at = inRepo(path);
  const folder = at.repo === "apps" ? local : labs && join(labs, at.repo);
  if (folder) {
    const file = join(folder, at.file);
    bytes = existsSync(file) ? readFileSync(file) : null;
  } else {
    const response = await fetch(`https://raw.githubusercontent.com/rivetsoft/${at.repo}/${at.repo === "apps" ? ref : "main"}/${at.file}`, { signal: AbortSignal.timeout(30_000) });
    if (response.ok) bytes = Buffer.from(await response.arrayBuffer());
    else if (response.status !== 404) throw new Error(`GitHub HTTP ${response.status} for ${path}`);
  }
  cache.set(path, bytes);
  return bytes;
}

async function text(path) {
  const bytes = await source(path);
  return bytes && bytes.toString("utf8");
}

/** The templates under scripts/synced/, as paths inside it (shell/plugins.mdx). */
export function syncedPages(dir = templates, prefix = "") {
  if (!existsSync(dir)) return [];
  const found = [];
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.isDirectory()) found.push(...syncedPages(join(dir, entry.name), `${prefix}${entry.name}/`));
    else if (entry.name.endsWith(".mdx")) found.push(`${prefix}${entry.name}`);
  }
  return found;
}

/** GitHub's heading anchors, which Starlight's match. */
export function slug(heading) {
  return heading
    .trim()
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-");
}

/** Splits Markdown into code fences and the text between them. */
function blocks(md) {
  const out = [];
  let fence = null;
  let buf = [];
  for (const line of md.split("\n")) {
    const open = line.match(/^\s*(`{3,}|~{3,})(.*)$/);
    if (!fence && open) {
      if (buf.length) out.push({ code: false, text: buf.join("\n") });
      buf = [line];
      fence = { mark: open[1], lang: open[2].trim() };
    } else if (fence && line.trim().startsWith(fence.mark) && line.trim().replace(/[`~]/g, "") === "") {
      buf.push(line);
      out.push({ code: true, lang: fence.lang, text: buf.join("\n") });
      buf = [];
      fence = null;
    } else buf.push(line);
  }
  if (buf.length) out.push({ code: Boolean(fence), lang: fence?.lang, text: buf.join("\n") });
  return out;
}

/** The headings outside code, with their line numbers. */
function headings(md) {
  const found = [];
  let line = 0;
  for (const block of blocks(md)) {
    if (!block.code) {
      block.text.split("\n").forEach((l, i) => {
        const m = l.match(/^(#{1,6})\s+(.*)$/);
        if (m) found.push({ line: line + i, depth: m[1].length, text: m[2], slug: slug(m[2]) });
      });
    }
    line += block.text.split("\n").length;
  }
  return found;
}

/** One section of a file (its heading left out and the rest raised to fit under the page's title), less some sections. */
function section(md, from, without = []) {
  let lines = md.split("\n");
  let depth = 1;
  const all = headings(md);
  if (from) {
    const start = all.find((h) => h.slug === from);
    if (!start) throw new Error(`No section #${from}`);
    const end = all.find((h) => h.line > start.line && h.depth <= start.depth);
    lines = lines.slice(start.line + 1, end ? end.line : undefined);
    depth = start.depth;
  } else {
    const title = all.find((h) => h.depth === 1);
    if (title) lines.splice(title.line, 1);
  }
  let body = lines.join("\n");
  for (const skip of without) {
    const inner = headings(body);
    const start = inner.find((h) => h.slug === skip);
    if (!start) throw new Error(`No section #${skip} to leave out`);
    const end = inner.find((h) => h.line > start.line && h.depth <= start.depth);
    const rows = body.split("\n");
    rows.splice(start.line, (end ? end.line : rows.length) - start.line);
    body = rows.join("\n");
  }
  const shift = depth - 1;
  return blocks(body)
    .map((b) => (b.code ? b.text : b.text.replace(/^(#{2,6})(\s)/gm, (_, h, s) => "#".repeat(Math.max(2, h.length - shift)) + s)))
    .join("\n")
    .trim();
}

/** Where a link in a repo doc goes on the site: a site page, a heading on this page, or GitHub. */
function linkTarget(target, from, page) {
  if (/^[a-z]+:/i.test(target)) return target;
  const { repo, file: source, url } = inRepo(from);
  if (target.startsWith("/")) return `${url}/blob/main${target}`;
  if (repo !== "apps") {
    const [path, hash = ""] = target.split("#");
    if (!path && (page.anchors.has(hash) || page.headings.has(hash))) return target;
    return `${url}/blob/main/${path ? posix.join(posix.dirname(source), path) : source}${hash ? "#" + hash : ""}`;
  }
  const [path, hash = ""] = target.split("#");
  const file = path ? posix.normalize(posix.join(posix.dirname(from), path)) : from;
  if (file.startsWith("../")) return target;
  const withHash = hash ? `${file}#${hash}` : file;
  if (sitePages[withHash]) return sitePages[withHash];
  if (file === from && page.anchors.has(hash)) return `#${hash}`;
  if (sitePages[file] && !(hash && partial.has(file))) {
    const there = sitePages[file];
    if (there === page.url && !hash) return "#";
    return hash ? `${there}#${hash}` : there;
  }
  return `${repoUrl}/blob/main/${file}${hash ? "#" + hash : ""}`;
}

/** Text outside code, made safe for MDX: braces and stray angle brackets escaped, HTML closed. */
function mdxSafe(prose) {
  return prose
    .split(/(`+[^`]*`+)/)
    .map((part, i) => {
      if (i % 2) return part;
      return part
        .replace(/<(https?:[^>\s]+)>/g, "[$1]($1)")
        .replace(/<br\s*\/?>/gi, "<br />")
        .replace(/[{}]/g, (c) => `\\${c}`)
        .replace(/<(?![a-zA-Z/!])/g, "&lt;");
    })
    .join("");
}

/** Turns a repo doc's Markdown into this page's: links, pictures, MDX. */
async function adapt(md, from, page) {
  page.anchors = new Set(headings(md).map((h) => h.slug));
  const out = [];
  for (const block of blocks(md)) {
    if (block.code) {
      if (block.lang === "mermaid") continue;
      out.push(block.text);
      continue;
    }
    const paragraphs = [];
    for (const para of block.text.replace(/<!--[\s\S]*?-->/g, "").split(/\n{2,}/)) paragraphs.push(await adaptProse(para, from, page));
    out.push(paragraphs.join("\n\n"));
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

const imagePattern = /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;

async function adaptProse(para, from, page) {
  const picture = para.trim().match(/^<picture>([\s\S]*)<\/picture>$/);
  if (picture) {
    const light = picture[1].match(/<source[^>]*prefers-color-scheme:\s*light[^>]*srcset="([^"]+)"/);
    const img = picture[1].match(/<img[^>]*src="([^"]+)"[^>]*?(?:alt="([^"]*)")?[^>]*>/);
    const alt = picture[1].match(/alt="([^"]*)"/)?.[1] ?? "";
    if (!img) throw new Error(`${from}: a <picture> with no <img>`);
    const at = (p) => posix.normalize(posix.join(posix.dirname(from), p));
    if (!light) return plain({ alt, path: at(img[1]) }, page);
    return themed({ dark: at(img[1]), light: at(light[1]) }, alt, page);
  }
  const rows = para.trim().split("\n");
  if (rows.length >= 3 && rows.every((r) => r.startsWith("|")) && /^\|[\s:|-]+\|$/.test(rows[1])) {
    // A table of pictures (Light | Dark, and a label down the side): each row's pictures as one
    // that follows the theme, under the row's label.
    const body = rows.slice(2).map((r) => r.split("|").slice(1, -1).map((c) => c.trim()));
    const isPicture = (c) => /^!\[[^\]]*\]\([^)]+\)$/.test(c);
    if (body.every((cells) => cells.filter(Boolean).every((c, i, all) => isPicture(c) || (i === 0 && all.length > 1)))) {
      const out = [];
      for (const cells of body) {
        const label = cells[0] && !isPicture(cells[0]) ? cells[0] : "";
        const pics = cells.filter(isPicture).join("\n");
        if (label) out.push(`**${mdxSafe(label)}**`);
        out.push(await adaptProse(pics, from, page));
      }
      return out.join("\n\n");
    }
  }
  const pictures = [];
  for (const m of para.matchAll(imagePattern)) {
    if (/^[a-z]+:/i.test(m[2])) continue;
    pictures.push({ whole: m[0], alt: m[1], path: posix.normalize(posix.join(posix.dirname(from), m[2])) });
  }
  // A paragraph of only pictures: each dark one with a light twin shows as one picture that
  // follows the theme.
  const onlyPictures = pictures.length > 0 && para.replace(imagePattern, "").trim() === "";
  if (onlyPictures) {
    const shown = [];
    const used = new Set();
    for (const pic of pictures) {
      if (used.has(pic.path)) continue;
      const pair = await twinPaths(pic.path);
      if (pair) {
        used.add(pair.dark).add(pair.light);
        shown.push(await themed(pair, pic.alt.replace(/,? (in the )?(light|dark)( theme)?$/i, ""), page));
      } else {
        used.add(pic.path);
        shown.push(await plain(pic, page));
      }
    }
    return shown.join("\n\n");
  }
  let result = para;
  for (const pic of pictures) result = result.replace(pic.whole, await plain(pic, page));
  result = mdxSafe(result);
  return result.replace(/(?<!!)\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, target) => `[${label}](${linkTarget(target, from, page)})`);
}

/** The dark and light files of a picture that has both, or null. */
async function twinPaths(path) {
  const candidates = [];
  if (/-light\.png$/.test(path)) candidates.push({ dark: path.replace(/-light\.png$/, "-dark.png"), light: path }, { dark: path.replace(/-light\.png$/, ".png"), light: path });
  else if (/-dark\.png$/.test(path)) candidates.push({ dark: path, light: path.replace(/-dark\.png$/, "-light.png") });
  else if (/\.png$/.test(path)) candidates.push({ dark: path, light: path.replace(/\.png$/, "-light.png") });
  for (const pair of candidates) if ((await source(pair.dark)) && (await source(pair.light))) return pair;
  return null;
}

async function copyPicture(path, page) {
  const bytes = await source(path);
  if (!bytes) throw new Error(`${path} is linked but not in rivetsoft/apps at ${ref}`);
  const name = path.replace(/^docs\/screenshots\//, "").replace(/^docs\//, "");
  const file = join(picturesDir, name);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, bytes);
  written.add(file);
  return posix.relative(page.dir, posix.join("src/assets/screenshots/developers", name));
}

function importName(page, rel) {
  const id = "shot" + page.imports.size;
  if (![...page.imports.values()].includes(rel)) page.imports.set(id, rel);
  return [...page.imports.entries()].find(([, r]) => r === rel)[0];
}

async function plain(pic, page) {
  const rel = await copyPicture(pic.path, page);
  return `![${pic.alt}](${rel})`;
}

async function themed(pair, alt, page) {
  const dark = importName(page, await copyPicture(pair.dark, page));
  const light = importName(page, await copyPicture(pair.light, page));
  page.usesThemeShot = true;
  return `<ThemeShot dark={${dark}} light={${light}} alt="${alt.replace(/"/g, "&quot;")}" />`;
}

/** First sentence, without the parts in brackets, cut at a list item if it runs long. */
export function shorten(description, limit = 170) {
  let s = description.replace(/\s*\([^()]*\)/g, "").replace(/\s*\([^()]*\)/g, "");
  s = s.split(/(?<=\.)\s+(?=[A-Z])/)[0].replace(/\.$/, "");
  s = s.replace(/,? with no interface( and no dependencies)?/i, "").replace(/\s+,/g, ",").replace(/\s{2,}/g, " ");
  if (s.length > limit) {
    const parts = s.split(/(?<=[,;])\s/);
    let kept = "";
    for (const part of parts) {
      if ((kept + " " + part).trim().length > limit) break;
      kept = (kept + " " + part).trim();
    }
    s = kept.replace(/[,;]$/, "");
  }
  s = s.replace(/;\s*$/, "").trim();
  return s.charAt(0).toUpperCase() + s.slice(1) + ".";
}

/** AGENTS.md's crate table as two shorter tables: crates that draw, and crates with no interface. */
async function crates(path, without = []) {
  const md = await text(path);
  if (!md) throw new Error(`No ${path}`);
  const start = md.indexOf("| Crate | What it holds |");
  if (start < 0) throw new Error(`No crate table in ${path}`);
  const rows = md
    .slice(start)
    .split("\n")
    .slice(2)
    .filter((_, i, all) => all.slice(0, i + 1).every((l) => l.startsWith("|")))
    .map((l) => l.split(/(?<!\\)\|/).map((c) => c.trim()))
    .map((cells) => ({ name: cells[1].replace(/`/g, ""), holds: cells[2] }))
    .filter((c) => !without.includes(c.name));
  const table = (list) =>
    ["| Crate | What it's for |", "| --- | --- |", ...list.map((c) => `| [\`${c.name}\`](${repoUrl}/tree/main/crates/${c.name}) | ${mdxSafe(shorten(c.holds))} |`)].join("\n");
  const headless = (c) => /with no (interface|window)|not a library/i.test(c.holds);
  return [
    "## Crates that draw",
    "",
    table(rows.filter((c) => !headless(c))),
    "",
    "## Crates with no interface",
    "",
    "These hold the work behind a window: files, accounts, sync and the rest. An app draws them with the crates above.",
    "",
    table(rows.filter(headless)),
  ].join("\n");
}

/** docs/icons.json's icons, their pictures copied, as src/data/developer-icons.json for IconGrid. */
async function iconGrid(icons, page) {
  if (!Array.isArray(icons) || icons.length === 0) throw new Error("docs/icons.json has no icons");
  const list = [];
  for (const icon of icons) {
    const files = {};
    for (const [style, path] of Object.entries(icon.files ?? {})) {
      const rel = await copyPicture(path, page);
      files[style] = rel.replace(/^.*assets\/screenshots\/developers\//, "");
    }
    for (const key of ["set", "name", "call"]) if (typeof icon[key] !== "string") throw new Error(`An icon in docs/icons.json has no ${key}: ${JSON.stringify(icon)}`);
    list.push({ set: icon.set, name: icon.name, call: icon.call, label: icon.label ?? "", names: icon.names ?? [], files });
  }
  // The Rivet icons' groups and what each stands in for come from their index, the symbolic
  // icons' freedesktop names from the list itself.
  const index = (await text("crates/rivet-look/icons/index.tsv")) ?? "";
  const rows = new Map();
  for (const line of index.split("\n")) {
    if (!line.trim() || line.startsWith("#")) continue;
    const [name, group = "", , aliases = ""] = line.split("\t");
    rows.set(name, { group, aliases: aliases.split(",").map((a) => a.trim()).filter(Boolean) });
  }
  const symbolic = new Map(list.filter((i) => i.set === "symbolic").map((i) => [i.name, i]));
  for (const icon of list.filter((i) => i.set === "family")) {
    const row = rows.get(icon.name);
    if (!row) continue;
    icon.group = row.group;
    const names = [];
    for (const alias of row.aliases) {
      const stood = alias.startsWith("s:") ? symbolic.get(alias.slice(2)) : undefined;
      if (stood) stood.drawnBy = icon.name;
      names.push(...(stood ? stood.names : [alias.replace(/^s:/, "")]));
    }
    icon.names = [...new Set([...icon.names, ...names])];
  }
  // Each set's heading and lead from docs/icons.md, less the sentence naming the gallery's pictures.
  const md = (await text("docs/icons.md")) ?? "";
  const sets = [];
  for (const h of headings(md).filter((h) => h.depth === 2)) {
    const lead = section(md, h.slug).split(/\n\s*\n/).map((p) => p.trim()).find((p) => p && !p.startsWith("|") && !p.startsWith("<")) ?? "";
    sets.push({ anchor: h.slug, label: h.text, note: lead.replace(/\s*\n\s*/g, " ").replace(/^Light[^.]*\.\s*/, "") });
  }
  iconData = { sets, icons: list };
  page.extraImports.push(`import IconGrid from '${page.up}components/IconGrid.astro';`);
  return "<IconGrid />";
}

let iconData = { sets: [], icons: [] };
const written = new Set();

/** The line of `md` that `mark` names: a heading's anchor, or else the start of a line written like one. */
function lineOf(md, mark) {
  const heading = headings(md).find((h) => h.slug === mark);
  return heading ? heading.line : md.split("\n").findIndex((line) => slug(line).startsWith(mark));
}

/** Leaves a page as it was last written, when what it's made from can't be read. */
function keep(name, why) {
  written.add(join(docsDir, `${name}.mdx`));
  return { name, skipped: why };
}

async function build(templateName) {
  const template = readFileSync(join(templates, templateName), "utf8");
  const name = templateName.replace(/\.mdx$/, "");
  const dir = posix.join("src/content/docs/docs", posix.dirname(templateName));
  const page = { url: `/docs/${name.replace(/(^|\/)index$/, "$1").replace(/([^/])$/, "$1/")}`, dir, up: `${posix.relative(dir, "src")}/`, imports: new Map(), usesThemeShot: false, anchors: new Set(), headings: new Set(headings(template).map((h) => h.slug)), extraImports: [] };
  const sources = [];
  const lines = [];
  for (const line of template.split("\n")) {
    const include = line.match(/^@include(\?)?\s+(\S+?)(?:#(\S+))?(?:\s+without=(\S+))?(?:\s+since=(\S+))?(?:\s+until=(\S+))?\s*$/);
    const crateTable = line.match(/^@crates\s+(\S+)(?:\s+without=(\S+))?\s*$/);
    const iconList = line.match(/^@icons(\?)?\s+(\S+)\s*$/);
    if (include) {
      const [, optional, path, from, without, since, until] = include;
      const md = await text(path);
      if (!md) {
        if (optional) return keep(name, `can't read ${path}`);
        throw new Error(`${templateName}: can't read ${path}`);
      }
      sources.push(from ? `${path}#${from}` : path);
      let part = section(md, from, without ? without.split(",") : []);
      if (since) {
        const start = lineOf(part, since);
        if (start < 0) throw new Error(`${templateName}: no ${since} in ${path}`);
        part = part.split("\n").slice(start).join("\n");
      }
      if (until) {
        const stop = lineOf(part, until);
        if (stop < 0) throw new Error(`${templateName}: no ${until} in ${path}`);
        part = part.split("\n").slice(0, stop).join("\n");
      }
      lines.push(await adapt(part, path, page));
    } else if (iconList) {
      const [, optional, path] = iconList;
      const json = await text(path);
      if (!json) {
        if (optional) return keep(name, `can't read ${path}`);
        throw new Error(`${templateName}: ${path} is not in rivetsoft/apps at ${ref}`);
      }
      sources.push(path);
      lines.push(await iconGrid(JSON.parse(json), page));
    } else if (crateTable) {
      sources.push(`${crateTable[1]} (the crate table)`);
      lines.push(await crates(crateTable[1], crateTable[2]?.split(",")));
    } else lines.push(line);
  }
  const body = lines.join("\n");
  const end = body.indexOf("\n---", 4) + 4;
  const front = body.slice(0, end);
  const rest = body.slice(end).replace(/^\n+/, "");
  const head = [];
  const templateImports = rest.match(/^import .*$/gm) ?? [];
  const content = rest.replace(/^import .*\n/gm, "").replace(/^\n+/, "");
  if (page.usesThemeShot) head.push(`import ThemeShot from '${page.up}components/ThemeShot.astro';`);
  head.push(...page.extraImports, ...templateImports);
  for (const [id, rel] of page.imports) head.push(`import ${id} from '${rel}';`);
  const from = [...new Set(sources.map((source) => inRepo(source).repo))];
  const files = [...new Set(sources.map((source) => inRepo(source).file))];
  const note = sources.length ? `{/* Made by npm run developers:sync from rivetsoft/${from.join(" and ")} ${files.join(", ")}. Change it there, or in scripts/synced/${templateName}. */}` : "";
  const out = [front, "", ...head, ...(head.length ? [""] : []), ...(note ? [note, ""] : []), content.trim(), ""].join("\n");
  const file = join(docsDir, templateName);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, out);
  written.add(file);
  return { name, sources };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const results = [];
  for (const name of syncedPages()) results.push(await build(name));
  writeFileSync(join(root, "src/data/developer-icons.json"), JSON.stringify(iconData, null, 1) + "\n");
  // Pictures this run didn't write are left over from an earlier one.
  const sweep = (dir) => {
    if (!existsSync(dir)) return;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        sweep(path);
        if (readdirSync(path).length === 0) rmSync(path, { recursive: true });
      } else if (!written.has(path)) rmSync(path);
    }
  };
  sweep(picturesDir);
  for (const r of results) console.log(r.skipped ? `skipped ${r.name}: ${r.skipped}` : `wrote ${r.name}.mdx from ${r.sources.join(", ") || "the template"}`);
  console.log(`from ${local ? local : `rivetsoft/apps at ${ref}`}`);
}
