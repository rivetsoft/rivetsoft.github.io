// Loads the visit counter only once a page view looks like a person's: not an automated browser or
// a known crawler, and either on screen for a moment or used. test/visits.test.ts holds it to that.
(function () {
  var wait = 2500;
  var robots = /bot|crawl|spider|slurp|headless|phantomjs|puppeteer|playwright|selenium|lighthouse|pagespeed|sogou(?!mobilebrowser)|mediapartners|google-inspectiontool|googleother|facebookexternalhit|chatgpt-user|claude-user|perplexity|python-requests|curl\/|wget\//i;
  var signs = ["pointermove", "scroll", "keydown", "touchstart"];

  var agent = navigator.userAgent || "";
  // CUBOT makes phones, and their owners are people.
  if (location.hostname !== "rivetsoft.org" || navigator.webdriver || !agent || robots.test(agent.replace(/cubot/gi, ""))) return;
  if (navigator.globalPrivacyControl || [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack].some(function (v) { return v === "1" || v === "yes"; })) return;

  var counted = false;
  var timer = 0;
  var pointer;

  function onScreen() {
    return document.visibilityState === "visible" && window.innerWidth > 0 && window.innerHeight > 0;
  }

  function count() {
    if (counted || !onScreen()) return;
    counted = true;
    clearTimeout(timer);
    signs.forEach(function (sign) { window.removeEventListener(sign, used, true); });
    var script = document.createElement("script");
    script.src = "https://analytics.rivetsoft.org/script.js";
    script.setAttribute("data-website-id", "6e7cbc54-64b7-4cc5-9304-d5c2dc7a08a0");
    script.setAttribute("data-domains", "rivetsoft.org");
    script.setAttribute("data-do-not-track", "true");
    // Left to itself the counter also reports every change of address within the page.
    script.setAttribute("data-auto-track", "false");
    script.onload = function () { if (window.umami) window.umami.track(); };
    document.head.appendChild(script);
  }

  function used(event) {
    if (!event.isTrusted) return;
    // A browser can report a pointer that never moved, when a page settles under it.
    if (event.type === "pointermove") {
      var from = pointer;
      pointer = event.screenX + "," + event.screenY;
      if (from === undefined || from === pointer) return;
    }
    count();
  }

  function watch() {
    clearTimeout(timer);
    timer = !counted && onScreen() ? setTimeout(count, wait) : 0;
  }

  signs.forEach(function (sign) { window.addEventListener(sign, used, { capture: true, passive: true }); });
  document.addEventListener("visibilitychange", watch);
  window.addEventListener("resize", function () { if (!timer) watch(); });
  watch();
})();
