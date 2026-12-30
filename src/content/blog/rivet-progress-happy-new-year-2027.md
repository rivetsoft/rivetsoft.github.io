---
title: "Happy new year from Rivetsoft: a desktop learning to stand on its own"
description: "Week of December 28: 15 apps updated, screen recording, and work toward a desktop that leans on no other, with apps that still get along with yours."
date: 2026-12-31
author: ulinaaron
category: progress
keywords:
  - Rivetsoft
  - Rivet Shell
  - Softcore
  - Rivet Snip screen recording
  - Linux desktop
cover: ../../assets/shell/desktop.jpg
coverAlt: Rivet Shell's panel, clock and dock over a pink sunset wallpaper
---

Happy new year from Rivetsoft. Our resolution: borrow less from other desktops, and stay a good neighbor to all of them. Unlike most resolutions, this one started before January.

## Standing on our own

The Rivetsoft desktop is Softcore and Rivet Shell together, and more of it is our own every week. A look through the code in December found these pieces already are: notifications, the tray, the password prompt for system tasks, clipboard history, idle and lock, night light and the on-screen keyboard.

In progress, with no dates and no promises:

- Our own portal dialogs for Open With, printing, permissions and more, so the desktop doesn't need a GTK portal.
- Our own password keyring, meant to unlock when you sign in.
- More of Rivet Shell's Settings: an Inputs section, and Date & Time, Region & Language and Users pages. The aim is simple settings that just work, while the config file stays yours to edit.

## Still plays well with others

Standing on our own doesn't mean moving out. Rivetsoft's everyday apps, from Rivet Files to Rivet Notes, are each released on their own and run on GNOME, KDE Plasma and other desktops. Rivet Shell runs on Wayland compositors with layer-shell, such as Softcore, niri, Hyprland and Sway. GNOME isn't one of them. Put Softcore and Rivet Shell together and you have the whole desktop. Take one app, and it fits in wherever you already are.

## Fresh out of the box

On December 25 we shipped new versions of 15 apps in one round, among them Rivet Shell 0.14.0, Softcore 0.10.0, Rivet Files 0.16.0, Rivet Manager 0.11.0 and rivetctl 0.9.0. The [releases page](/releases/) has every one.

Rivet Snip 0.6.0 now records the screen: the whole screen, one window or a region you drag, with the microphone, the computer's sound or both, as MP4 or WebM. Once it's saved, trim the start and end, including the part where you went looking for the right window.

![Rivet Snip asking what to record and with which sound, then trimming the saved recording's start and end](../../assets/screenshots/rivet-snip-record-wide.png)

## In the next release

Merged, and on its way:

- In Rivet Shell's Settings, the Modern style shows each page's symbol in white on a small tile in your accent's colors, and Glass puts it in a see-through circle. Desktop, Printers and Accessibility now draw their icons with the same line as the rest.
- Settings' Plugins page is calmer: each plugin's own settings fold away until you open them.
- Get Plugins shows each plugin's cover, and keeps it for a week so it still shows offline.
- Rivet Notes' journal blocks are out of alpha. They're still off until you turn them on.
- Update checks read one signed list of releases, so they no longer count against GitHub's hourly limit.
- With several displays, Softcore gives each one its own frame timing, so a game or video on one isn't held back by an idle one. Plugging displays in and out is handled better, and an updated Smithay brings fixes against misbehaving apps.
- The launcher, menus, panels, lock screen and login screen show your style from the first frame, with no blink of dark first.

## Around the place

- The [Marketplace](/plugins/) is live, with a cover for each plugin.

![The Start Menu plugin's cover: Rivet Shell's Start Menu, with its search box and pinned apps](../../assets/plugins/start-menu.png)

- When we mean the whole thing, we now say Rivetsoft. Each app keeps its name, and the apps' repository is Rivetsoft Apps.
- Our GitHub organization has a profile page, and the brand book is out in its second edition.

Here's to a new year with fewer dependencies. Follow along on X, Bluesky and YouTube, and we'll see you in it.
