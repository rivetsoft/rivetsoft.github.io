// Which language a page opened in English should switch to, if any. Inlined into every page's
// <head> by src/components/Alternates.astro, and tested on its own by test/i18n-detect.test.ts.
// Nothing here is sent anywhere: the only thing kept is the language, in localStorage (rivet-lang).

/** Our language for a browser's list of preferred languages, read in order, or null for English. */
function rivetLanguageFor(preferred) {
  for (var i = 0; i < (preferred || []).length; i++) {
    var tag = String(preferred[i]).toLowerCase();
    if (/^en(-|$)/.test(tag)) return null;
    if (/^es(-|$)/.test(tag)) return "es";
    if (/^de(-|$)/.test(tag)) return "de";
    if (/^fr(-|$)/.test(tag)) return "fr";
    if (/^pt(-|$)/.test(tag)) return "pt-BR";
    if (/^ja(-|$)/.test(tag)) return "ja";
    if (/^zh-(hans|cn|sg)(-|$)/.test(tag)) return "zh-CN";
  }
  return null;
}

/**
 * Where to send this visit and what to save: { go, same, save } or null to stay. same says go is
 * this page in the other language, so the query and the #section come along.
 * page: { lang, search, alternates: { code: path } } for the page as served.
 * visitor: { saved, preferred, agent, robot } from the browser.
 * homes: { code: path } for each language's home page.
 */
function rivetLanguageRoute(page, visitor, homes) {
  // A page with a language in its address is already in the one the visitor followed.
  if (page.lang !== "en") return null;
  // A language picked in the menu, or found before, always wins.
  if (visitor.saved) return visitor.saved !== "en" && page.alternates[visitor.saved] ? { go: page.alternates[visitor.saved], same: true } : null;
  if (visitor.robot || /bot|crawl|spider|slurp|archiver|facebookexternalhit|embedly|preview|lighthouse|headless/i.test(visitor.agent || "")) return null;
  // A link that names a language: the visitor reads this page as it is.
  if (/[?&]lang=/.test(page.search || "")) return null;
  var code = rivetLanguageFor(visitor.preferred);
  if (!code || !homes[code]) return null;
  return page.alternates[code] ? { go: page.alternates[code], same: true, save: code } : { go: homes[code], same: false, save: code };
}
