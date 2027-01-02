// The docs' code blocks. In a file of its own because Starlight's <Code> reads it too, and can't
// take a plugin from astro.config.mjs.
import codeBlockNames from "./src/code-block-names.mjs";
import dark from "./src/styles/rivet-code-dark.json" with { type: "json" };
import light from "./src/styles/rivet-code-light.json" with { type: "json" };

export default {
  themes: [dark, light],
  minSyntaxHighlightingColorContrast: 0,
  plugins: [codeBlockNames()],
};
