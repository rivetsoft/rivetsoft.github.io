import { existsSync, readFileSync } from "node:fs";
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import starlight from "@astrojs/starlight";
import rehypeBlogTables from "./src/rehype-blog-tables.mjs";
import docsMarkdown from "./src/docs-markdown.mjs";
import markdownImageText from "./src/markdown-image-text.mjs";
import reducedMotionSetting from "./src/a11y/motion-postcss.mjs";
import { labsGroup } from "./src/docs-sets.ts";
import { locales } from "./src/i18n/config.ts";

import { allApps, words } from "./src/data/apps.ts";

// The docs sidebar's Apps section: every app with a docs page, by name, held ones too. The desktop's
// parts have the Rivetsoft desktop section, and Rivet Manager and its terminal version are with the pieces elsewhere.
const notInApps = new Set(["shell", "softcore", "greeter", "manager", "tui", "lockbox"]);
const appDocs = allApps
  .filter((app) => !notInApps.has(app.slug))
  .filter((app) => existsSync(new URL(`./src/content/docs/docs/${app.slug}/`, import.meta.url)))
  .map((app) => ({ label: app.name, link: `/docs/${app.slug}/` }))
  .sort((a, b) => a.label.localeCompare(b.label));

// The Labs docs, for people who write code: a set of their own at /docs/labs/. Starlight has one
// sidebar, so they are a group in it, and src/docs-sets.ts shows each page only its own set's.
const labsDocs = {
  label: labsGroup,
  items: [
    { label: "Overview", link: "/docs/labs/" },
    {
      label: "Build a Rivetsoft app",
      items: [
        { label: "Getting started", link: "/docs/labs/build/" },
        { label: "Rivet Build", link: "/docs/labs/rivet-build/" },
        { label: "Building an app", link: "/docs/labs/build/step-by-step/" },
        { label: "Anatomy", link: "/docs/labs/build/anatomy/" },
        { label: "Components", link: "/docs/labs/build/components/" },
        { label: "Icons", link: "/docs/labs/build/icons/" },
        { label: "The crates", link: "/docs/labs/build/crates/" },
        { label: "Releasing your app", link: "/docs/labs/build/releasing/" },
      ],
    },
    {
      label: "Plugins",
      items: [
        { label: "Writing a plugin", link: "/docs/labs/plugins/" },
        { label: "Rivet Shell plugins", link: "/docs/labs/plugins/shell/" },
        { label: "Share a plugin", link: "/docs/labs/plugins/sharing/" },
      ],
    },
    {
      label: "Libraries",
      items: [
        {
          label: "Buckingbar",
          collapsed: true,
          items: [
            { label: "Overview", link: "/docs/labs/buckingbar/" },
            { label: "What it checks", link: "/docs/labs/buckingbar/checking/" },
            { label: "The doors", link: "/docs/labs/buckingbar/doors/" },
            { label: "In CI", link: "/docs/labs/buckingbar/ci/" },
            { label: "Test helpers", link: "/docs/labs/buckingbar/testing/" },
          ],
        },
        {
          label: "Catchcan",
          collapsed: true,
          items: [
            { label: "Overview", link: "/docs/labs/catchcan/" },
            { label: "Downloads", link: "/docs/labs/catchcan/downloads/" },
            { label: "Linux packages", link: "/docs/labs/catchcan/packages/" },
            { label: "The GitHub workflow", link: "/docs/labs/catchcan/workflow/" },
            { label: "Signing", link: "/docs/labs/catchcan/signing/" },
            { label: "Every config key", link: "/docs/labs/catchcan/config/" },
            { label: "Every command", link: "/docs/labs/catchcan/commands/" },
          ],
        },
        {
          label: "Snapset",
          collapsed: true,
          items: [
            { label: "Overview", link: "/docs/labs/snapset/" },
            { label: "Writing a test", link: "/docs/labs/snapset/tests/" },
            { label: "References and CI", link: "/docs/labs/snapset/references/" },
            { label: "The renderer on its own", link: "/docs/labs/snapset/renderer/" },
          ],
        },
        {
          label: "Countersink",
          collapsed: true,
          items: [
            { label: "Overview", link: "/docs/labs/countersink/" },
            { label: "Colors, fonts and icons", link: "/docs/labs/countersink/colors/" },
            { label: "Menus and the tray icon", link: "/docs/labs/countersink/menus/" },
            { label: "Notifications and media keys", link: "/docs/labs/countersink/notify/" },
            { label: "File picker and reopening", link: "/docs/labs/countersink/files/" },
          ],
        },
        {
          label: "Driftpin",
          collapsed: true,
          items: [
            { label: "Overview", link: "/docs/labs/driftpin/" },
            { label: "Tools, and when they ask", link: "/docs/labs/driftpin/tools/" },
            { label: "Switches and settings", link: "/docs/labs/driftpin/switches/" },
            { label: "Several apps, and the client", link: "/docs/labs/driftpin/apps/" },
          ],
        },
      ],
    },
    { label: "Work on Rivetsoft", items: [{ label: "Working on the code", link: "/docs/labs/contributing/" }] },
  ],
};

// Where the pages for people who write code were until the Labs docs (January 2027).
const movedToLabs = {
  "developers/": "labs/build/",
  "developers/anatomy/": "labs/build/anatomy/",
  "developers/components/": "labs/build/components/",
  "developers/icons/": "labs/build/icons/",
  "developers/crates/": "labs/build/crates/",
  "developers/releasing/": "labs/build/releasing/",
  "developers/rivet-command/": "labs/rivet-build/",
  "contributing/building-an-app/": "labs/build/step-by-step/",
  "plugins/sharing/": "labs/plugins/sharing/",
};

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
        ...Object.entries(movedToLabs).map(([from, to]) => [`${prefix}/docs/${from}`, `${prefix}/docs/${to}`]),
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
        PageTitle: "./src/components/DocsPageTitle.astro",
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
        { label: "Connect an AI app", link: "/docs/ai-tools/" },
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
        {
          label: "About Rivet",
          items: [
            { label: "Ethos", link: "/docs/contributing/ethos/" },
            { label: "Privacy", link: "/docs/privacy/" },
            { label: "Contributing", link: "/docs/contributing/" },
          ],
        },
        labsDocs,
      ],
    }),
    sitemap({
      i18n: {
        defaultLocale: "en",
        locales: { en: "en", ...Object.fromEntries(locales.map(({ path, code }) => [path, code])) },
      },
    }),
    i18nRouting,
    docsMarkdown({ summary: words.home.line }),
  ],
});
