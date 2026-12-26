import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { pageApps, programFor } from "../src/data/apps.ts";
import { COVER, coverOk, isRevoked, OFFICIAL_HOME, PERMISSIONS, readPluginConf, readRevoked, selectMarket, selectPlugins, withAppPages } from "../src/data/plugin-model.ts";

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
    const registry = JSON.parse(readFileSync(new URL("../src/data/plugins.index.json", import.meta.url), "utf8"));
    const shown = withAppPages(selectMarket(registry), pageApps.map((app) => programFor(app)));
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
    const registry = JSON.parse(readFileSync(new URL("../src/data/plugins.index.json", import.meta.url), "utf8"));
    const official = selectMarket(registry).filter((plugin) => plugin.official && plugin.apps.includes("shell"));
    assert.deepEqual(
      official.map((plugin) => plugin.id).sort(),
      ["1password", "bookmarks", "calendar", "color", "contacts", "edit", "ftp", "mail", "notes", "recap"],
    );
    for (const plugin of official) assert.equal(plugin.minVersion, "0.7.0", plugin.id);
  });
});

describe("selectMarket", () => {
  const index = {
    format: 1,
    plugins: [
      { ...listing({ id: "weather", releases: [release("1.1", { min_versions: { shell: "0.7.0" } }), release("1.0")] }), list: "shell", apps: ["shell"], official: false },
      { ...listing({ id: "case", name: "Change Case", permissions: ["read", "write", "teleport"], screenshots: [{ url: "https://example.org/a.png", caption: "In Notes" }, { url: "http://example.org/b.png" }], cover: "https://example.org/case.png" }), list: "apps", apps: ["notes", "edit"], official: true },
      { ...listing({ id: "weather", name: "Weather Notes", cover: "https://example.org/weather.gif", releases: [release("2.0", { min_versions: { notes: "0.9.0" } })] }), list: "apps", apps: ["notes"], official: false },
      { ...listing({ id: "gone", name: "Gone" }), list: "apps", apps: ["files"], official: false },
    ],
    revoked: [
      { list: "shell", id: "weather", versions: ["1.1"], reason: "It did more than it said." },
      { list: "apps", id: "gone", versions: [], reason: "It did more than it said." },
    ],
  };

  it("lists every list's plugins with the apps each is for", () => {
    const plugins = selectMarket(index);
    assert.deepEqual(plugins.map((plugin) => [plugin.name, plugin.apps.join(",")]), [["Change Case", "notes,edit"], ["Weather", "shell"], ["Weather Notes", "notes"]]);
    const [caseChange, shell, notes] = plugins;
    assert.equal(caseChange.official, true);
    assert.deepEqual(caseChange.permissions, ["read", "write"]);
    assert.deepEqual(caseChange.screenshots, [{ url: "https://example.org/a.png", caption: "In Notes" }]);
    assert.deepEqual(notes.minVersions, { notes: "0.9.0" });
    // A cover is an https .png or .webp; anything else is left out, and the card goes without.
    assert.equal(caseChange.cover, "https://example.org/case.png");
    assert.equal(notes.cover, undefined);
    assert.equal(shell.cover, undefined);
    // A revocation takes back its own list's release only: the shell's 1.1, not the apps' Weather.
    assert.equal(shell.version, "1.0");
    assert.equal(notes.version, "2.0");
  });

  it("names the Rivet Shell a release needs from the index's per-app versions", () => {
    const [plugin] = selectMarket({ plugins: [index.plugins[0]], revoked: [] });
    assert.equal(plugin.version, "1.1");
    assert.equal(plugin.minVersion, "0.7.0");
  });

  it("has a badge for every permission a listing may name", () => {
    for (const name of ["read", "write", "network", "apps", "launch", "pins", "recent", "user", "power", "keys"]) assert.ok(PERMISSIONS[name]?.label && PERMISSIONS[name]?.means, name);
  });

  it("checks a cover's size and type from its header", () => {
    const png = (w: number, h: number) => {
      const b = new Uint8Array(40);
      b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
      new DataView(b.buffer).setUint32(16, w);
      new DataView(b.buffer).setUint32(20, h);
      return b;
    };
    assert.ok(coverOk(png(COVER.width, COVER.height)));
    assert.ok(!coverOk(png(1920, 1080)));
    assert.ok(!coverOk(new TextEncoder().encode("GIF89a, which no cover is, padded out to length")));
    const webp = new Uint8Array(30);
    webp.set(new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8X"));
    webp.set([0xff, 0x04, 0x00, 0xcf, 0x02, 0x00], 24);
    assert.ok(coverOk(webp));
  });

  it("reads the saved index, with every listing's cover", () => {
    const saved = JSON.parse(readFileSync(new URL("../src/data/plugins.index.json", import.meta.url), "utf8"));
    const plugins = selectMarket(saved);
    for (const plugin of plugins) assert.match(plugin.cover ?? "", /^https:\/\/raw\.githubusercontent\.com\/rivetsoft\/plugins\/main\/(shell|apps)\/covers\/[a-z0-9-]+\.png$/, plugin.id);
    assert.ok(plugins.some((plugin) => plugin.id === "case" && plugin.apps.includes("notes") && plugin.permissions.includes("write")));
    assert.ok(plugins.some((plugin) => plugin.apps.includes("shell")));
    assert.throws(() => selectMarket({}));
  });
});
