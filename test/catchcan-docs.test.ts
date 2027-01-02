import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { compareCommands, compareConfig, configKeys, helpOptions } from "../scripts/catchcan-docs-check.mjs";

const config = `
pub enum Publish {
    /// A draft.
    #[default]
    Draft,
    Auto,
}

pub struct Extra {
    pub src: PathBuf,
    #[serde(default, rename = "home-dest")]
    pub home_dest: Option<String>,
}

pub struct ArchiveCfg {
    pub files: Vec<Extra>,
}

pub struct Config {
    pub publish: Publish,
    pub build_deps: BTreeMap<Family, Vec<String>>,
    pub archive: ArchiveCfg,
}
`;

const main = `
const HELP: &str = "cargo catchcan: one config

  cargo catchcan build [-p PKG]...   make every download
        [--out DIR]                  into a folder
  cargo catchcan deps                the words

In a job, more.
";
fn run() { a.value("-p"); a.value("--out"); a.flag("--quiet"); }
`;

describe("the check of Catchcan's pages against its code", () => {
  it("names each key as the page does, with its choices", () => {
    assert.deepEqual([...configKeys(config)], [["publish", ["draft", "auto"]], ["build-deps", []], ["archive.files", []], ["archive.files.src", []], ["archive.files.home-dest", []]]);
  });

  it("says what a page lacks and what it has too much of", () => {
    const page = '| `publish` | `"draft"` |\n| `build-deps` | x |\n| `archive.files` | x |\n| `archive.files.src` | x |\n| `gone` | x |\n';
    const wrong = compareConfig(config, page).slice(1);
    assert.deepEqual(wrong, ['config.mdx: publish can be "auto"', "config.mdx has no row for archive.files.home-dest", "config.mdx has gone, which Catchcan doesn't"]);
  });

  it("reads each command's options, and finds the ones a page misses", () => {
    assert.deepEqual([...helpOptions(main)].map(([name, options]) => [name, [...options]]), [["build", ["-p", "--out"]], ["deps", []]]);
    const page = "## Options for every command\n| `-p PKG` | x |\n### `build`\n| `--quiet` | x |\n| `--old` | x |\n";
    assert.deepEqual(compareCommands(main, page).slice(1), ["commands.mdx: build has no row for --out", "commands.mdx has no section for deps", "commands.mdx has --old, which Catchcan doesn't read"]);
  });
});
