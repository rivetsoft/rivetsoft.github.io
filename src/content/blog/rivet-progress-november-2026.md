---
title: "Rivet progress, November 2026: Softcore 0.1.0, screen readers and three new apps"
description: Ten days of the Rivet Linux desktop. Softcore's first release, screen reader support in every app, clipboard history, Qt colors, and three new apps on the way.
date: 2026-11-28
author: Aaron Mazade
category: progress
keywords:
  - Rivet Linux desktop
  - Softcore Wayland compositor
  - Rust desktop apps
  - Linux screen reader accessibility
  - Rivet Shell clipboard history
cover: ../../assets/softcore/strip.jpg
coverAlt: Softcore, the Rivet Wayland compositor, with Rivet Files, Rivet Terminal over Rivet Notes, and Rivet Edit in three scrolling columns
---

The last post said Rivet had a shell. Ten days later the Rivet Linux desktop has a compositor too, every app talks to screen readers, and three more apps are waiting in the wings. Rivet, the mascot, would like it noted that he did none of the work. The robots did, under the guise of human direction.

Here's what landed, roughly in order of how much noise it made.

## Softcore 0.1.0, the first release

[Softcore](/softcore/) is Rivet's own Wayland compositor: windows sit in columns on a strip that runs off both sides of the screen, and you scroll through them. It works the way niri does, so niri's actions and `niri msg` carry over, and it is written from scratch in Rust on Smithay.

Its first release, 0.1.0, came out on November 27 as a **pre-release**. It has run on its author's computer and not many others yet, so keep another session to log in to. It already has workspaces per display, tabs, floating windows, scratchpads, the overview, chords, rules, built-in screen sharing and screenshots that open in Rivet Snip.

![Softcore's overview, with two workspaces drawn at half size over the wallpaper](../../assets/softcore/overview.jpg)

Since then, on the main branch and coming in the next release:

- **Desktop portals.** Apps follow the desktop's dark or light, accent and contrast (GTK, libadwaita, Qt, Firefox and Electron included). An app's screenshot button gets Softcore's own chooser. Color pickers can pick from the screen. A video in a background window keeps the screen awake. Apps' global shortcuts, like push to talk, work in any window. And apps can set the wallpaper through Rivet Shell, after you allow it.
- **Floating workspaces.** Any workspace, display or the whole desktop can float its windows like most desktops do. Drag a window to an edge to fill half the screen, to a corner for a quarter, or to the top for all of it.
- **Title bars, if you want them**, in the Rivet colors, with buttons to float, maximize and close.
- **A login screen host.** `softcore --greeter` runs one program, such as Rivet Greeter, for greetd.

The [Softcore docs](/docs/softcore/) cover all of it, and [What isn't built yet](/docs/softcore/status/) is the honest list.

## Rivet Shell: clipboard history and a floating switch

Rivet Shell keeps the text and pictures you copy now. Add the Clipboard item to a panel, type `@clip` in the launcher, or bind a key. Pin the ones you want to keep. Passwords your password manager marks as secret are never kept, and the history is forgotten when the shell ends unless you ask it to remember.

![Rivet Shell's Clipboard popup: copies of text and a picture, newest first under a pinned one](../../assets/shell/clipboard.jpg)

Under Softcore, quick settings has a Floating Windows switch for the workspace you're on. [Clipboard history](/docs/shell/clipboard/) has the details. Rivet Shell is still an **alpha**: its releases are pre-releases.

## Every app works with a screen reader

This was the big one. Every Rivet app, and Rivet Shell's panels, dock, launcher and pop-ups, now tells screen readers like Orca what its controls are. Most of Rivet is drawn by hand, so each control had to be given a role, a name and its state, one by one, in every app.

- **Tab shows where you are**, with a ring in the accent around the control that has the keyboard.
- **Shift+F10 opens the right-click menu** of whatever has the keyboard, in every app.
- **High contrast and reduced motion** in the desktop's settings make edges and secondary text stronger, and stop the animations.

There's more to do here (see what's next), but a Linux desktop you can't use without a mouse and eyes isn't finished.

## Qt apps in Rivet's colors

With qt6ct installed, Qt apps such as KDE apps and Ladybird take the same colors as Rivet's apps and change with the wallpaper. It's on by default, on the Applications page in Rivet Shell's Settings. [How colors work](/docs/colors/) explains which apps follow what.

## Releases, four rounds of them

Since the last post there have been four rounds of releases, the latest on November 27. **Stable** now: Rivet Files, Rivet Notes, Rivet Edit and Rivet Terminal. **Alpha**, with pre-releases: Rivet FTP, Rivet Shell, Rivet Welcome, Rivet Snip, Rivet Vice, Rivet Calendar, Rivet Color, Rivet Fetch and Softcore. Shell, Snip, Vice, Calendar, Color and Fetch had their very first releases in this stretch.

Every version, with its notes and downloads, is on the [releases page](/releases/).

## The Edge channel

Want tomorrow's Rivet today? Every night, each app that changed is built from the newest code. In the next Rivet Welcome, choose Stable, Alpha or Edge under Versions in Settings; Edge installs those nightly builds and shows which commit and day each one is from. Going back to Stable puts the releases back. Edge is exactly as stable as it sounds.

## Coming soon

These are written, on the main branch, and held back from release until they're ready. You can build any of them from source today.

- **[Rivet Long Shot](https://github.com/rivetsoft/apps/tree/main/apps/rivet-longshot)**, a picture viewer that steps through a folder in the order Rivet Files shows it, with zoom, lossless turning, slideshows and camera details.
- **[Rivet Reader](https://github.com/rivetsoft/apps/tree/main/apps/rivet-reader)**, for PDFs and comic books, with thumbnails, the outline, search and dark pages.
- **[Rivet Cinema](https://github.com/rivetsoft/apps/tree/main/apps/rivet-cinema)**, a video and music player on libmpv, with a queue, previews on the seek bar, subtitles, and every file resumed where you left it.

![Rivet Long Shot with a photo of a lake and its camera details](../../assets/screenshots/rivet-longshot-wide.png)

![Rivet Reader reading a field guide, with the page thumbnails beside it](../../assets/screenshots/rivet-reader-wide.png)

![Rivet Cinema showing a video with its controls and the seek bar](../../assets/screenshots/rivet-cinema-wide.png)

Two more are held back too:

- **[Rivet Greeter](https://github.com/rivetsoft/apps/tree/main/apps/rivet-greeter)**, a login screen for greetd that looks like Rivet Shell's lock screen, over each person's own wallpaper and colors. It's the login screen moved out of Rivet Shell into a program of its own.
- **[rivetctl](https://github.com/rivetsoft/apps/tree/main/apps/rivetctl)**, Rivet Welcome for the terminal: install, update, remove and switch channels from a full-screen list or plain commands.

![rivetctl's list of the Rivet apps in Rivet Terminal](../../assets/screenshots/rivetctl-wide.png)

## A new coat of paint for this website

The site got a new homepage that leads with the desktop (Rivet Shell and Softcore), then the apps in groups with a filter. The header has an Apps menu and a Desktop menu, and on phones the menu scrolls on its own. And there is now one [releases page](/releases/) for every version of everything, with filters by app, channel and category that live in the address, so a filtered list can be shared.

![The Rivetsoft homepage: the logo, the tagline and a picture of the Rivet desktop with the mascot](../../assets/blog/site-home.jpg)

![The releases page filtered to Graphics and media, with the app, channel and category filters](../../assets/blog/site-releases.jpg)

## Want to help?

There's a new [Contributing](/docs/contributing/) section in the docs: how to set up, find your way around the code and send a change. [The Rivet ethos](/docs/contributing/ethos/) says what Rivet is built on, and [Building a Rivet app](/docs/contributing/building-an-app/) walks through adding a new app, from the first folder to its first release.

## What's next

- **Accessibility follow-ups**, starting with the gaps in [the accessibility notes](https://github.com/rivetsoft/apps/blob/main/docs/accessibility.md#what-accesskit-doesnt-carry-yet), such as folding sections whose open or closed state a screen reader can't say yet.
- **Rivet Welcome to stable**, so the installer stops being the youngest thing on your computer.
- **Releasing the coming soon apps**: Long Shot, Reader and Cinema, then Greeter and rivetctl, each when it's ready.

No dates. It's done when it's done, and Rivet certainly doesn't care.
