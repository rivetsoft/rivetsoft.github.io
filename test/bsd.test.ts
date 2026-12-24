import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

// src/data/bsd.js is inlined into the pages as it is, so it declares functions rather than
// exporting them.
const source = readFileSync(new URL("../src/data/bsd.js", import.meta.url), "utf8");
const { rivetIsFreeBSD, rivetSwapForBSD } = new Function(`${source}; return { rivetIsFreeBSD, rivetSwapForBSD };`)();

test("FreeBSD is found in the user agent or the platform", () => {
  assert.equal(rivetIsFreeBSD("Mozilla/5.0 (X11; FreeBSD amd64; rv:146.0) Gecko/20100101 Firefox/146.0", "FreeBSD amd64"), true);
  assert.equal(rivetIsFreeBSD("Mozilla/5.0 (X11; FreeBSD amd64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36", ""), true);
  // A browser that hides the system in its user agent can still name it in the platform.
  assert.equal(rivetIsFreeBSD("Mozilla/5.0 (X11; Linux x86_64; rv:146.0) Gecko/20100101 Firefox/146.0", "FreeBSD amd64"), true);
});

test("Linux, macOS, Windows, phones and the other BSDs are left alone", () => {
  // The FreeBSD builds don't run on OpenBSD, NetBSD or DragonFly, so they keep the page as built.
  assert.equal(rivetIsFreeBSD("Mozilla/5.0 (X11; OpenBSD amd64; rv:146.0) Gecko/20100101 Firefox/146.0", "OpenBSD amd64"), false);
  assert.equal(rivetIsFreeBSD("Mozilla/5.0 (X11; NetBSD amd64; rv:146.0) Gecko/20100101 Firefox/146.0", "NetBSD amd64"), false);
  assert.equal(rivetIsFreeBSD("Mozilla/5.0 (X11; DragonFly x86_64; rv:146.0) Gecko/20100101 Firefox/146.0", "DragonFly x86_64"), false);
  assert.equal(rivetIsFreeBSD("Mozilla/5.0 (X11; Linux x86_64; rv:146.0) Gecko/20100101 Firefox/146.0", "Linux x86_64"), false);
  assert.equal(rivetIsFreeBSD("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15", "MacIntel"), false);
  assert.equal(rivetIsFreeBSD("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36", "Win32"), false);
  assert.equal(rivetIsFreeBSD("Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36", "Linux armv8l"), false);
  assert.equal(rivetIsFreeBSD(undefined, undefined), false);
});

test("links with a BSD place go there, with its file name or none", () => {
  const link = (attrs: Record<string, string>) => {
    const values = new Map(Object.entries(attrs));
    return {
      getAttribute: (name: string) => values.get(name) ?? null,
      setAttribute: (name: string, value: string) => void values.set(name, value),
      removeAttribute: (name: string) => void values.delete(name),
      values,
    };
  };
  const file = link({ href: "a.AppImage", download: "a.AppImage", "data-bsd-href": "a-freebsd.tar.gz", "data-bsd-download": "a-freebsd.tar.gz" });
  const page = link({ href: "a.AppImage", download: "a.AppImage", "data-bsd-href": "/docs/getting-started/install/#freebsd" });
  rivetSwapForBSD({ querySelectorAll: () => [file, page] });
  assert.equal(file.values.get("href"), "a-freebsd.tar.gz");
  assert.equal(file.values.get("download"), "a-freebsd.tar.gz");
  assert.equal(page.values.get("href"), "/docs/getting-started/install/#freebsd");
  assert.equal(page.values.has("download"), false);
});
