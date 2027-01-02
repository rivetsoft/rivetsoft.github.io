# Rivetsoft

A small static site for [Rivetsoft](https://github.com/rivetsoft/apps), ulinaaron's family of Linux desktop apps.

The built site is served at [https://rivetsoft.org/](https://rivetsoft.org/). Astro's `base` is `/`.

Versions and downloads are read from the [GitHub Releases](https://github.com/rivetsoft/apps/releases) of `rivetsoft/apps` when the site is built. Drafts are skipped. The newest release for each app is kept, including pre-releases. Every app page's download block, the badges, and the install guide's links and commands come from that data; no page names a version. If the API is unreachable, the build uses `src/data/releases.fallback.json` and still succeeds. It holds only published releases, so it never links to a file that is not up.

`npm run releases:snapshot` replaces `releases.fallback.json` with the published releases on GitHub (it uses `GITHUB_TOKEN`, `GH_TOKEN` or `gh auth token` when there is one). `RIVET_RELEASES_API` points the build and the script at another address, for example an unreachable one to try the saved copy.

Rivet Files, Rivet FTP, Rivet Notes, Rivet Edit, Rivet Terminal, Rivet Color, Rivet Shell, Rivet Manager and Rivet Manager TUI, Rivet Snip, Rivet Vice, Rivet Calendar, and Rivet Fetch are on the site. The home page leads with the desktop (Rivet Shell and Softcore), then the apps in groups with a filter, then Rivet Manager as the installer. Facts come from the public repository. Screenshots are copied from `docs/screenshots`. The Notes, FTP, Edit, and Terminal pictures are recompressed RGB copies of those files.

The Burrow Bubble microsite is `burrow-bubble/` (`src/pages/burrow-bubble/`, `src/layouts/BurrowBubble.astro`): the site's header and footer, with its own menu under the header (`src/components/HubNav.astro`, pages in `src/data/burrow-bubble.ts`). What each app gains from Burrow Bubble is `src/data/burrow-bubble-works.ts`. Its pages are in Burrow Bubble's own Sheen colors: the layout wraps them in `data-product="burrow-bubble"`, and `src/styles/burrow-bubble-theme.css` sets the site's tokens to Sheen inside it, so the header, the footer and every other page keep Rivetsoft's. Burrow Bubble was called Rivet Cloud until December 2026; the old `/cloud/` and `/docs/cloud/` addresses redirect to the new ones. Riveting's page is `src/pages/riveting.astro`, outside `src/data/apps.ts` because Riveting is held back from release. Its Rivets are drawn in code (`src/rivets/art.ts`, shown with `src/components/Rivet.astro`, colored by `src/styles/rivets.css`): one set of poses in a few art directions, and `siteRivetStyle` picks the one the site uses. The page's feature pictures are scenes drawn the same way (`src/rivets/scenes.ts`), with the Rivets inside them. Both say Coming soon until they're released. The steps for setting up Burrow Bubble are in the docs (`src/content/docs/docs/burrow-bubble/`), not on the microsite.

The Plugins page (`/plugins/`) is the Marketplace: plugins for Rivet Shell and the apps, filtered by app, with a search box and a badge for each permission (`PERMISSIONS` in `src/data/plugin-model.ts`); `/plugins/?app=notes` opens on one app's. The ones that come with the shell are the folders of `apps/rivet-shell/data/plugins` in `rivetsoft/apps` (Disk Space), read when the site is built; `src/data/plugins.official.json` keeps a saved copy for when GitHub is unreachable. The listings are read from [`index.json`](https://github.com/rivetsoft/plugins/blob/main/index.json) in `rivetsoft/plugins` when the site is built (both lists in one file, each listing with the apps it's for; `RIVET_PLUGINS_INDEX` reads another), so a listing merged there shows on the next build. A listing is official when its homepage is its own folder in `rivetsoft/plugins` (`shell/plugins/ID`), the same rule as Rivet Shell's, and an app's plugin (`requires`) shows only when its app has a page on the site. Each shows the version of its newest release, leaving out what the index's `revoked` takes back for its list, with the same rules as Rivet Shell and the apps (`src/data/plugin-model.ts`). If the index is unreachable, the build uses `src/data/plugins.index.json`, a copy of it.

The docs are two sets in one Starlight site, with a switch between them under the header (`src/docs-sets.ts`, `src/components/DocsHeader.astro`):

- **Docs**, at `/docs/`: installing and using the apps and the desktop.
- **Labs docs**, at `/docs/labs/`: for people and AI that build stuff. Build a Rivetsoft app and Rivet Build, writing and sharing plugins, the libraries (Buckingbar, Catchcan, Snapset, Countersink, Driftpin), and working on Rivetsoft's own code.

A page that only someone writing code needs goes in the Labs docs; anything a person needs to use an app stays in the Docs. Each page shows only its own set's sidebar (`src/i18n/route.ts`; the Labs docs are the last group in `astro.config.mjs`), and search starts in the set that's open. The libraries' pages are only in English (`englishDocs` in `src/i18n/pages.ts`).

Some docs pages are written from our other repositories by `npm run developers:sync`, so they say what the repositories' own docs say: most of Build a Rivetsoft app, the library pages (from each library's README), the two Rivet Shell plugin pages (`apps/rivet-shell/PLUGINS.md`, split into what a person using plugins needs and what a person writing one needs) and Portals. Each starts as a template in `scripts/synced/`, at the page's own path, with the site's own words and `@include` lines; the script's header lists them. It copies the pictures to `src/assets/screenshots/developers/` and makes a dark picture with a `-light` twin follow the docs' theme. It reads GitHub at `main`, or `RIVET_APPS_REF=branch`, or checkouts with `RIVET_APPS=../apps` and `RIVET_LABS=` the folder that holds the libraries' checkouts. A library it can't read keeps the page it has. Run it when those files change and commit what it writes; `npm test` checks the pages are there. Don't edit the pages themselves.

## Resources and Assets

The header's Resources menu, the footer's Resources column and `/resources/` list Docs, Labs docs, Releases, Roadmap and Assets, from `src/data/resources.ts`.

The Assets page (`/assets/`) is `src/data/brand.ts`: the logo files in `public/brand/`, Burrow Bubble's mark and lockup masters in `public/brand/burrow-bubble/` (shown on its pages by `src/components/BurrowBubbleMark.astro`, with its colors in `src/styles/burrow-bubble-sheen.css`), the mascot art in `src/assets/mascot/`, the colors, the fonts, every app's icon in `public/`, each released app's card screenshot, and the social links. `/rivetsoft-assets.zip` is made from the same files at build time. To swap the logo, replace the SVGs in `public/brand/` under the same names, then run `npm run brand:png` (it needs Playwright's Chromium) and commit the PNGs it writes to `public/brand/png/`. Run it too after adding an app icon.

Apps held back from release (`held: true` in `src/data/apps.ts`) have no page or card, but a docs page under `src/content/docs/docs/SLUG/` shows in the docs sidebar and the Apps overview, marked Built from source.

## Accessibility

`npm run test:a11y` (after `npm run build`, with the same Chromium as the visual check) runs axe-core on one page of each template, in light and dark, at a desktop's width and a phone's, and checks the skip link, visible focus, the menus by keyboard and the reading settings. The daily full checks run it too.

The reading settings are `src/components/ReadingControls.astro`, with `src/a11y/apply.js` (applied before first paint, kept in `localStorage` as `rivet-reading`) and `src/styles/reading.css`. Write motion styles with `prefers-reduced-motion` as usual: `src/a11y/motion-postcss.mjs` makes the setting answer to them too. A script that moves things also checks for `data-a11y-motion` on `<html>`.

## What goes where

- **The site's own pages** (home, the app pages, Plugins, blog) are marketing: what each app is and does, with pictures. No how-tos, no key bindings, no commands or file paths.
- **The docs** (`src/content/docs`) are the how-tos: steps, keys, commands, settings and where files are kept.
- **Downloads and install steps** can be in both.



Node.js 22 or newer.

```sh
npm install
npm run dev
```

The dev server listens on port 43123.

```sh
npm run build
```

The build writes `dist/`. `npm run preview` serves that folder, also on port 43123.

### Checking a change

After `npm run build`, run `npm test` and `node scripts/check-links.mjs`, which CI runs on every pull request with the words check (`npm run copy:check`).

The browser checks (visual, layout, accessibility, contrast, language and BSD) take most of CI's time, so pull requests don't wait for them. `.github/workflows/full-checks.yml` runs them once a day on main, from the Actions tab (Run workflow), and on a pull request labeled `full-checks`, again on each push while the label stays. When the daily run fails it opens an issue, "Daily full checks fail on main", or comments on the one still open, and the next daily run that passes closes it. Run the ones your change touches by hand before you open the pull request, or add the label.

For anything that changes how a page looks, also run `npm run test:visual`. It needs Playwright's Chromium once (`npx playwright install chromium`). It compares the whole home page at 1440 and 390 pixels wide, in light and dark, with the saved screenshots in `test/visual/`. A gap between sections, a moved band or a clipped row fails it. It also checks that the footer fits its panel and the window on site and docs pages, from 360 to 1920 pixels wide. When it fails, `test/visual/out/` has the new shot and a diff with the changed pixels in red.

When the change was meant, save new baselines and commit them with the change:

```sh
npm run test:visual -- --update
```

The shots are kept at a quarter of their width, so text antialiasing doesn't count. Versions and dates are covered, so a new release doesn't fail it. A new app or a longer blurb does fail it, and that's a meant change: update the baselines. The baselines are made with Playwright's Chromium on Linux. Other systems draw fonts a little differently, so update them on Linux.

`npm run test:contrast` opens every built page in light and dark and measures each piece of text against the background behind it, against WCAG AA (4.5:1, or 3:1 for large text). It fails on pink text below AA: pink text and links use `--pink-text` from `src/styles/tokens.css` (#992f64 on light, #e07aab on dark), and the accent #d53f8c is only for fills, the logo and large type. It lists other pairings below AA without failing. `npm run test:contrast -- docs/ blog/` checks only those pages.

## Add an app

App entries live in `src/data/apps.ts`. A new app needs a `tagPrefixes` entry, for example `rivet-notes-v` for tags `rivet-notes-v0.1.0`. Rivet Files also accepts bare tags such as `v0.6.0`. The badge follows the newest matching release: a final release is Released, a pre-release is Alpha, and no release is "No release yet". Set `laterPhrase` for an idea that should stay "Maybe later" until a tag exists.

- Set `category` to one of `appCategories` to place it in a group of the home page's Apps section; its filter gets a chip for each group with an app in it.
- Set `held: true` to keep an app off the site (no page, card, menu entry or install guide line) until its first release with real screenshots.
- Set `nav` and an optional `navLabel` to show it in the header.
- A short page needs no template: `/your-slug/` shows the name, summary, and release.
- A long page is a component under `src/bodies/`, registered in `src/pages/[slug].astro`, with `template` set to that key.

The site rebuilds on every push to `main`, from Actions' Run workflow button, from a `repository_dispatch` of type `rivet-release`, and hourly. The build sends `GITHUB_TOKEN` to the GitHub API when Actions provides it.

Put screenshots in `src/assets/screenshots/` and show them with the `Screenshot` component (or `Shot`, for a figure with a caption). The build makes AVIF and WebP copies in a few widths, so a phone loads one about as wide as its screen; the link around a picture opens the original. In the docs, link a picture by its relative path, such as `../../../../assets/screenshots/icons-wide.png`. If you do not have a picture, do not draw a fake window. Say "Screenshot coming".

## Writing a blog post

A post is a Markdown file in `src/content/blog/`; its file name is its address (`shell.md` is `/blog/shell/`). Every post starts like this, and `npm test` fails if a post is missing its description, category, keywords or cover:

```yaml
---
title: "What a person would search for, then what's new"
shortTitle: X vs Y # optional, at most 40 characters: the post's name in the site footer, where the full title would read as a headline
description: One or two sentences, 50 to 160 characters, that answer the search. Shown in results and link previews.
date: 2026-11-28
author: ulinaaron
category: progress # progress, releases, guides, comparisons or behind-the-build (src/data/blog.ts)
keywords:
  - the searches this post answers, two to six of them
cover: ../../assets/screenshots/icons-wide.png # a real screenshot; also the picture in link previews
coverAlt: What the cover shows, using a keyword where it fits naturally
shareCover: false # optional: link previews show the site's picture instead, for a cover that shows an older look
---
```

Choose the keywords first, then use them where they fit naturally: in the title, the first paragraph, a heading or two, and the pictures' alt text. Never repeat one just to repeat it. Each category has its own page (`/blog/category/progress/`), and the blog's filter links to them. Link to `/releases/` for versions rather than naming one, unless the version is the news.

### Comparisons

Posts in Comparisons put a Rivet app beside other apps. They point out differences; they don't compete.

- **Facts, with links.** Every statement about another project is checked against its current docs, repository or source, with a link beside it. What can't be checked is left out.
- **Fair to the other app.** Say what each is built with, the choices behind it, where it fits, and plainly when the other app is the better pick. No put-downs, and no adjectives about the other app that its own docs wouldn't use.
- **Honest about Rivet.** Say what's alpha, what's missing and what's young.
- **No numbers without a method.** No speed or memory figures unless every app was measured in the same conditions, with the method in the post.
- **Their pictures stay theirs.** Use real screenshots of Rivet; link to the other projects' own screenshots instead of copying them.
- **A short title.** Give every comparison a `shortTitle` of the form "X vs Y", such as "Files vs Nautilus, Dolphin, Nemo": the names alone, no verbs or tagline. The site footer lists comparisons by it; the post keeps its full title. `npm test` checks it.
- **Dated.** Projects change. Say in the post how to report something out of date, and fix it when someone does.

## Releasing: what the site needs

Releases are made in `rivetsoft/apps`. `utilities/rivet-dev ship APP` pushes the tag, and a workflow builds the release as a draft. `utilities/rivet-dev live APP` publishes it and rebuilds this site with:

```sh
gh workflow run deploy.yml -R rivetsoft/rivetsoft.github.io
```

The hourly build is the backstop. Drafts are invisible to the build, so the site changes only once a release is published; until then it shows the previous release, or "No release yet", never a link to a missing file.

Nothing here needs changing for a release that keeps the usual shape:

- The tag is `vX.Y.Z` for Rivet Files and `rivet-<app>-vX.Y.Z` for every other app, matching a `tagPrefixes` entry in `src/data/apps.ts`. The pre-release flag sets the badge: Released or Alpha.
- The assets are `<dist>-X.Y.Z-x86_64-linux.tar.gz` (the portable build with `install.sh`, which Rivet Manager installs) and `<Title_With_Underscores>-X.Y.Z-x86_64.AppImage`, each with a `.sha256`. "Source code" links are GitHub's archives at the tag.
- The body is the changelog section, then an `### Install` block. It shows as the release notes.

After `rivet-dev live`, run `npm run releases:snapshot` and commit the result, so the saved copy is current. Never add a release to it by hand before it is published. A new app needs its entry in `src/data/apps.ts` (see Add an app) before its first release shows.
