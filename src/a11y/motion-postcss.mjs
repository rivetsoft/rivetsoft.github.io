// Reading settings can turn motion down without the system asking for it. This makes every
// prefers-reduced-motion rule on the site answer to <html data-a11y-motion> as well.
const QUERY = /\(\s*prefers-reduced-motion\s*:\s*(reduce|no-preference)\s*\)/;
const ON = ":where([data-a11y-motion])";
const OFF = ":where(:not([data-a11y-motion]))";

function guard(selector, test) {
  const root = selector.match(/^(html|:root)(?![\w-])/);
  return root ? root[0] + test + selector.slice(root[0].length) : `html${test} ${selector}`;
}

const guardRules = (node, test) =>
  node.walkRules((rule) => {
    if (rule.parent.type === "atrule" && /keyframes$/i.test(rule.parent.name)) return;
    rule.selectors = rule.selectors.map((selector) => guard(selector, test));
  });

export default function reducedMotionSetting() {
  const done = new WeakSet();
  return {
    postcssPlugin: "rivet-reduced-motion-setting",
    AtRule: {
      media(media) {
        if (done.has(media) || !QUERY.test(media.params)) return;
        done.add(media);
        const queries = media.params.split(",").map((query) => query.trim());
        const asked = queries.find((query) => QUERY.test(query));
        if (asked.match(QUERY)[1] === "no-preference") {
          if (queries.length === 1) guardRules(media, OFF);
          return;
        }
        const rest = asked
          .replace(QUERY, "")
          .replace(/^\s*and\s+|\s+and\s*$/g, "")
          .replace(/\s+and\s+and\s+/g, " and ")
          .trim();
        const copy = media.clone();
        done.add(copy);
        guardRules(copy, ON);
        if (rest) {
          copy.params = rest;
          media.after(copy);
        } else media.after(copy.nodes);
      },
    },
  };
}
reducedMotionSetting.postcss = true;
