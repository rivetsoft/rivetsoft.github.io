---
title: What Rivetsoft is
description: A small Linux desktop shell, and apps that also run on their own.
---

Rivetsoft makes a Linux desktop shell, a compositor, and apps for files, notes, code, the terminal, screenshots, video and more. Each one also runs on its own. Built for fun, held together with rivets.

The shell and the apps are written in Rust and drawn with [egui](https://github.com/emilk/egui). There is no GTK or Qt. They share menus, toolbars, Preferences, and Quick Actions (`Ctrl+Shift+P`). Colors, fonts, and icons follow the desktop. The shell runs [matugen](https://github.com/InioX/matugen) on the wallpaper, and the apps follow those colors while they are open.

The source is [rivetsoft/apps](https://github.com/rivetsoft/apps), under MIT or Apache-2.0.

## Get started

Download the Rivet Manager AppImage, make it executable, and run it. Rivet Manager then installs the apps. The steps are on the [install page](/docs/getting-started/install/#get-started). On Arch, pacman can install the apps from [Rivetsoft's repository](/docs/getting-started/install/#get-started) instead.

To try the whole desktop before installing anything, [start Rivet Mixtape](/docs/mixtape/live/) from a USB stick or a virtual machine. It installs too, as CachyOS with the Rivetsoft desktop.

## Pieces

- **Rivet Shell** is the Wayland desktop: panel, dock, launcher, widgets, wallpaper.
- **Softcore** is the compositor: windows in columns on a strip you scroll through. Rivet Shell runs on it, or on niri, Hyprland or Sway.
- **Rivet Manager** installs and updates the shell and the apps from GitHub releases, and **rivetctl** does the same in the terminal.
- **Rivet Files**, **FTP**, **Notes**, **Edit**, **Terminal**, **Color**, **Snip**, **Vice**, **Calendar**, **Reader**, **Long Shot** and **Cinema** are the apps, and **Rivet Fetch** (`rivetfetch`) is a system summary for the terminal. **Rivet Icons** and **Rivet Cursors** bring Rivetsoft's icons and pointers to other desktops.
- **Rivet Greeter** is the login screen for greetd, in the wallpaper and colors you chose last.
- **[Rivet Mixtape](/docs/mixtape/)** is the whole desktop on one disc, based on CachyOS: try it live, then install it.

[Every app](/apps/) has its own page, with the ones still coming.
