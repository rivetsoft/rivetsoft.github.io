---
title: "Rivet Mixtape: the whole Rivet desktop on one USB stick"
description: "Rivet Mixtape is a live ISO based on CachyOS with Softcore, Rivet Shell and 13 Rivet apps. Boot it, try it, install it. Not a distro of its own."
date: 2026-12-19
author: ulinaaron
category: releases
keywords:
  - Rivet Mixtape
  - Rivet live ISO
  - CachyOS based ISO
  - try Rivet Shell
  - Softcore compositor
cover: ../../assets/screenshots/mixtape-live-desktop-wide.png
coverAlt: Rivet Mixtape's live session, with Rivet Shell's panel, clock, system widget and dock over the Dusk wallpaper
---

Until now, trying Rivet the whole way meant some homework: install a compositor, then Rivet Shell, then a login screen, then the apps, then get them talking to each other. [Rivet Mixtape](/docs/mixtape/) does the homework for you. It's one ISO, based on CachyOS, that you write to a USB stick or start in a virtual machine, and it boots straight into the Rivet desktop. Try the whole desktop. Commit to nothing.

Rivet Mixtape was created by [Luigi Maselli (grigio)](https://github.com/grigio), first as rivet-iso, and its source is in [rivetsoft/rivet-mixtape](https://github.com/rivetsoft/rivet-mixtape). The latest release is v0.1.6.

*Update, December 26, 2026: newer releases are out. The releases page has the latest.*

## What's on it

- **Softcore**, the compositor that keeps windows in columns on a strip you scroll through, with **Rivet Shell** on it: the panel, dock, launcher, quick settings and wallpaper.
- **Rivet Greeter**, the login screen.
- **A baker's dozen of Rivet apps:** Rivet Files, Rivet Edit, Rivet Terminal, Rivet Notes, Rivet FTP, Rivet Snip, Rivet Vice, Rivet Calendar, Rivet Color, Rivet Long Shot, Rivet Reader, Rivet Cinema and Rivet Fetch, with rivetctl and the `rivet` command. They're the apps that open your files, too.
- **Rivet's own look:** the Dusk wallpaper, the colors made from it and the Retro style. Pick another wallpaper and the colors follow it.
- **Firefox**, for the links you click in the Rivet apps.
- **The everyday stuff we didn't write ourselves:** fish as the shell, with Rivet Fetch saying hello in each new terminal, GParted for disks and USB drives, Bluetooth, printing, NetworkManager's connection editor for VPNs and trickier Wi-Fi, and fonts for emoji and for Chinese, Japanese and Korean.

## Why it makes Rivet easier

**One USB stick.** Download the ISO, write it to a stick, restart. It starts in the live session with nothing installed, and a restart puts everything back the way it was. Nothing touches your disk until you ask.

**No assembly.** Softcore starts Rivet Shell, Rivet Greeter is set up as the login screen, the apps are the defaults for what they open, and the look matches from the boot menu on. The wiring we'd otherwise send you to the docs for is already done.

**Install it when you like it.** Open **Install Rivet Mixtape**, first in the dock. It's CachyOS's own installer, Calamares, with CachyOS's pages for the language, keyboard, boot loader, disk and your account, and no page for picking a desktop, because the Rivet desktop is the desktop.

![The installer's first page, with its steps down the left side and Rivet Mixtape's lockup, opened from the dock](../../assets/screenshots/mixtape-installer-start-wide.png)

**Updates come with the system.** The installed system has Rivet's signed `[rivet]` repository added to pacman, so one `sudo pacman -Syu` updates CachyOS and the Rivet apps together. There's no Rivet Manager on it, because pacman does the whole job.

*Update, December 26, 2026: the installed desktop now comes with Rivet Manager as its updater. One pacman -Syu still does the same job.*

And a new ISO comes out within a day of a Rivet package on it changing, so the download stays current too.

![Rivet Terminal after sudo pacman -Syu on an installed Rivet Mixtape: CachyOS's repositories and rivet are all up to date](../../assets/screenshots/mixtape-installed-update-wide.png)

## What it isn't

Rivet Mixtape isn't meant to be a full distro. It's Rivet on top of CachyOS. The installer puts a plain CachyOS on your computer, with CachyOS's repositories, mirrors, kernel and name (the installed system calls itself CachyOS), and adds the Rivet desktop and Rivet's repository on top. A separate Rivet distro isn't planned right now.

The base system and the kernel are [CachyOS](https://cachyos.org/)'s, and the installer is CachyOS's build of [Calamares](https://calamares.io/). Rivet Mixtape is based on CachyOS, not a CachyOS release, and isn't made or endorsed by the CachyOS team.

If you'd rather keep the system you have, the Rivet apps install on their own too, with Rivet Manager, an AppImage or pacman on Arch ([installing the apps](/docs/getting-started/install/)).

## Before you download

- **It's early.** Softcore and Rivet Shell are pre-releases, so Rivet Mixtape is one too. The installer needs an internet connection, because it downloads CachyOS and the Rivet desktop as it installs: installing from the ISO alone isn't built yet.
- **It needs an x86_64 processor with AVX2**, because CachyOS builds its packages for x86-64-v3.
- **Turn Secure Boot off** to start it from a USB stick. The ISO's boot loader isn't signed for it.
- **It's about 1.6 GB.** GitHub shows each file's SHA-256 checksum on the release, so you can check yours.

## Get it

- **Download:** the `.iso` from the [latest release](https://github.com/rivetsoft/rivet-mixtape/releases/latest).
- **Try it live:** [in a virtual machine or from a USB stick](/docs/mixtape/live/), with the QEMU line, the GNOME Boxes steps and the `dd` command.
- **Install it:** [what the installer asks and what you get](/docs/mixtape/install/).
- **Keep it up to date:** [one command for CachyOS and Rivet](/docs/mixtape/updates/).
- **Everything else:** the [Rivet Mixtape docs](/docs/mixtape/), and its card on the [Desktop page](/desktop/) beside Softcore and Rivet Shell.

Bugs in the ISO or the installer go to [rivetsoft/rivet-mixtape](https://github.com/rivetsoft/rivet-mixtape/issues). Bugs in Softcore, Rivet Shell or an app go to [rivetsoft/apps](https://github.com/rivetsoft/apps/issues).
