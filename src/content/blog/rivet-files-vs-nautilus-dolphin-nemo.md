---
title: "Rivet Files vs Nautilus, Dolphin and Nemo: four Linux file managers side by side"
shortTitle: Files vs Nautilus, Dolphin, Nemo
description: How Rivet Files, GNOME Files (Nautilus), KDE's Dolphin and Cinnamon's Nemo differ in toolkit, design and fit, and when each Linux file manager is the better pick.
date: 2026-11-28
author: ulinaaron
category: comparisons
keywords:
  - Linux file manager
  - Rivet Files vs Dolphin
  - Nautilus alternative
  - Nemo file manager
  - Rust file manager
cover: ../../assets/screenshots/icons-wide.png
coverAlt: Rivet Files, a Linux file manager written in Rust, showing a home folder in icon view
---

This isn't a contest. Linux has several good file managers, and each one was made for a different place. Here is how Rivet Files compares with three of the best known: GNOME Files (Nautilus), KDE's Dolphin and Cinnamon's Nemo. What each is built with, the choices behind it, and when one of the others is the better pick for you.

Every fact about the other three comes from their own pages and source, linked as we go. If something here is out of date, [open an issue](https://github.com/rivetsoft/rivetsoft.github.io/issues) and we'll fix it.

## At a glance

| | Built with | License | Made for |
| --- | --- | --- | --- |
| **Rivet Files** | Rust and egui, no GTK or Qt | MIT or Apache-2.0 | Any desktop, and the Rivet desktop |
| **GNOME Files** | GTK 4 and libadwaita ([meson.build](https://gitlab.gnome.org/GNOME/nautilus/-/raw/main/meson.build)) | GPL-3.0-or-later | GNOME ([apps.gnome.org](https://apps.gnome.org/Nautilus/)) |
| **Dolphin** | Qt 6 and KDE Frameworks 6, in C++ ([CMakeLists.txt](https://invent.kde.org/system/dolphin/-/raw/master/CMakeLists.txt)) | Free licenses, file by file ([LICENSES](https://invent.kde.org/system/dolphin/-/tree/master/LICENSES)) | KDE Plasma ([apps.kde.org](https://apps.kde.org/dolphin/)) |
| **Nemo** | GTK 3, in C ([meson.build](https://raw.githubusercontent.com/linuxmint/nemo/master/meson.build)) | GPL-2.0-or-later ([COPYING](https://raw.githubusercontent.com/linuxmint/nemo/master/COPYING)) | Cinnamon and Linux Mint ([README](https://github.com/linuxmint/nemo#readme)) |

## Rivet Files

Rivet Files is the stable app of the Rivet family: a Linux file manager written in Rust and drawn with egui, with no GTK or Qt. It belongs to no single desktop. It runs on GNOME, KDE or anything else, and on the Rivet desktop it shares its look, its quick panel and its file picker with the other Rivet apps.

- **Minimal or packed.** Start with a short toolbar, or turn on the menu bar, tabs, split view, a status bar and the Peek panel. Zen mode hides everything but the files.
- **Follows your colors.** It takes the desktop's colors from matugen, Noctalia, Dux Shell or the GTK theme, and changes with the wallpaper while it's open.
- **Keyboard first.** Quick Open (`Ctrl+P`) for folders, Quick Actions for every command, and optional Vim keys.
- **Four views**, including Miller columns, plus filters, Bulk Rename, Peek previews with video and code, and Custom Actions in the right-click menu.
- **It can be every app's file picker**, as the Open and Save window, through the desktop portal.
- **Packaged** as an AppImage, a Flatpak and a package in Rivet's pacman repository, beside the archive Rivet Manager installs.

Where it's younger than the others: its words are English only for now.

*Update, December 26, 2026: Rivet Files now comes in Spanish, German, French, Brazilian Portuguese, Japanese and Simplified Chinese too, in machine-drafted translations.*

*Update, January 1, 2027: Rivet Files no longer makes a Flatpak. It now has Fedora packages, beside the AppImage and Rivetsoft's pacman repository.*

and it has had far fewer years of use. The [Rivet Files docs](/docs/files/) cover the rest.

## GNOME Files (Nautilus)

[GNOME Files](https://apps.gnome.org/Nautilus/) is the default file manager of the GNOME desktop. It's built with GTK 4 and libadwaita, and its look and behavior follow the GNOME design team, which approves changes to them ([README](https://gitlab.gnome.org/GNOME/nautilus/-/blob/main/README.md)). It has three views (Icon Grid, Icon List and Tree List), search through GNOME's LocalSearch indexer, and an extension API for C and Python ([README](https://gitlab.gnome.org/GNOME/nautilus/-/blob/main/README.md)). Its words are translated through the GNOME Translation Project.

**The better pick when** you use GNOME. It looks and behaves like every other GNOME app, its search uses GNOME's own indexer, and it's maintained alongside the desktop it belongs to. Rivet Files fits better if you want more layout choices, Vim keys or colors that follow a wallpaper, but on a stock GNOME desktop, GNOME Files is the natural choice.

## Dolphin

[Dolphin](https://apps.kde.org/dolphin/) is KDE's file manager, built with Qt 6 and KDE Frameworks 6. It has tabs and split view, grid, detailed and tree views, quick actions and custom actions in the right-click menu, and a terminal panel that runs commands in the folder you're looking at. Plugins add Git and Nextcloud support, and it shows files from cloud services and other computers as if they were local ([apps.kde.org](https://apps.kde.org/dolphin/)). Its handbook covers batch renaming, comparing files and searching inside them ([Dolphin handbook](https://docs.kde.org/stable_kf6/en/dolphin/dolphin/index.html)).

**The better pick when** you use KDE Plasma, want a terminal inside the file manager, or work with many kinds of remote places and cloud services. Dolphin and Rivet Files share a lot in spirit (split view, configurable everything), but Dolphin has a terminal panel and shows cloud services, which Rivet Files doesn't, and it fits a Plasma desktop the way Rivet Files fits a Rivet one.

## Nemo

[Nemo](https://github.com/linuxmint/nemo) is the file manager of the Cinnamon desktop and Linux Mint. It started in 2012 as a fork of Nautilus 3.4, kept the features that later versions of Nautilus dropped, such as desktop icons and the compact view, and is written in C on GTK 3 ([README](https://github.com/linuxmint/nemo#readme)). Nemo also draws the icons on the Cinnamon desktop, and since Cinnamon 6.0 you can add Actions to it from Cinnamon's Spices.

**The better pick when** you use Cinnamon or Linux Mint: it's the desktop's own file manager and it manages the desktop icons. If you like a classic, familiar layout, Open in Terminal and Open as Root were on its very first feature list.

## In short

- **On GNOME**, GNOME Files. **On Plasma**, Dolphin. **On Cinnamon or Mint**, Nemo. Each is part of its desktop, and that counts for a lot.
- **Rivet Files** fits a desktop that isn't any of those, such as niri, Hyprland or Sway with a shell of their own, or anyone who wants one file manager that looks at home anywhere, follows the wallpaper's colors, and goes from minimal to every panel imaginable.

Try it from [its page](/files/), or see every version on the [releases page](/releases/). Rivet Files runs fine beside any of the others, so there's no harm in having two.
