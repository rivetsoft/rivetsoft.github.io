import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const source = readFileSync("public/visits.js", "utf8");
const person = "Mozilla/5.0 (X11; Linux x86_64; rv:146.0) Gecko/20100101 Firefox/146.0";

function page({ navigator = {}, hostname = "rivetsoft.org", state = "visible", width = 1280, height = 800 } = {}) {
  const listeners = new Map<string, Set<(event: unknown) => void>>();
  const target = {
    addEventListener: (type: string, listener: (event: unknown) => void) => void (listeners.get(type) ?? listeners.set(type, new Set()).get(type)!).add(listener),
    removeEventListener: (type: string, listener: (event: unknown) => void) => void listeners.get(type)?.delete(listener),
  };
  let now = 0;
  let next = 0;
  const timers = new Map<number, { at: number; run: () => void }>();
  const scripts: { src?: string; onload?: () => void; attributes: Record<string, string> }[] = [];
  let tracked = 0;
  const window: Record<string, unknown> = { ...target, innerWidth: width, innerHeight: height, umami: { track: () => void tracked++ } };
  const document = {
    ...target,
    visibilityState: state,
    createElement: () => {
      const script = { attributes: {} as Record<string, string>, setAttribute: (name: string, value: string) => void (script.attributes[name] = value) };
      return script;
    },
    head: { appendChild: (script: (typeof scripts)[number]) => void scripts.push(script) },
  };
  runInNewContext(source, {
    window,
    document,
    navigator: { userAgent: person, webdriver: false, ...navigator },
    location: { hostname },
    setTimeout: (run: () => void, ms: number) => (timers.set(++next, { at: now + ms, run }), next),
    clearTimeout: (id: number) => void timers.delete(id),
  });
  let x = 0;
  const emit = (type: string, event: object = {}) => [...(listeners.get(type) ?? [])].forEach((listener) => listener({ type, isTrusted: true, screenX: ++x, screenY: 0, ...event }));
  return {
    scripts,
    emit,
    tracked: () => tracked,
    window,
    pass(ms: number) {
      now += ms;
      for (const [id, timer] of timers) {
        if (timer.at > now) continue;
        timers.delete(id);
        timer.run();
      }
    },
    show(visibility: string) {
      document.visibilityState = visibility;
      emit("visibilitychange");
    },
  };
}

test("a page left on screen is counted after a moment, once", () => {
  const view = page();
  view.pass(2000);
  assert.equal(view.scripts.length, 0);
  view.pass(500);
  assert.equal(view.scripts.length, 1);
  assert.equal(view.scripts[0].attributes["data-auto-track"], "false");
  view.scripts[0].onload!();
  view.emit("scroll");
  view.show("hidden");
  view.show("visible");
  view.pass(60000);
  assert.equal(view.scripts.length, 1);
  assert.equal(view.tracked(), 1);
});

test("a counter that loads but doesn't start breaks nothing", () => {
  const view = page();
  view.emit("keydown");
  delete view.window.umami;
  assert.doesNotThrow(() => view.scripts[0].onload!());
  assert.equal(view.tracked(), 0);
});

test("a window that had no size is counted once it's drawn", () => {
  const view = page();
  view.show("hidden");
  view.window.innerWidth = 0;
  view.show("visible");
  view.pass(5000);
  assert.equal(view.scripts.length, 0);
  view.window.innerWidth = 1280;
  view.emit("resize");
  view.pass(2500);
  assert.equal(view.scripts.length, 1);
});

test("using the page counts it straight away", () => {
  for (const sign of ["pointermove", "scroll", "keydown", "touchstart"]) {
    const view = page();
    view.emit(sign);
    view.emit(sign);
    assert.equal(view.scripts.length, 1, sign);
  }
});

test("a pointer that hasn't moved isn't a person", () => {
  const view = page();
  view.emit("pointermove", { screenX: 5 });
  view.emit("pointermove", { screenX: 5 });
  assert.equal(view.scripts.length, 0);
  view.emit("pointermove", { screenX: 6 });
  assert.equal(view.scripts.length, 1);
});

test("an event made by a script isn't a person", () => {
  const view = page();
  view.emit("keydown", { isTrusted: false });
  assert.equal(view.scripts.length, 0);
});

test("a hidden page isn't counted until it has been on screen", () => {
  const view = page({ state: "hidden" });
  view.pass(60000);
  view.emit("scroll");
  assert.equal(view.scripts.length, 0);
  view.show("visible");
  view.pass(1500);
  view.show("hidden");
  view.pass(5000);
  view.show("visible");
  view.pass(1500);
  assert.equal(view.scripts.length, 0);
  view.pass(1000);
  assert.equal(view.scripts.length, 1);
});

test("a window with no size isn't counted", () => {
  for (const size of [{ width: 0 }, { height: 0 }]) {
    const view = page(size);
    view.emit("scroll");
    view.pass(5000);
    assert.equal(view.scripts.length, 0);
  }
});

const skipped = (options: Parameters<typeof page>[0]) => {
  const view = page(options);
  view.emit("keydown");
  view.pass(5000);
  return view.scripts.length === 0;
};

test("automated browsers and crawlers aren't counted", () => {
  assert.ok(skipped({ navigator: { webdriver: true } }));
  assert.ok(skipped({ navigator: { userAgent: "" } }));
  for (const name of ["HeadlessChrome/131.0", "PhantomJS/2.1", "Puppeteer", "Playwright/1.65", "Googlebot/2.1", "bingbot/2.0", "GPTBot/1.2", "ClaudeBot/1.0", "Bytespider", "PetalBot", "Baiduspider/2.0", "YisouSpider", "Sogou web spider/4.0", "AhrefsBot/7.0", "SemrushBot/7", "SomeCrawler", "Chrome-Lighthouse", "python-requests/2.32", "curl/8.9"]) {
    assert.ok(skipped({ navigator: { userAgent: `Mozilla/5.0 (compatible; ${name})` } }), name);
  }
});

test("people whose browsers or phones look a little like robots are counted", () => {
  for (const agent of [
    person,
    "Mozilla/5.0 (Linux; Android 13; CUBOT KingKong) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36",
    "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 SogouMobileBrowser/5.0 Mobile Safari/537.36",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 baiduboxapp/13.0",
  ]) {
    assert.ok(!skipped({ navigator: { userAgent: agent } }), agent);
  }
});

test("Do Not Track, Global Privacy Control and other addresses keep the counter away", () => {
  assert.ok(skipped({ navigator: { doNotTrack: "1" } }));
  assert.ok(skipped({ navigator: { globalPrivacyControl: true } }));
  assert.ok(skipped({ hostname: "127.0.0.1" }));
});
