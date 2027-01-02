---
title: What Rivetsoft is
description: A Linux desktop you sign in to, and apps that run on the desktop you already have.
---

Rivetsoft is a Linux desktop environment: a compositor, a shell, a login screen, a keyring and apps, made to work as one. The core pieces also run on their own, in other desktops. Built for fun, held together with rivets.

The shell and the apps are written in Rust and drawn with [egui](https://github.com/emilk/egui). There is no GTK or Qt. They share menus, toolbars, Preferences, and Quick Actions (`Ctrl+Shift+P`). Colors, fonts, and icons follow the desktop. The shell runs [matugen](https://github.com/InioX/matugen) on the wallpaper, and the apps follow those colors while they are open.

The source is [rivetsoft/apps](https://github.com/rivetsoft/apps), under MIT or Apache-2.0.

## Two ways in

### The whole desktop

For the full experience, [install Rivetsoft](/docs/desktop/install/) from your distribution's packages on Arch, Fedora, Debian, Ubuntu or openSUSE, and pick Rivetsoft on your login screen. To try it first, [start Rivet Mixtape](/docs/mixtape/live/) from a USB stick or a virtual machine.

### Just the apps

[Rivet Manager](/docs/manager/) is the easiest way. Download its AppImage, run it, and install the apps you want on the desktop you already have. The steps are on [Install apps](/docs/apps/install/#get-started).

## Pieces

- **Softcore** is the compositor: windows in columns on a strip you scroll through.
- **Rivet Shell** is the panel, dock, launcher, widgets and wallpaper. It runs on Softcore, and on niri, Hyprland or Sway.
- **Rivet Greeter** is the login screen for greetd, in the wallpaper and colors you chose last.
- **Rivet Lockbox** is the keyring, which keeps the passwords apps save.
- **Rivet Files**, **FTP**, **Notes**, **Edit**, **Terminal**, **Color**, **Snip**, **Vice**, **Calendar**, **Reader**, **Long Shot** and **Cinema** are apps, and **Rivet Fetch** (`rivetfetch`) is a system summary for the terminal. **Rivet Icons** and **Rivet Cursors** bring Rivetsoft's icons and pointers to other desktops, and **[Rivet Build](/docs/developers/rivet-command/)** (`rivet-build`) is for making apps of your own.
- **Rivet Manager** installs and updates apps, and **Rivet Manager TUI** does the same in the terminal.
- **[Rivet Mixtape](/docs/mixtape/)** is the whole desktop on one disc, based on CachyOS: try it live, then install it.

Rivetsoft's apps have [pages of their own](/apps/), along with the ones still coming.
