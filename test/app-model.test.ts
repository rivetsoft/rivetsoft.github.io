import assert from "node:assert/strict";
import test from "node:test";

import { allApps, appCategories, apps, archApps, archPackageFor, installApps, navApps, pageApps, releaseApps, statusFor } from "../src/data/apps.ts";

const categoryIds = new Set<string>(appCategories.map((category) => category.id));

test("every app outside the desktop and Rivet Manager is in a known Apps group", () => {
  for (const app of allApps) {
    if (app.spotlight) {
      assert.equal(app.category, undefined, `${app.slug} has a spotlight and a category`);
      continue;
    }
    assert.ok(app.category && categoryIds.has(app.category), `${app.slug} needs a category from appCategories`);
  }
});

test("the desktop section holds Rivet Shell, Softcore and Rivet Greeter", () => {
  const desktop = apps.filter((app) => app.spotlight === "desktop");
  assert.deepEqual(
    desktop.map((app) => app.slug),
    ["shell", "softcore", "greeter"],
  );
  assert.ok(desktop.every((app) => !app.comingSoon));
});

test("Rivet Greeter installs for everyone, so the apps' install guide leaves it out", () => {
  assert.ok(releaseApps.some((app) => app.slug === "greeter"));
  assert.equal(installApps.find((app) => app.slug === "greeter"), undefined);
});

test("held apps stay off the site, its menus and the install guide", () => {
  for (const list of [apps, pageApps, navApps, releaseApps, installApps, archApps]) {
    assert.ok(list.every((app) => !app.held));
  }
});

test("the Arch repository's packages are the eighteen released apps, with no coming soon app", () => {
  assert.deepEqual(archApps.map(archPackageFor).sort(), [
    "rivet-build", "rivet-calendar", "rivet-cinema", "rivet-color", "rivet-cursors", "rivet-edit", "rivet-fetch", "rivet-files", "rivet-ftp", "rivet-longshot",
    "rivet-manager", "rivet-notes", "rivet-reader", "rivet-shell", "rivet-snip", "rivet-terminal", "rivet-tui", "rivet-vice",
  ]);
  assert.ok(archApps.every((app) => !app.comingSoon));
});

test("Rivet Manager TUI is listed directly after Rivet Manager", () => {
  for (const list of [apps, releaseApps, installApps, archApps]) {
    const slugs = list.map((app) => app.slug);
    assert.equal(slugs[slugs.indexOf("manager") + 1], "tui");
  }
});

test("coming soon apps are listed, but get no page, menu link, download or install line", () => {
  const soon = apps.filter((app) => app.comingSoon).map((app) => app.slug);
  assert.deepEqual(soon, ["riveting", "mail", "contacts", "bookmarks", "recap"]);
  for (const list of [pageApps, navApps, releaseApps, installApps]) {
    assert.ok(list.every((app) => !app.comingSoon));
  }
  for (const app of apps.filter((entry) => entry.comingSoon)) {
    assert.equal(statusFor(app, { prerelease: false }), "soon", `${app.slug} shows a release`);
    assert.ok(app.icon && app.homePoints?.length && app.homeShots?.length, `${app.slug} needs an icon, points and screenshots`);
  }
});

test("Riveting is listed with the apps, coming soon, and links to its own page with no app page of its own", () => {
  const riveting = apps.find((app) => app.slug === "riveting");
  assert.ok(riveting, "Riveting is listed");
  assert.equal(riveting.category, "organize");
  assert.equal(riveting.comingSoon, true);
  assert.equal(riveting.page, "riveting/");
  assert.ok(!pageApps.includes(riveting), "Riveting's page is its own, not an app page");
});

test("Rivet Build is listed after Rivet Fetch, released, and links to its page in the docs with no app page of its own", () => {
  const build = apps.find((app) => app.slug === "build")!;
  for (const list of [apps, releaseApps, installApps, archApps]) {
    const slugs = list.map((app) => app.slug);
    assert.equal(slugs[slugs.indexOf("fetch") + 1], "build");
  }
  assert.equal(build.page, "docs/developers/rivet-command/");
  assert.ok(!build.comingSoon);
  assert.ok(!pageApps.includes(build));
  assert.ok(build.line && build.summary);
});

test("slugs are unique across every app, held ones included", () => {
  const slugs = allApps.map((app) => app.slug);
  assert.equal(new Set(slugs).size, slugs.length);
});
