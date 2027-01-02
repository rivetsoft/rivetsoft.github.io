#!/usr/bin/env node
// Compares Catchcan's config and commands pages with its code: every key in config.rs and every
// option in the help text has a row on its page, and no row is left for one that's gone. A key's
// choices ("draft", "auto") have to be in its row too.
//
//   npm run catchcan:check                   GitHub, at main
//   RIVET_LABS=.. npm run catchcan:check     the folder with the libraries' checkouts
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pages = "src/content/docs/docs/labs/catchcan";

const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/_/g, "-").toLowerCase();

/** The config's keys as the page writes them (`linux.glibc`), each with the choices it takes. */
export function configKeys(rust) {
  const code = rust.split("#[cfg(test)]")[0].replace(/^\s*\/\/.*$/gm, "");
  const structs = new Map();
  const enums = new Map();
  for (const [, kind, name, body] of code.matchAll(/^pub (struct|enum) (\w+) \{\n([\s\S]*?)^\}/gm)) {
    if (kind === "enum") enums.set(name, [...body.matchAll(/^ {4}(\w+),/gm)].map((m) => kebab(m[1])));
    else structs.set(name, [...body.matchAll(/((?:^ {4}#\[.*\]\n)*)^ {4}pub (\w+): (.+),$/gm)].map(([, attributes, field, type]) => ({ key: attributes.match(/rename = "([^"]+)"/)?.[1] ?? kebab(field), type })));
  }
  const keys = new Map();
  const walk = (name, prefix) => {
    for (const { key, type } of structs.get(name) ?? []) {
      const inner = type.replace(/^(?:Option|Vec)</, "").replace(/>+$/, "");
      const isList = type.startsWith("Vec<");
      if (!structs.has(inner)) keys.set(prefix + key, enums.get(inner) ?? []);
      else {
        // A table of its own is known by its keys. A list inside a table is a key as well.
        if (prefix && isList) keys.set(prefix + key, []);
        walk(inner, `${prefix}${key}.`);
      }
    }
  };
  walk("Config", "");
  return keys;
}

/** The help text's commands, each with the options its lines name. */
export function helpOptions(rust) {
  const help = rust.match(/const HELP: &str = "([\s\S]*?)\n";/)?.[1] ?? "";
  const commands = new Map();
  let current;
  for (const line of help.split("\n")) {
    const start = line.match(/^ {2}cargo catchcan (\w+)/);
    if (start) commands.set(start[1], (current = new Set()));
    else if (!line.trim()) current = undefined;
    for (const [option] of line.matchAll(/(?<![\w-])--?[a-z][a-z-]*/g)) current?.add(option);
  }
  return commands;
}

/** Every option the code reads, in the help text or not. */
export const readOptions = (rust) => new Set([...rust.matchAll(/\.(?:flag|values?)\("(--?[a-z-]+)"\)/g)].map((m) => m[1]));

/** A page's table rows, each with the names in its first cell and the heading above it. */
export function rows(page) {
  const found = [];
  let heading = "";
  for (const line of page.split("\n")) {
    heading = line.match(/^#{2,3} (.*)$/)?.[1].replaceAll("`", "") ?? heading;
    if (!line.startsWith("| `")) continue;
    found.push({ heading, names: [...line.split(" | ")[0].matchAll(/`([^`]+)`/g)].map((m) => m[1].split(" ")[0]), line });
  }
  return found;
}

export function compareConfig(rust, page) {
  const keys = configKeys(rust);
  const wrong = [];
  const there = new Map(rows(page).map((row) => [row.names[0], row.line]));
  if (keys.size < 50) wrong.push(`only ${keys.size} keys found in config.rs: this check needs a look`);
  for (const [key, choices] of keys) {
    if (!there.has(key)) wrong.push(`config.mdx has no row for ${key}`);
    else for (const choice of choices) if (!there.get(key).includes(`"${choice}"`) && !/\.(?:only|except)$/.test(key)) wrong.push(`config.mdx: ${key} can be "${choice}"`);
  }
  for (const key of there.keys()) if (!keys.has(key)) wrong.push(`config.mdx has ${key}, which Catchcan doesn't`);
  return wrong;
}

export function compareCommands(rust, page) {
  const commands = helpOptions(rust);
  const known = readOptions(rust);
  const wrong = [];
  if (commands.size < 10) wrong.push(`only ${commands.size} commands found in the help text: this check needs a look`);
  const all = rows(page);
  const shared = new Set(all.filter((row) => row.heading === "Options for every command").flatMap((row) => row.names));
  const headings = new Set([...page.matchAll(/^### `(\w+)`$/gm)].map((m) => m[1]));
  for (const [command, options] of commands) {
    if (!headings.has(command)) wrong.push(`commands.mdx has no section for ${command}`);
    const listed = new Set(all.filter((row) => row.heading === command).flatMap((row) => row.names));
    for (const option of options) if (!listed.has(option) && !shared.has(option)) wrong.push(`commands.mdx: ${command} has no row for ${option}`);
  }
  for (const command of headings) if (!commands.has(command)) wrong.push(`commands.mdx has ${command}, which Catchcan doesn't`);
  for (const name of new Set(all.flatMap((row) => row.names))) if (!known.has(name)) wrong.push(`commands.mdx has ${name}, which Catchcan doesn't read`);
  return wrong;
}

async function source(path) {
  if (process.env.RIVET_LABS) return readFileSync(join(process.env.RIVET_LABS, "catchcan", path), "utf8");
  const response = await fetch(`https://raw.githubusercontent.com/rivetsoft/catchcan/main/${path}`, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`GitHub HTTP ${response.status} for ${path}`);
  return response.text();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const page = (name) => readFileSync(join(root, pages, `${name}.mdx`), "utf8");
  const config = await source("crates/catchcan/src/config.rs");
  const main = await source("crates/cargo-catchcan/src/main.rs");
  const wrong = [...compareConfig(config, page("config")), ...compareCommands(main, page("commands"))];
  for (const line of wrong) console.error(line);
  if (wrong.length) process.exit(1);
  console.log(`Catchcan's pages match its code: ${configKeys(config).size} keys, ${helpOptions(main).size} commands.`);
}
