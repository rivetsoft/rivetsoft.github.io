// A code block too wide for the page is a region to scroll, which Expressive Code marks with a
// script, and only while it's too wide. A region needs a name of its own for screen readers:
// "Code block 3", counted down the page. The words are in an attribute src/i18n/segments.mjs translates.
import { select } from "@astrojs/starlight/expressive-code/hast";

const script = `document.querySelectorAll(".expressive-code pre[data-t-name]").forEach((pre, i) => {
  const name = () => {
    if (pre.getAttribute("role") === "region") pre.setAttribute("aria-label", pre.dataset.tName + " " + (i + 1));
    else pre.removeAttribute("aria-label");
  };
  new MutationObserver(name).observe(pre, { attributeFilter: ["role"] });
  name();
});`;

/** The Expressive Code plugin, for its `plugins` in ec.config.mjs. */
export default function codeBlockNames() {
  return {
    name: "code-block-names",
    jsModules: [script],
    hooks: {
      postprocessRenderedBlock: ({ renderData }) => {
        const pre = select("pre", renderData.blockAst);
        if (pre) pre.properties["data-t-name"] = "Code block";
      },
    },
  };
}
