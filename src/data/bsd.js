// Downloads for a visitor on FreeBSD. Inlined into every page's <head> by src/components/BsdDownloads.astro,
// and tested on its own by test/bsd.test.ts. Only the browser's own user agent and platform are read;
// nothing is sent anywhere or kept. Without JavaScript, or on any other system, the page stays as built.

/**
 * Whether the browser says it runs on FreeBSD. GhostBSD's browsers say FreeBSD too. OpenBSD, NetBSD and
 * DragonFly are left as built: the FreeBSD builds don't run there.
 */
function rivetIsFreeBSD(agent, platform) {
  return /FreeBSD/i.test(String(agent || "") + " " + String(platform || ""));
}

/** Points each link that has a BSD place (data-bsd-href) there, with its file name to save as, if any. */
function rivetSwapForBSD(root) {
  var links = root.querySelectorAll("a[data-bsd-href]");
  for (var i = 0; i < links.length; i++) {
    var link = links[i];
    link.setAttribute("href", link.getAttribute("data-bsd-href"));
    var file = link.getAttribute("data-bsd-download");
    if (file) link.setAttribute("download", file);
    else link.removeAttribute("download");
  }
}
