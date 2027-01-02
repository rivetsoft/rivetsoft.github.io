import { existsSync, readFileSync } from "node:fs";
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import starlight from "@astrojs/starlight";
import rehypeBlogTables from "./src/rehype-blog-tables.mjs";
import markdownImageText from "./src/markdown-image-text.mjs";
import reducedMotionSetting from "./src/a11y/motion-postcss.mjs";
import { locales } from "./src/i18n/config.ts";

import { allApps } from "./src/data/apps.ts";

// The docs sidebar's Apps section: every app with a docs page, by name, held ones too. The desktop's
// parts have the Rivetsoft desktop section, and Rivet Manager and its terminal version are with the pieces elsewhere.
const notInApps = new Set(["shell", "softcore", "greeter", "manager", "tui", "lockbox"]);
const appDocs = allApps
  .filter((app) => !notInApps.has(app.slug))
  .filter((app) => existsSync(new URL(`./src/content/docs/docs/${app.slug}/`, import.meta.url)))
  .map((app) => ({ label: app.name, link: `/docs/${app.slug}/` }))
  .sort((a, b) => a.label.localeCompare(b.label));

// The Developers section's pages are written by npm run developers:sync. Components and Icons
// show once rivetsoft/apps has them.
const developerDocs = [
  { label: "Getting started", link: "/docs/developers/", page: "index" },
  { label: "Anatomy", link: "/docs/developers/anatomy/", page: "anatomy" },
  { label: "Components", link: "/docs/developers/components/", page: "components" },
  { label: "Icons", link: "/docs/developers/icons/", page: "icons" },
  { label: "The crates", link: "/docs/developers/crates/", page: "crates" },
  { label: "Rivet Build", link: "/docs/developers/rivet-command/", page: "rivet-command" },
  { label: "Releasing your app", link: "/docs/developers/releasing/", page: "releasing" },
]
  .filter((item) => existsSync(new URL(`./src/content/docs/docs/developers/${item.page}.mdx`, import.meta.url)))
  .map(({ label, link }) => ({ label, link }));

function codeTheme(name) {
  return JSON.parse(readFileSync(new URL(`./src/styles/${name}`, import.meta.url), "utf8"));
}

// Astro's i18n routing for the translated pages. It is added after Starlight has read the config,
// because Starlight would otherwise make every docs page again under each language.
const i18nRouting = {
  name: "i18n-routing",
  hooks: {
    "astro:config:setup": ({ updateConfig }) =>
      updateConfig({
        i18n: {
          defaultLocale: "en",
          locales: ["en", ...locales.map(({ path, code }) => (path === code ? code : { path, codes: [code] }))],
          routing: { prefixDefaultLocale: false },
        },
      }),
  },
};

export default defineConfig({
  markdown: { rehypePlugins: [rehypeBlogTables] },
  site: "https://rivetsoft.org",
  base: "/",
  trailingSlash: "always",
  redirects: {
    // Burrow Bubble was Rivet Cloud until December 2026, at /cloud/ and /docs/cloud/. Its Apps page
    // was called Works with.
    "/cloud/": "/burrow-bubble/",
    "/cloud/apps/": "/burrow-bubble/apps/",
    "/cloud/riveting/": "/burrow-bubble/riveting/",
    "/cloud/self-hosting/": "/burrow-bubble/self-hosting/",
    "/cloud/privacy/": "/burrow-bubble/privacy/",
    "/cloud/works-with/": "/burrow-bubble/apps/",
    "/docs/cloud/": "/docs/burrow-bubble/",
    "/docs/cloud/self-hosting/": "/docs/burrow-bubble/self-hosting/",
    "/docs/cloud/troubleshooting/": "/docs/burrow-bubble/troubleshooting/",
    // Rivet Manager was Rivet Welcome until December 2026.
    "/welcome/": "/manager/",
    "/docs/welcome/": "/docs/manager/",
    // Rivet Mixtape was the Rivet live ISO, at /docs/getting-started/live/, until December 2026,
    // then one page at /docs/getting-started/mixtape/ until it had a section of its own.
    "/docs/getting-started/live/": "/docs/mixtape/live/",
    // Rivet Manager TUI was rivetctl until January 2027. Each language had its pages too.
    ...Object.fromEntries(
      ["", ...locales.map(({ path }) => `/${path}`)].flatMap((prefix) => [
        [`${prefix}/rivetctl/`, `${prefix}/tui/`],
        [`${prefix}/docs/rivetctl/`, `${prefix}/docs/tui/`],
      ]),
    ),
    // Install and Shell or standalone were under Getting started until the docs were split into
    // the desktop and its pieces elsewhere (January 2027). Each language had them too.
    ...Object.fromEntries(
      ["", ...locales.map(({ path }) => `/${path}`)].flatMap((prefix) => [
        [`${prefix}/docs/getting-started/install/`, `${prefix}/docs/apps/install/`],
        [`${prefix}/docs/getting-started/on-your-own/`, `${prefix}/docs/elsewhere/`],
      ]),
    ),
    "/docs/getting-started/mixtape/": "/docs/mixtape/",
  },
  compressHTML: true,
  // Plugin covers come from each listing's address (rivetsoft/plugins holds them to 1280×720 and
  // 1 MiB), and are optimized like the site's own pictures.
  image: { remotePatterns: [{ protocol: "https" }] },
  vite: { plugins: [markdownImageText()], css: { postcss: { plugins: [reducedMotionSetting()] } } },
  server: {
    host: "0.0.0.0",
    port: 43123,
  },
  integrations: [
    starlight({
      title: "Rivetsoft",
      description:
        "The Rivetsoft desktop, and how to use its pieces in other desktops.",
      favicon: "/rivet-mark.svg",
      logo: {
        src: "./public/rivet-files.svg",
        alt: "Rivetsoft",
      },
      customCss: ["./src/styles/starlight.css"],
      expressiveCode: {
        themes: [codeTheme("rivet-code-dark.json"), codeTheme("rivet-code-light.json")],
        minSyntaxHighlightingColorContrast: 0,
      },
      components: {
        Header: "./src/components/DocsHeader.astro",
        Head: "./src/components/DocsHead.astro",
        SkipLink: "./src/components/DocsSkipLink.astro",
      },
      lastUpdated: false,
      pagefind: true,
      disable404Route: true,
      routeMiddleware: "./src/i18n/route.ts",
      head: [
        // Beside the SVG icon: favicon.ico for browsers and services that don't read SVG, and
        // the icon iOS puts on the home screen.
        { tag: "link", attrs: { rel: "icon", href: "/favicon.ico", sizes: "16x16 32x32 48x48" } },
        { tag: "link", attrs: { rel: "apple-touch-icon", href: "/apple-touch-icon.png" } },
        { tag: "script", attrs: { defer: true, src: "/visits.js" } },
      ],
      sidebar: [
        { label: "What Rivetsoft is", link: "/docs/" },
        {
          label: "Rivetsoft desktop",
          items: [
            { label: "Install Rivetsoft", link: "/docs/desktop/install/" },
          {
            label: "Rivet Mixtape",
            collapsed: true,
            items: [
              { label: "Overview", link: "/docs/mixtape/" },
              { label: "Try it live", link: "/docs/mixtape/live/" },
              { label: "Install it", link: "/docs/mixtape/install/" },
              { label: "Keeping it up to date", link: "/docs/mixtape/updates/" },
            ],
          },
            { label: "Signing in", link: "/docs/desktop/session/" },
            { label: "Rivet Greeter", link: "/docs/greeter/" },
            { label: "Settings", link: "/docs/desktop/settings/" },
            { label: "Rivet Lockbox", link: "/docs/lockbox/" },
            { label: "Portals", link: "/docs/desktop/portals/" },
            {
              label: "Rivet Shell",
              items: [
                { label: "Overview", link: "/docs/shell/" },
                { label: "Plugins and hooks", link: "/docs/shell/plugins/" },
                { label: "Clipboard history", link: "/docs/shell/clipboard/" },
              ],
            },
            {
              label: "Softcore",
              items: [
                { label: "Overview", link: "/docs/softcore/" },
                { label: "Settings", link: "/docs/softcore/settings/" },
                { label: "Keys and chords", link: "/docs/softcore/keys/" },
                { label: "Windows and workspaces", link: "/docs/softcore/layout/" },
                { label: "Rules", link: "/docs/softcore/rules/" },
                { label: "Talking to it", link: "/docs/softcore/msg/" },
                { label: "Other Wayland tools", link: "/docs/softcore/tools/" },
                { label: "What isn't built yet", link: "/docs/softcore/status/" },
              ],
            },
            { label: "How colors work", link: "/docs/colors/" },
            { label: "Keyboard shortcuts", link: "/docs/keys/" },
          ],
        },
        {
          label: "Rivetsoft's pieces elsewhere",
          items: [
            { label: "Rivet Manager", link: "/docs/manager/" },
            { label: "Rivet Manager TUI", link: "/docs/tui/" },
            { label: "Install apps", link: "/docs/apps/install/" },
            { label: "On other desktops", link: "/docs/elsewhere/" },
            { label: "Rivet Shell on other compositors", link: "/docs/elsewhere/compositors/" },
            { label: "Connect accounts", link: "/docs/accounts/" },
          ],
        },
        { label: "Apps", items: [{ label: "Overview", link: "/docs/apps/" }, ...appDocs] },
        {
          label: "Plugins",
          items: [
            { label: "Overview", link: "/docs/plugins/" },
            { label: "How plugins stay safe", link: "/docs/plugins/safety/" },
            { label: "Share a plugin", link: "/docs/plugins/sharing/" },
          ],
        },
        {
          label: "Burrow Bubble",
          items: [
            { label: "Overview", link: "/docs/burrow-bubble/" },
            { label: "Setting it up", link: "/docs/burrow-bubble/self-hosting/" },
            { label: "Troubleshooting", link: "/docs/burrow-bubble/troubleshooting/" },
          ],
        },
        { label: "Developers", items: developerDocs },
        {
          label: "About Rivet",
          items: [
            { label: "Ethos", link: "/docs/contributing/ethos/" },
            { label: "Privacy", link: "/docs/privacy/" },
          ],
        },
        {
          label: "Contributing",
          items: [
            { label: "Contributing", link: "/docs/contributing/" },
            { label: "Building an app", link: "/docs/contributing/building-an-app/" },
          ],
        },
      ],
    }),
    sitemap({
      i18n: {
        defaultLocale: "en",
        locales: { en: "en", ...Object.fromEntries(locales.map(({ path, code }) => [path, code])) },
      },
    }),
    i18nRouting,
  ],
});
