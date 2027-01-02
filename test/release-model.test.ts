import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { installApps, programFor, releaseApps } from "../src/data/apps.ts";
import {
  assetByKind,
  compareVersions,
  listReleases,
  matchSlug,
  newestFullAsset,
  releaseRepo,
  renderMarkdown,
  selectReleases,
  splitRenderedNotes,
  type RawRelease,
} from "../src/data/release-model.ts";

const tagApps = releaseApps.map((app) => ({ slug: app.slug, tagPrefixes: app.tagPrefixes }));

function release(partial: RawRelease): RawRelease {
  return {
    draft: false,
    prerelease: false,
    published_at: "2026-11-01T00:00:00Z",
    html_url: `https://github.com/rivetsoft/apps/releases/tag/${partial.tag_name}`,
    body: "",
    assets: [],
    ...partial,
  };
}

describe("tag mapping", () => {
  it("maps bare v* and rivet-files-v* to Files, and leaves other apps alone", () => {
    assert.equal(matchSlug("v0.6.0", tagApps), "files");
    assert.equal(matchSlug("rivet-files-v1.2.3", tagApps), "files");
    assert.equal(matchSlug("rivet-notes-v0.1.0", tagApps), "notes");
    assert.equal(matchSlug("rivet-ftp-v0.1.0", tagApps), "ftp");
    assert.equal(matchSlug("rivet-edit-v0.1.0", tagApps), "edit");
    assert.equal(matchSlug("rivet-terminal-v0.1.0", tagApps), "terminal");
    assert.equal(matchSlug("rivet-shell-v0.1.0", tagApps), "shell");
    assert.equal(matchSlug("rivet-welcome-v0.1.0", tagApps), "manager");
    assert.equal(matchSlug("rivet-manager-v0.5.0", tagApps), "manager");
    assert.equal(matchSlug("rivetctl-v0.11.0", tagApps), "tui");
    assert.equal(matchSlug("rivet-tui-v0.12.0", tagApps), "tui");
    assert.equal(matchSlug("rivet-cli-v0.4.0", tagApps), "build");
    assert.equal(matchSlug("rivet-build-v0.5.0", tagApps), "build");
    assert.equal(matchSlug("rivet-color-v0.1.0", tagApps), "color");
    assert.equal(matchSlug("not-a-release", tagApps), undefined);
  });
});

describe("Rivet Manager, renamed from Rivet Welcome", () => {
  const manager = releaseApps.find((app) => app.slug === "manager")!;

  it("is a Welcome release, installing rivet-welcome, until the first release under the new name", () => {
    const raw = [release({ tag_name: "rivet-welcome-v0.4.0", prerelease: true })];
    const [latest] = selectReleases(raw, releaseApps).filter((r) => r.slug === "manager");
    assert.equal(latest.tag, "rivet-welcome-v0.4.0");
    assert.equal(programFor(manager, latest), "rivet-welcome");
  });

  it("hides the Welcome copy of each Manager release, and keeps the Welcome releases before it", () => {
    const raw = [
      release({ tag_name: "rivet-welcome-v0.4.0", published_at: "2026-11-27T00:00:00Z" }),
      release({ tag_name: "rivet-manager-v0.5.0", published_at: "2026-12-05T00:00:00Z" }),
      release({ tag_name: "rivet-welcome-v0.5.0", published_at: "2026-12-05T00:00:01Z" }),
    ];
    const [latest] = selectReleases(raw, releaseApps).filter((r) => r.slug === "manager");
    assert.equal(latest.tag, "rivet-manager-v0.5.0");
    assert.equal(programFor(manager, latest), "rivet-manager");
    assert.deepEqual(
      listReleases(raw, releaseApps).map((r) => r.tag),
      ["rivet-manager-v0.5.0", "rivet-welcome-v0.4.0"],
    );
  });
});

describe("Rivet Manager TUI, renamed from rivetctl", () => {
  const tui = releaseApps.find((app) => app.slug === "tui")!;

  it("is a rivetctl release, installing rivetctl, until the first release under the new name", () => {
    const [latest] = selectReleases([release({ tag_name: "rivetctl-v0.11.0" })], releaseApps);
    assert.equal(latest.slug, "tui");
    assert.equal(programFor(tui, latest), "rivetctl");
  });

  it("hides the rivetctl copy of each new release, and keeps the rivetctl releases before it", () => {
    const raw = [
      release({ tag_name: "rivetctl-v0.11.0", published_at: "2026-12-30T00:00:00Z" }),
      release({ tag_name: "rivet-tui-v0.12.0", published_at: "2027-01-05T00:00:00Z" }),
      release({ tag_name: "rivetctl-v0.12.0", published_at: "2027-01-05T00:00:01Z" }),
    ];
    const [latest] = selectReleases(raw, releaseApps);
    assert.equal(latest.tag, "rivet-tui-v0.12.0");
    assert.equal(programFor(tui, latest), "rivet-tui");
    assert.deepEqual(
      listReleases(raw, releaseApps).map((r) => r.tag),
      ["rivet-tui-v0.12.0", "rivetctl-v0.11.0"],
    );
  });
});

describe("the releases of January 2, 2027, each with a bridge under its old name", () => {
  // Published in this order, some bridges before another app's release under its new name.
  const raw = [
    release({ tag_name: "rivet-welcome-v0.14.0", published_at: "2027-01-02T09:48:12Z" }),
    release({ tag_name: "rivet-manager-v0.14.0", published_at: "2027-01-02T09:48:08Z" }),
    release({ tag_name: "rivet-cli-v0.5.0", prerelease: true, published_at: "2027-01-02T09:48:06Z" }),
    release({ tag_name: "rivet-build-v0.5.0", prerelease: true, published_at: "2027-01-02T09:48:03Z" }),
    release({ tag_name: "rivetctl-v0.12.0", published_at: "2027-01-02T09:48:01Z" }),
    release({ tag_name: "rivet-tui-v0.12.0", published_at: "2027-01-02T09:47:58Z" }),
    release({ tag_name: "rivet-cli-v0.4.0", prerelease: true, published_at: "2027-01-01T23:50:32Z" }),
    release({ tag_name: "rivetctl-v0.11.0", published_at: "2027-01-01T23:50:30Z" }),
    release({ tag_name: "rivet-welcome-v0.4.0", published_at: "2026-11-27T00:00:00Z" }),
  ];

  it("lists each once, with the real releases from before the renames", () => {
    assert.deepEqual(
      listReleases(raw, releaseApps).map((r) => r.tag),
      ["rivet-manager-v0.14.0", "rivet-build-v0.5.0", "rivet-tui-v0.12.0", "rivet-cli-v0.4.0", "rivetctl-v0.11.0", "rivet-welcome-v0.4.0"],
    );
  });

  it("gives each app its release under the new name, installing the new command", () => {
    const latest = Object.fromEntries(selectReleases(raw, releaseApps).map((r) => [r.slug, r]));
    assert.deepEqual([latest.manager.tag, latest.tui.tag, latest.build.tag], ["rivet-manager-v0.14.0", "rivet-tui-v0.12.0", "rivet-build-v0.5.0"]);
    for (const [slug, program] of [["manager", "rivet-manager"], ["tui", "rivet-tui"], ["build", "rivet-build"]]) {
      assert.equal(programFor(releaseApps.find((app) => app.slug === slug)!, latest[slug]), program);
    }
  });
});

describe("newest release", () => {
  it("prefers the later publish date, then the higher version, and skips drafts", () => {
    const selected = selectReleases(
      [
        release({ tag_name: "v0.9.0", published_at: "2026-01-01T00:00:00Z" }),
        release({ tag_name: "v0.6.0", published_at: "2026-11-15T00:00:00Z" }),
        release({ tag_name: "rivet-files-v1.0.0", draft: true, published_at: "2026-12-01T00:00:00Z" }),
        release({
          tag_name: "rivet-notes-v0.1.0",
          prerelease: true,
          published_at: "2026-11-17T00:00:00Z",
        }),
        release({
          tag_name: "rivet-edit-v0.2.0",
          published_at: "2026-11-20T00:00:00Z",
        }),
        release({
          tag_name: "rivet-edit-v0.3.0-rc.1",
          prerelease: true,
          published_at: "2026-11-20T00:00:00Z",
        }),
      ],
      tagApps,
    );
    const bySlug = Object.fromEntries(selected.map((item) => [item.slug, item]));
    assert.equal(bySlug.files.version, "0.6.0");
    assert.equal(bySlug.files.prerelease, false);
    assert.equal(bySlug.notes.version, "0.1.0");
    assert.equal(bySlug.notes.prerelease, true);
    assert.equal(bySlug.edit.version, "0.3.0-rc.1");
    assert.equal(bySlug.ftp, undefined);
  });

  it("orders versions with prereleases below the final release", () => {
    assert.ok(compareVersions("1.0.0", "1.0.0-rc.1") > 0);
    assert.ok(compareVersions("0.2.0", "0.1.9") > 0);
  });
});

describe("assets", () => {
  it("picks the Linux archive when a release also has a FreeBSD one, and labels the FreeBSD one", () => {
    const [files] = selectReleases(
      [
        release({
          tag_name: "v0.7.0",
          published_at: "2026-12-23T00:00:00Z",
          assets: [
            { name: "rivet-files-0.7.0-x86_64-freebsd.tar.gz", size: 70, browser_download_url: "https://example.test/freebsd.tar.gz" },
            { name: "rivet-files-0.7.0-x86_64-freebsd.tar.gz.sha256", size: 104, browser_download_url: "https://example.test/freebsd.sha256" },
            { name: "rivet-files-0.7.0-x86_64-linux.tar.gz", size: 80, browser_download_url: "https://example.test/linux.tar.gz" },
            { name: "rivet-files-0.7.0-x86_64-linux.tar.gz.sha256", size: 104, browser_download_url: "https://example.test/linux.sha256" },
            { name: "Rivet_Files-0.7.0-x86_64.AppImage", size: 90, browser_download_url: "https://example.test/app.AppImage" },
          ],
        }),
      ],
      tagApps,
    );
    const archive = assetByKind(files, "archive");
    assert.equal(archive?.name, "rivet-files-0.7.0-x86_64-linux.tar.gz");
    assert.equal(archive?.checksumUrl, "https://example.test/linux.sha256");
    assert.deepEqual(
      files.assets.map((asset) => [asset.label, asset.name]),
      [
        ["AppImage", "Rivet_Files-0.7.0-x86_64.AppImage"],
        ["Portable build (tar.gz)", "rivet-files-0.7.0-x86_64-linux.tar.gz"],
        ["FreeBSD build (tar.gz)", "rivet-files-0.7.0-x86_64-freebsd.tar.gz"],
      ],
    );
  });

  it("finds no Linux archive in a release with only a FreeBSD one", () => {
    const [files] = selectReleases(
      [release({ tag_name: "v0.7.1", assets: [{ name: "rivet-files-0.7.1-x86_64-freebsd.tar.gz", size: 70, browser_download_url: "https://example.test/freebsd.tar.gz" }] })],
      tagApps,
    );
    assert.equal(assetByKind(files, "archive"), undefined);
  });

  it("pairs sha256 files and keeps AppImage and tar.gz, and leaves out old Flatpak bundles", () => {
    const [files] = selectReleases(
      [
        release({
          tag_name: "v0.6.0",
          published_at: "2026-11-15T01:26:14Z",
          assets: [
            { name: "rivet-files-0.6.0-x86_64-linux.tar.gz.sha256", size: 104, browser_download_url: "https://example.test/tar.sha256" },
            { name: "notes.txt", size: 10, browser_download_url: "https://example.test/notes.txt" },
            { name: "rivet-files.flatpak", size: 50, browser_download_url: "https://example.test/app.flatpak" },
            { name: "Rivet_Files-0.6.0-x86_64.AppImage", size: 7444984, browser_download_url: "https://example.test/app.AppImage" },
            { name: "Rivet_Files-0.6.0-x86_64.AppImage.sha256", size: 100, browser_download_url: "https://example.test/app.sha256" },
            { name: "rivet-files-0.6.0-x86_64-linux.tar.gz", size: 80, browser_download_url: "https://example.test/tar.gz" },
            { name: "half-uploaded.bin", size: 1, state: "starter", browser_download_url: "https://example.test/half" },
          ],
        }),
      ],
      tagApps,
    );
    assert.deepEqual(
      files.assets.map((asset) => asset.label),
      ["AppImage", "Portable build (tar.gz)", "txt"],
    );
    const appImage = assetByKind(files, "appimage");
    assert.equal(appImage?.checksumUrl, "https://example.test/app.sha256");
    assert.equal(files.assets.some((asset) => asset.name.endsWith(".sha256")), false);
    assert.equal(files.dateLabel, "November 15, 2026");
  });
});

describe("older notes", () => {
  it("keeps the early-alpha warning and drops the advice to keep backups", () => {
    const [selected] = listReleases(
      [
        release({
          tag_name: "rivet-welcome-v0.4.0",
          published_at: "2026-11-30T00:00:00Z",
          html_url: "https://github.com/rivetsoft/apps/releases/tag/rivet-welcome-v0.4.0",
          body: "### Install\nRivet Welcome is an early alpha: keep backups of what you use it with.",
        }),
      ],
      tagApps,
    );
    assert.equal(selected.notes, "### Install\nRivet Welcome is an early alpha.");
  });
});

describe("markdown", () => {
  it("renders a short safe subset and drops unsafe links", () => {
    const html = renderMarkdown(
      "The first version.\n\n- **Vaults** and `[[Note]]`\n  continued\n\n<script>alert(1)</script>\n\n[ok](https://example.com/a) [bad](javascript:alert(1))\n",
    );
    assert.match(html, /<p>The first version\.<\/p><ul><li><strong>Vaults<\/strong> and <code>\[\[Note\]\]<\/code> continued<\/li><\/ul>/);
    assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
    assert.match(html, /<a href="https:\/\/example.com\/a">ok<\/a>/);
    assert.doesNotMatch(html, /javascript:/);
    assert.doesNotMatch(html, /<script>/);
  });

  it("keeps a short opening paragraph out of the disclosure", () => {
    const html = renderMarkdown("The first version.\n\n- One\n- Two\n");
    const split = splitRenderedNotes(html);
    assert.equal(split.lead, "<p>The first version.</p>");
    assert.match(split.rest, /<ul>/);
    const headed = splitRenderedNotes(renderMarkdown("### New\n\n- A long note\n"));
    assert.equal(headed.lead, "");
    assert.match(headed.rest, /<h3>New<\/h3>/);
  });
});

describe("follow links", () => {
  it("leaves Mastodon out of a release's Follow along line", () => {
    const body = "Notes.\n\nFollow along: [Mastodon](https://mastodon.social/@rivetsoft) · [Bluesky](https://bsky.app/profile/rivetsoft.org)";
    const [item] = listReleases([release({ tag_name: "rivet-notes-v1.0.0", body })], tagApps);
    assert.equal(item?.notes, "Notes.\n\nFollow along: [Bluesky](https://bsky.app/profile/rivetsoft.org)");
    const last = "Follow along: [X](https://x.com/rivetsoft) · [Mastodon](https://mastodon.social/@rivetsoft)";
    const [other] = listReleases([release({ tag_name: "rivet-notes-v1.0.1", body: last })], tagApps);
    assert.equal(other?.notes, "Follow along: [X](https://x.com/rivetsoft)");
  });
});

describe("saved releases", () => {
  it("keeps each app's downloads at its tag, in the release contract's names", () => {
    const raw = JSON.parse(readFileSync(new URL("../src/data/releases.fallback.json", import.meta.url), "utf8")) as RawRelease[];
    const selected = selectReleases(raw, releaseApps);
    assert.ok(selected.some((item) => item.slug === "files"));
    for (const item of selected) {
      const app = releaseApps.find((entry) => entry.slug === item.slug)!;
      // A renamed app's releases under its old tag keep the old names.
      const old = app.renamedFrom && item.tag.startsWith(app.renamedFrom.tagPrefix) ? app.renamedFrom : undefined;
      const name = old?.name ?? app.name;
      const program = old?.program ?? (item.slug === "softcore" ? "softcore" : `rivet-${item.slug}`);
      const download = `https://github.com/rivetsoft/apps/releases/download/${item.tag}/`;
      const appImage = assetByKind(item, "appimage");
      if (appImage) {
        assert.equal(appImage.name, `${name.replaceAll(" ", "_")}-${item.version}-x86_64.AppImage`);
        assert.equal(appImage.url, download + appImage.name);
        assert.equal(appImage.checksumUrl, `${download}${appImage.name}.sha256`);
      }
      const archive = assetByKind(item, "archive");
      assert.equal(archive?.name, `${program}-${item.version}-x86_64-linux.tar.gz`, item.slug);
      assert.equal(archive.url, download + archive.name);
      assert.equal(archive.checksumUrl, `${download}${archive.name}.sha256`);
    }
    // Softcore is released from rivetsoft/apps too, as an archive only.
    const softcore = selected.find((item) => item.slug === "softcore");
    assert.ok(softcore);
    assert.equal(assetByKind(softcore, "appimage"), undefined);
  });
});

describe("Softcore", () => {
  it("is released from rivetsoft/apps, keeps its 0.1.0 from rivetsoft/softcore, and stays out of the apps' install guide", () => {
    const softcore = releaseApps.find((app) => app.slug === "softcore")!;
    assert.ok(softcore);
    assert.equal(installApps.find((app) => app.slug === "softcore"), undefined);
    const earlier = JSON.parse(readFileSync(new URL("../src/data/releases.softcore-repo.json", import.meta.url), "utf8")) as RawRelease[];
    const [old] = selectReleases(earlier, [softcore]);
    assert.equal(old.version, "0.1.0");
    assert.equal(old.prerelease, true);
    const oldDownload = "https://github.com/rivetsoft/softcore/releases/download/softcore-v0.1.0/";
    assert.equal(assetByKind(old, "archive")?.url, oldDownload + "softcore-0.1.0-x86_64-linux.tar.gz");
    assert.equal(assetByKind(old, "appimage"), undefined);
    assert.equal(releaseRepo(old.htmlUrl), "https://github.com/rivetsoft/softcore");
    const download = "https://github.com/rivetsoft/apps/releases/download/softcore-v0.2.0/";
    const [selected] = selectReleases(
      [
        release({
          tag_name: "softcore-v0.2.0",
          prerelease: true,
          published_at: "2026-12-10T00:00:00Z",
          html_url: "https://github.com/rivetsoft/apps/releases/tag/softcore-v0.2.0",
          assets: [
            { name: "softcore-0.2.0-x86_64-linux.tar.gz", size: 9, browser_download_url: download + "softcore-0.2.0-x86_64-linux.tar.gz" },
            { name: "softcore-0.2.0-x86_64-linux.tar.gz.sha256", size: 1, browser_download_url: download + "softcore-0.2.0-x86_64-linux.tar.gz.sha256" },
          ],
        }),
        ...earlier,
      ],
      [softcore],
    );
    assert.equal(selected.version, "0.2.0");
    assert.equal(assetByKind(selected, "archive")?.checksumUrl, download + "softcore-0.2.0-x86_64-linux.tar.gz.sha256");
    assert.equal(releaseRepo(selected.htmlUrl), "https://github.com/rivetsoft/apps");
  });
});

describe("newestFullAsset", () => {
  const download = "https://github.com/rivetsoft/apps/releases/download/";
  const asset = (tag: string, name: string) => ({ name, browser_download_url: `${download}${tag}/${name}` });
  const raw = [
    release({ tag_name: "rivet-manager-edge", prerelease: true, published_at: "2026-12-18T00:00:00Z", assets: [asset("rivet-manager-edge", "Rivet_Manager-0.6.1-edge.20261218.gabc1234-x86_64.AppImage")] }),
    release({ tag_name: "rivet-manager-v0.7.0", prerelease: true, published_at: "2026-12-17T00:00:00Z", assets: [asset("rivet-manager-v0.7.0", "Rivet_Manager-0.7.0-x86_64.AppImage")] }),
    release({ tag_name: "rivet-manager-v0.6.1", published_at: "2026-12-16T00:00:00Z", assets: [asset("rivet-manager-v0.6.1", "rivet-manager-0.6.1-x86_64-linux.tar.gz")] }),
    release({ tag_name: "rivet-manager-v0.6.0", published_at: "2026-12-15T00:00:00Z", assets: [asset("rivet-manager-v0.6.0", "Rivet_Manager-0.6.0-x86_64.AppImage")] }),
    release({ tag_name: "rivet-files-v0.20.0", published_at: "2026-12-18T01:00:00Z", assets: [asset("rivet-files-v0.20.0", "Rivet_Files-0.20.0-x86_64.AppImage")] }),
  ];

  it("takes the newest full release of the app that has the file, skipping pre-releases, edge builds and other apps", () => {
    const found = newestFullAsset(listReleases(raw, tagApps), "manager", "appimage");
    assert.equal(found?.release.version, "0.6.0");
    assert.equal(found?.asset.url, `${download}rivet-manager-v0.6.0/Rivet_Manager-0.6.0-x86_64.AppImage`);
  });

  it("finds nothing when no full release has the file", () => {
    assert.equal(newestFullAsset(listReleases(raw.slice(0, 3), tagApps), "manager", "appimage"), undefined);
  });
});
