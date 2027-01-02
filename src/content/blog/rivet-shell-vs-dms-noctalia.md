---
title: "Rivet Shell vs DankMaterialShell and Noctalia: three Wayland desktop shells for niri and Hyprland"
shortTitle: Shell vs DMS, Noctalia
description: How Rivet Shell, DankMaterialShell and Noctalia differ in toolkit, compositors, theming and plugins, and when each Wayland shell is the better pick.
date: 2026-11-28
author: ulinaaron
category: comparisons
keywords:
  - Wayland desktop shell
  - Rivet Shell vs Noctalia
  - DankMaterialShell alternative
  - niri shell
  - Hyprland bar and dock
  - matugen theming
cover: ../../assets/screenshots/shell-wide.jpg
coverAlt: Rivet Shell, a Wayland desktop shell, with its panel, desktop widgets and dock over a sunset wallpaper
---

If you run niri, Hyprland or Sway, you pick your own panel, dock, launcher and notifications. Desktop shells bundle all of those into one program. Rivet Shell is one of them, and two of the best known are DankMaterialShell and Noctalia. This post compares the three Wayland desktop shells: what each is built with, where it runs, how it does colors and plugins, and when one of the others is the better pick.

It isn't a contest, and every fact about the other two comes from their own repositories and docs, linked as we go. If something has changed, [open an issue](https://github.com/rivetsoft/rivetsoft.github.io/issues) and we'll fix it. Their screenshots are on their own sites: [DMS](https://duxlabs.dev) and [Noctalia](https://noctalia.dev).

**Two names changed lately.** DankMaterialShell is now called Dux Modular Shell, still DMS for short, and its repository moved to [duxlabs-dev/dux-shell](https://github.com/duxlabs-dev/dux-shell). Noctalia 5 is a rewrite: the earlier Noctalia Shell 4 was built on Quickshell, and version 5 isn't ([install notes](https://docs.noctalia.dev/noctalia/getting-started/installation/)).

## At a glance

| | Built with | License | Compositors it's made for |
| --- | --- | --- | --- |
| **Rivet Shell** | Rust and egui, drawn in software, no GTK or Qt | MIT or Apache-2.0 | Any with layer-shell; workspaces and dock dots on Softcore, niri, Hyprland and Sway |
| **DMS** | Quickshell (QML) and Go ([repository](https://github.com/duxlabs-dev/dux-shell)) | MIT | niri, Hyprland, Sway, MangoWC, labwc and Miracle WM, others with fewer features ([compositors](https://duxlabs.dev/docs/dms/compositors)) |
| **Noctalia** | C++ on Wayland and OpenGL ES, no Qt or GTK ([scope](https://github.com/noctalia-dev/noctalia/blob/main/SCOPE.md)) | MIT | niri, Hyprland, Sway, Scroll, Mango, labwc, dwl and others with layer-shell ([README](https://github.com/noctalia-dev/noctalia#readme)) |

## Rivet Shell

![Rivet Shell's Clipboard popup over the desktop, with the panel, a clock widget and the dock](../../assets/shell/clipboard.jpg)

Rivet Shell is the desktop shell of the Rivet family, written in Rust. Each part is a layer surface drawn with egui by Rivet's own software renderer, so it needs no GPU, and it redraws only when something changes. It's an **alpha**: its releases are pre-releases.

- **What's in it:** as many panels as you like, sub panels that roll out of another panel, a dock, a launcher, quick settings, notifications, a password prompt for apps that need administrator rights, clipboard history, an on-screen display, desktop widgets, a lock screen and the wallpaper, with a Settings window.
- **Colors:** pick a wallpaper and the shell runs matugen on it. Every Rivet app follows those colors live, and with qt6ct so do Qt apps. You can also choose a built-in palette, or a light or dark style and an accent.
- **Plugins:** a plugin is a separate program in any language that talks to the shell in lines of JSON, so one that crashes can't take the shell down. Shared plugins are listed in a registry file anyone can add to by pull request. See [Writing a Rivet Shell plugin](/docs/labs/plugins/shell/).
- **With the apps:** Rivet Notes, FTP, Edit, Calendar and Color have plugins of their own, and the apps all share the shell's look. Under Softcore, Settings also edits the compositor's settings.

Where it's younger: fewer people use it, it has no shared plugins yet, and you start it from your compositor's settings yourself. [The Rivet Shell docs](/docs/shell/) cover setup.

## DankMaterialShell (Dux Modular Shell)

[DMS](https://github.com/duxlabs-dev/dux-shell) describes itself as a complete desktop shell that replaces waybar, swaylock, swayidle, mako, fuzzel and a polkit agent. Its interface is QML on Quickshell, with a Go backend and a `dms` command line ([README](https://github.com/duxlabs-dev/dux-shell#readme)).

- **What's in it:** a launcher that also finds files, emoji and windows, a control center, a notification center, system monitoring with a process list, media controls, calendar sync, weather, clipboard history with picture previews, a lock screen and idle settings ([README](https://github.com/duxlabs-dev/dux-shell#readme)). Version 2.1 added video wallpapers ([docs](https://duxlabs.dev/docs/dms/installation)).
- **Colors:** wallpaper colors through matugen and its own 16-color palette for terminals, with themes for GTK, Qt, terminals and editors ([application themes](https://duxlabs.dev/docs/dms/application-themes)).
- **Plugins:** QML plugins of several kinds (bar widgets, control center widgets, launchers, desktop widgets and more), with a registry at [plugins.duxlabs.dev](https://plugins.duxlabs.dev/) and a lock file that pins each plugin to a commit ([plugins](https://duxlabs.dev/docs/dms/plugins-overview)).
- **Setup:** a one-line installer, the official Arch repository, Fedora COPR, repositories for Debian, Ubuntu and openSUSE, and a NixOS flake ([installation](https://duxlabs.dev/docs/dms/installation)). It ships ready-made settings for each compositor it supports ([compositors](https://duxlabs.dev/docs/dms/compositors)).
- **Family:** a greetd login screen, a calendar and a file manager, Dux Files ([README](https://github.com/duxlabs-dev/dux-shell#readme)).

**The better pick when** you want a mature shell that installs in one step from your distribution's packages, with a plugin registry to browse and a settings window. It's also further along than Rivet Shell on system monitoring and the launcher.

## Noctalia

[Noctalia](https://github.com/noctalia-dev/noctalia) 5 is a native Wayland desktop shell in C++, drawn with OpenGL ES, with no Qt or GTK. Its settings are TOML files that apply as you save them ([scope](https://github.com/noctalia-dev/noctalia/blob/main/SCOPE.md)).

- **What's in it:** bars with many widgets, a dock, a launcher, a control center, notifications, the wallpaper, a lock screen, session actions, clipboard history, on-screen displays, a tray and desktop widgets ([scope](https://github.com/noctalia-dev/noctalia/blob/main/SCOPE.md)).
- **Colors:** a built-in, community or custom palette, or colors from the wallpaper with its own generator. Templates carry the colors to other apps, such as GTK and Qt apps and terminals ([theming](https://docs.noctalia.dev/noctalia/theming/)).
- **Plugins:** scripts in Luau with a manifest, from the official and community plugin repositories or your own ([plugins](https://docs.noctalia.dev/noctalia/plugins/)). Its homepage counts 393 plugins ([noctalia.dev](https://noctalia.dev)).
- **Setup:** packages in Arch, Fedora, openSUSE, NixOS, Debian and Ubuntu, and more ([installation](https://docs.noctalia.dev/noctalia/getting-started/installation/)).
- **Family:** a compositor, Umbriel, a file manager, Luciole, and a login screen ([noctalia.dev](https://noctalia.dev)).

**The better pick when** you want the biggest choice of plugins, a shell packaged by many distributions, and a large community to ask. If you'd like your shell native and GPU-drawn with no toolkit underneath, Noctalia 5 is that too.

## Resource use

We haven't measured the three side by side under the same conditions, so there are no numbers here. When we do, the method will be in the post.

## In short

- **DMS** and **Noctalia** are the more mature choices, with more plugins, more distribution packages and more people using them. If you want a shell that's ready today, start with one of them.
- **Rivet Shell** fits if you use the Rivet apps, or want one look across the shell and your apps, plugins in any language, and a shell written in Rust. It runs on the same compositors, and it's still early.

All three run on niri and Hyprland, so trying another is a line in your compositor's settings. Stop one before starting the next, or you'll get two panels.
