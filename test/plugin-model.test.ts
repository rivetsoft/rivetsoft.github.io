import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { pageApps, programFor } from "../src/data/apps.ts";
import { isRevoked, OFFICIAL_HOME, readPluginConf, readRevoked, selectPlugins, withAppPages } from "../src/data/plugin-model.ts";

const sum = "a".repeat(64);
const release = (version: string, over: Record<string, unknown> = {}) => ({
  version,
  download: `https://example.org/weather/weather-${version}.tar.gz`,
  sha256: sum,
  ...over,
});
const listing = (over: Record<string, unknown>) => ({
  id: "weather",
  name: "Weather",
  description: "Today's forecast on the panel.",
  author: "Sam Rivera",
  homepage: "https://example.org/weather",
  license: "MIT",
  releases: [release("1.1"), release("1.0")],
  ...over,
});

describe("selectPlugins", () => {
  it("keeps a complete listing, with its newest release's version", () => {
    const [plugin] = selectPlugins({ plugins: [listing({})] });
    assert.equal(plugin.id, "weather");
    assert.equal(plugin.official, false);
    assert.equal(plugin.homepage, "https://example.org/weather");
    assert.equal(plugin.version, "1.1");
    assert.equal(plugin.minVersion, undefined);
  });

  it("names the Rivet Shell the newest release needs", () => {
    const [plugin] = selectPlugins({ plugins: [listing({ releases: [release("2.0", { min_version: "0.7.0" }), release("1.0")] })] });
    assert.equal(plugin.version, "2.0");
    assert.equal(plugin.minVersion, "0.7.0");
  });

  it("leaves out listings Rivet Shell would refuse", () => {
    const plugins = selectPlugins({
      plugins: [
        listing({ id: "v1", releases: undefined, release: "https://example.org/weather/release.json" }),
        listing({ id: "none", releases: [] }),
        listing({ id: "unlicensed", license: undefined }),
        listing({ id: "plain", homepage: "http://example.org/weather" }),
        listing({ id: "script", homepage: "javascript:alert(1)" }),
        listing({ id: "bad-release", releases: [release("1.0", { sha256: "" }), release("0.9", { download: "http://example.org/x.tar.gz" })] }),
        listing({ id: "bad-min", releases: [release("1.0", { min_version: "0.7-beta" })] }),
        listing({ id: "../up" }),
        listing({ id: "Caps" }),
        listing({ id: "nameless", name: "" }),
        listing({}),
        listing({ name: "Twice" }),
        "not a listing",
      ],
    });
    assert.deepEqual(
      plugins.map((plugin) => plugin.name),
      ["Weather"],
    );
  });

  it("skips a release it can't install and shows the next one", () => {
    const [plugin] = selectPlugins({ plugins: [listing({ releases: [release("1.2", { sha256: "short" }), release("1.1"), release("1.1")] })] });
    assert.equal(plugin.version, "1.1");
  });

  it("leaves out revoked releases, and a listing whose every release is revoked", () => {
    const revoked = readRevoked({
      revoked: [
        { id: "weather", versions: ["1.1"], reason: "It sent your location to an address it didn't name." },
        { id: "clock", reason: "It deleted files outside its folder." },
      ],
    });
    const plugins = selectPlugins({ plugins: [listing({}), listing({ id: "clock", name: "Clock" })] }, revoked);
    assert.deepEqual(
      plugins.map((plugin) => [plugin.id, plugin.version]),
      [["weather", "1.0"]],
    );
  });

  it("marks a listing official exactly when its homepage is its own folder in rivetsoft/plugins", () => {
    const plugins = selectPlugins({
      plugins: [
        listing({ id: "weather", homepage: `${OFFICIAL_HOME}weather` }),
        listing({ id: "clock", name: "Clock", homepage: `${OFFICIAL_HOME}weather` }),
        listing({ id: "pager", name: "Pager", homepage: `${OFFICIAL_HOME}pager/` }),
        listing({ id: "dice", name: "Dice", homepage: "https://github.com/rivetsoft/plugins" }),
      ],
    });
    assert.deepEqual(
      plugins.map((plugin) => [plugin.id, plugin.official]),
      [
        ["clock", false],
        ["dice", false],
        ["pager", false],
        ["weather", true],
      ],
    );
  });

  it("reads requires when it names a program and an app, and ignores it otherwise", () => {
    const plugins = selectPlugins({
      plugins: [
        listing({ id: "notes", name: "Notes", requires: { program: "rivet-notes", name: "Rivet Notes", extra: 1 } }),
        listing({ id: "nameless", name: "A", requires: { program: "rivet-notes", name: "" } }),
        listing({ id: "programless", name: "B", requires: { name: "Rivet Notes" } }),
        listing({ id: "text", name: "C", requires: "rivet-notes" }),
        listing({ id: "number", name: "D", requires: { program: 1, name: "Rivet Notes" } }),
        listing({ id: "plain", name: "E", colour: "pink" }),
      ],
    });
    assert.deepEqual(plugins.find((plugin) => plugin.id === "notes")?.requires, { program: "rivet-notes", name: "Rivet Notes" });
    for (const plugin of plugins.filter((plugin) => plugin.id !== "notes")) assert.equal(plugin.requires, undefined, plugin.id);
  });

  it("sorts by name and refuses a list with no plugins array", () => {
    const plugins = selectPlugins({ plugins: [listing({}), listing({ id: "clock", name: "Clock" })] });
    assert.deepEqual(
      plugins.map((plugin) => plugin.id),
      ["clock", "weather"],
    );
    assert.throws(() => selectPlugins({}));
  });
});

describe("readRevoked", () => {
  it("reads ids and versions; missing or empty versions revoke every version", () => {
    const revoked = readRevoked({
      revoked: [{ id: "weather", versions: ["1.0", ""] }, { id: "clock", versions: [] }, { id: "pager" }, { versions: ["1.0"] }, null],
    });
    assert.deepEqual(revoked, [
      { id: "weather", versions: ["1.0"] },
      { id: "clock", versions: [] },
      { id: "pager", versions: [] },
    ]);
    assert.equal(isRevoked(revoked, "weather", "1.0"), true);
    assert.equal(isRevoked(revoked, "weather", "1.1"), false);
    assert.equal(isRevoked(revoked, "clock", "3"), true);
    assert.throws(() => readRevoked({}));
  });
});

describe("readPluginConf", () => {
  it("reads the name and description, skipping comments", () => {
    const conf = "# a plugin\nname=Disk Space\ndescription = Free space on your disk\nexec=./disk.sh /   # with a comment\n";
    assert.deepEqual(readPluginConf(conf), { name: "Disk Space", description: "Free space on your disk" });
    assert.deepEqual(readPluginConf("exec=./x.sh"), { name: "", description: "" });
  });
});

describe("withAppPages", () => {
  it("leaves out an app's plugin whose app has no page, and keeps the rest", () => {
    const plugins = selectPlugins({
      plugins: [
        listing({ id: "notes", name: "Notes", requires: { program: "rivet-notes", name: "Rivet Notes" } }),
        listing({ id: "mail", name: "Mail", requires: { program: "rivet-mail", name: "Rivet Mail" } }),
        listing({}),
      ],
    });
    assert.deepEqual(
      withAppPages(plugins, ["rivet-notes"]).map((plugin) => plugin.id),
      ["notes", "weather"],
    );
  });

  it("hides the saved official listings for apps without a page on the site", () => {
    const registry = JSON.parse(readFileSync(new URL("../src/data/plugins.fallback.json", import.meta.url), "utf8"));
    const shown = withAppPages(selectPlugins(registry), pageApps.map((app) => programFor(app)));
    const official = shown.filter((plugin) => plugin.official).map((plugin) => plugin.id);
    for (const id of ["1password", "calendar", "color", "edit", "ftp", "notes"]) assert.ok(official.includes(id), `${id} shows`);
    for (const id of ["bookmarks", "contacts", "mail", "recap"]) assert.ok(!official.includes(id), `${id} needs an app with no page`);
  });
});

describe("saved plugins", () => {
  it("list the plugin that comes with Rivet Shell (apps/rivet-shell/data/plugins): Disk Space", () => {
    const saved = JSON.parse(readFileSync(new URL("../src/data/plugins.official.json", import.meta.url), "utf8")) as { id: string; name: string; description: string }[];
    assert.deepEqual(
      saved.map((plugin) => plugin.id),
      ["disk"],
    );
    for (const plugin of saved) assert.ok(plugin.name && plugin.description, `${plugin.id} needs a name and a description`);
  });

  it("list Rivetsoft's official listings in the saved registry, each needing Rivet Shell 0.7.0", () => {
    const registry = JSON.parse(readFileSync(new URL("../src/data/plugins.fallback.json", import.meta.url), "utf8"));
    const official = selectPlugins(registry).filter((plugin) => plugin.official);
    assert.deepEqual(
      official.map((plugin) => plugin.id).sort(),
      ["1password", "bookmarks", "calendar", "color", "contacts", "edit", "ftp", "mail", "notes", "recap"],
    );
    for (const plugin of official) assert.equal(plugin.minVersion, "0.7.0", plugin.id);
  });
});
