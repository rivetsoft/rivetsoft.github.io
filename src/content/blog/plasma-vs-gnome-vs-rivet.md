---
title: "Plasma vs GNOME vs Rivet: floating windows, an overview, or a strip that scrolls"
shortTitle: Rivetsoft vs Plasma, GNOME
description: "KDE Plasma 6.8 vs GNOME 51: windows, looks, apps, settings and maturity, and where Rivet, a young desktop with a scrolling compositor, comes in."
date: 2026-12-19
author: ulinaaron
category: comparisons
keywords:
  - KDE Plasma vs GNOME
  - Plasma 6.8
  - GNOME 51
  - Linux desktop environment
  - scrolling compositor
  - Rivet desktop
cover: ../../assets/softcore/strip.jpg
coverAlt: The Rivet desktop on Softcore, a scrolling compositor, with Rivet Files, Rivet Terminal over Rivet Notes, and Rivet Edit in columns that run off both edges of the screen
---

Picking a Linux desktop mostly comes down to two names, KDE Plasma and GNOME, and they're both very good at being a desktop. This post compares the two as they are in December 2026, adds Rivet, the desktop we make, and says who each one suits. Spoiler: for most people it isn't us yet, and we'll say why.

It isn't a contest, and every fact about Plasma and GNOME comes from their own sites and release notes, linked as we go and checked on the date above. Both move quickly, so if something here is out of date, [open an issue](https://github.com/rivetsoft/rivetsoft.github.io/issues) and we'll fix it. Their screenshots are on their own pages: [Plasma 6.8](https://kde.org/announcements/plasma/6/6.8.0/) and [GNOME 51](https://release.gnome.org/51/).

**What "Rivet" means here.** The whole Rivet desktop, as it comes on [Rivet Mixtape](/docs/mixtape/): Softcore, the compositor, with Rivet Shell on top (panel, dock, launcher, quick settings, notifications, widgets, lock screen) and the Rivet apps. Rivet Shell isn't a shell for GNOME or Plasma: it runs on Softcore, niri, Hyprland and Sway. The apps are another story, and run on Plasma and GNOME too.

## At a glance

| | Latest release | Windows | Status |
| --- | --- | --- | --- |
| **KDE Plasma** | 6.8 on [October 14, 2026](https://kde.org/announcements/plasma/6/6.8.0/), bugfix 6.8.4 on [December 1](https://kde.org/announcements/plasma/6/6.8.4/) | Floating, with snapping and tile layouts | Stable; 6.6 is supported until about February 2029 ([schedule](https://community.kde.org/Schedules/Plasma_6)) |
| **GNOME** | 51 on [September 16, 2026](https://release.gnome.org/51/), bugfix 51.2 in [November](https://release.gnome.org/calendar/) | Floating, with an overview of windows and workspaces | Stable; a new version each March and September |
| **Rivet** | Each part on its own schedule ([releases](/releases/)) | Columns on a strip that scrolls, or floating | Softcore and Rivet Shell are alpha; eight apps are stable |

## Windows: floating, the overview, or a strip

This is the biggest difference between the three, and the one you'll notice in the first five minutes.

**Plasma** works the way most people expect a desktop to: windows float, you drag them by their title bars, and a taskbar along the bottom lists them. Drag a window to an edge and it snaps there. Since Plasma 5.27 it also has a tiling system with layouts you draw yourself ([5.27](https://kde.org/announcements/plasma/5/5.27.0/)). If you want more, KWin scripts add it: [Krohnkite](https://store.kde.org/p/2144146) tiles windows automatically, and [Karousel](https://github.com/peterfajdiga/karousel) scrolls them in columns.

**GNOME** is built around the Activities overview. Press the Super key and every window on the workspace shows as a live thumbnail, with the dash of apps and a search box you can start typing into ([GNOME Help](https://help.gnome.org/users/gnome-help/stable/shell-introduction.html.en)). Workspaces come as you need them ([gnome.org](https://www.gnome.org/)). Windows float and snap to halves of the screen. Extensions go further: [PaperWM](https://extensions.gnome.org/extension/6099/paperwm/) brings scrolling columns to GNOME, though its newest approved version on extensions.gnome.org lists GNOME 45 to 50 as we write this, not 51.

**Softcore** puts each workspace's windows in columns on a strip that runs off both sides of the screen, and you scroll through them. A new window never shrinks the others; it adds a column. Columns can hold several windows or show them as tabs, a workspace can scroll up and down instead, and any window can float. If the strip isn't for you, any workspace, display or the whole desktop can float its windows like Plasma or GNOME, with snapping to halves and quarters. An overview draws every workspace at half size for when you lose track of them all. If you know [niri](https://github.com/YaLTeR/niri), Softcore will be familiar: the same idea of columns on a strip, and many actions with the same names. It's written from scratch.

![The Softcore overview, with two workspaces of Rivet apps drawn at half size over the wallpaper](../../assets/softcore/overview.jpg)

**The better pick when:** Plasma, if you want windows to behave the way they have for decades. GNOME, if you like one key that shows everything and a desktop that stays out of the way. Softcore, if you keep a lot of windows open and would rather scroll to them than stack them.

## The look, and your wallpaper

**Plasma** has color schemes, global themes, and plenty more in the KDE Store ([Plasma](https://kde.org/plasma-desktop/)). It can take the accent color from your wallpaper, a feature since Plasma 5.25 ([5.25](https://kde.org/announcements/plasma/5/5.25.0/)), and since 6.5 it can switch between light and dark themes by the time of day ([6.5](https://kde.org/announcements/plasma/6/6.5.0/)). Plasma 6.8 has a beta of Union, a new theming system meant to style KDE's Qt Quick and Qt Widgets apps from one source ([6.8](https://kde.org/announcements/plasma/6/6.8.0/)).

**GNOME** keeps it simpler: a light or dark style and, since GNOME 47, an accent color picked from a set in the Appearance settings, which the system and apps use ([GNOME 47](https://release.gnome.org/47/)).

**Rivet** goes all in on the wallpaper. Pick one in Rivet Shell's Settings and, with [matugen](https://github.com/InioX/matugen) installed (Rivet Mixtape has it), it runs on the new wallpaper: the panels, the dock, Softcore's borders and every open Rivet app change colors on the spot, with no restart. Qt apps can follow too, through qt6ct. If you'd rather not, there are built-in palettes (Nord, Dracula, Gruvbox, Catppuccin and more) or a plain light or dark style with an accent. Every part comes in three styles: Modern; Retro, with outlines and hard shadows; and Glass, which shows what's behind it, blurred.

*Update, December 26, 2026: there are four styles now. Aged Beige joined Modern, Retro and Glass.*

![Rivet Shell's Settings on the Appearance page, with a preview of the colors and a choice between the Modern and Retro styles](../../assets/shell/settings-appearance.jpg)

## Apps, and how alike they are

**Plasma** comes with KDE's apps: Dolphin for files, Kate for text, Konsole for the terminal, Spectacle for screenshots, Discover for software, and big ones like Krita, Kdenlive and digiKam ([Plasma](https://kde.org/plasma-desktop/), [6.8](https://kde.org/announcements/plasma/6/6.8.0/)). They're built with Qt 6 and KDE Frameworks ([schedule](https://community.kde.org/Schedules/Plasma_6)). There are a lot of them, and they have options for nearly everything.

**GNOME** has its core apps, from Files and Web to Maps, Calendar and Software, and GNOME Circle, a program for apps from other developers built for the GNOME platform ([apps.gnome.org](https://apps.gnome.org/), [GNOME Circle](https://circle.gnome.org/)). They're built with GTK 4 and libadwaita ([GNOME 49](https://release.gnome.org/49/)) and follow one design system, so once you know one, the others are familiar ([gnome.org](https://www.gnome.org/)).

**Rivet** has a set of its own, written in Rust with egui, and made to look and work alike: the same colors, fonts, menus, Preferences layout and keyboard shortcuts everywhere. Stable today: [Rivet Files](/files/), [Rivet Edit](/edit/), [Rivet Terminal](/terminal/), [Rivet Notes](/notes/), [Rivet Reader](/reader/), [Rivet Greeter](/greeter/), [Rivet Manager](/manager/) and [rivetctl](/rivetctl/). Alpha: [Rivet FTP](/ftp/), [Rivet Snip](/snip/), [Rivet Vice](/vice/), [Rivet Calendar](/calendar/), [Rivet Color](/color/), [Rivet Long Shot](/longshot/), [Rivet Cinema](/cinema/) and [Rivet Fetch](/fetch/). A few more, like Rivet Mail, Rivet Contacts and Rivet Bookmarks, are built but held back from release.

There are far fewer of them than either of the others has. There's no web browser, office suite or app store of ours (Rivet Mixtape ships Firefox, and an installed one has CachyOS's package installer for the rest), Rivet FTP doesn't speak FTP or FTPS yet, and you'll still use plenty of apps that aren't Rivet's.

*Update, December 26, 2026: Rivet FTP has spoken FTP and FTPS since 0.7.0.*

**You don't have to pick.** Each Rivet app is released on its own and runs on Plasma or GNOME too. There they keep Rivet's look rather than turning into a KDE or GNOME app, and if something like matugen writes your wallpaper's colors, they follow those.

## Customizing

**Plasma** is the one to beat. Move and resize panels, add new ones, put widgets anywhere, and download themes, widgets and extensions from the KDE Store right in System Settings ([Plasma](https://kde.org/plasma-desktop/)).

**GNOME** is designed "to stay out of your way" ([GNOME Help](https://help.gnome.org/users/gnome-help/stable/shell-introduction.html.en)), so it has fewer switches of its own. Most changes come from extensions at [extensions.gnome.org](https://extensions.gnome.org/), and each extension lists the GNOME versions it works with, so check that list after an upgrade.

**Rivet** sits in between. Rivet Shell has as many panels as you like, sub panels that roll out of another panel, desktop widgets, a HUD, and plugins, which are programs in any language that talk to the shell in lines of JSON ([plugins](/docs/labs/plugins/shell/)). Softcore is one settings file of plain `key=value` lines, with chords, window rules and a panel of every binding. Your setup exports to one file you can bring to another computer. The list of shared plugins is short next to the KDE Store or GNOME's extensions.

## Settings

**Plasma's System Settings** covers the lot: hardware, software, keyboard, printers, languages, themes, fonts and networks ([Plasma](https://kde.org/plasma-desktop/)).

**GNOME Settings** is smaller and tidier, and GNOME 51 added auto-rotation, turning the touchpad off when a mouse is plugged in, and a new fingerprint setup ([GNOME 51](https://release.gnome.org/51/)).

**Rivet Shell's Settings** has pages for the wallpaper and colors, panels, dock, widgets, the launcher, notifications, the lock screen, displays, sound, Wi-Fi, Bluetooth, VPN, default apps, online accounts and plugins, and under Softcore, its keys, keyboard layout and touchpad. Changes apply right away. It isn't a full settings app yet: there are no pages for printers, adding users, language and region, date and time, or accessibility. Your distribution's own tools do those.

*Update, December 26, 2026: Rivet Shell 0.14 added Printers and Accessibility pages. The others are still your distribution's job.*

## Maturity and stability

**Plasma** 6.8 came out on KDE's 30th birthday ([6.8](https://kde.org/announcements/plasma/6/6.8.0/)). Plasma 6 has been out since February 2024, with three feature releases a year and a long-term release, 6.6, kept up until about February 2029 ([schedule](https://community.kde.org/Schedules/Plasma_6)). Plasma 6.8 retires X11 sessions for Wayland, and apps that still need X11 run through XWayland. Plasma 6.9 is planned for February 23, 2027. Fedora KDE, Kubuntu, openSUSE and KDE neon ship it ([distributions](https://kde.org/distributions/)).

**GNOME** 1.0 came out in 1999, and a new version has come every March and September for years ([calendar](https://release.gnome.org/calendar/)). GNOME 52 is planned for March 17, 2027. It's the default on Fedora Workstation, Ubuntu, Debian, Red Hat Enterprise Linux and more ([Get GNOME](https://www.gnome.org/getting-gnome/)).

**Rivet** is young. Softcore and Rivet Shell are alpha, and their releases are pre-releases. Touchscreens, pens, multi-finger gestures, input methods and computers with more than one GPU aren't checked yet on Softcore ([Softcore docs](/docs/softcore/)). No distribution ships Rivet by default. You can run it from [Rivet Mixtape](/docs/mixtape/), a live ISO that installs CachyOS with the Rivet desktop, which is a pre-release too and needs an internet connection to install. Mixtape is based on CachyOS, not a CachyOS release, and isn't made or endorsed by the CachyOS team. On Arch Linux, Rivet's own pacman repository has it, and Rivet Manager installs it elsewhere ([install](/docs/apps/install/)). Far fewer people use it than either of the others, so there are fewer answers waiting for you online.

*Update, January 1, 2027: the Rivetsoft desktop now has packages for Fedora, Debian, Ubuntu and openSUSE too ([install Rivetsoft](/docs/desktop/install/)).*

![Rivet Mixtape's live session: Rivet Shell's panel, clock, system widget and dock over the Dusk wallpaper](../../assets/screenshots/mixtape-live-desktop-wide.png)

## Resource use

We haven't measured the three side by side under the same conditions, so there are no numbers here. When we do, the method will be in the post. What each says about itself: Plasma 6.8 loads faster and uses less memory than before ([6.8](https://kde.org/announcements/plasma/6/6.8.0/)), GNOME 51 reworked how frames are scheduled so animations stay smooth under load ([GNOME 51](https://release.gnome.org/51/)), and Rivet Shell is drawn in software and redraws only when something on screen changes, so it sits nearly idle while nothing does ([Rivet Shell](/shell/)).

## Who each one is for

- **Plasma** is for people who want every option and windows that behave the traditional way, with a huge set of apps and a long-term release if you'd rather not chase upgrades.
- **GNOME** is for people who want a calm desktop with good defaults and an overview a key away, and apps that all follow one design. It's the default on many distributions, so it's often already there.
- **Rivet** is for people who like scrolling columns, want the desktop and its apps dressed in their wallpaper's colors, and don't mind an alpha. It's missing pieces the big two have had for years, settings pages and a wide app library among them.

## In short

Plasma and GNOME are the mature, safe picks, and between them they cover nearly everyone. Rivet is a younger, smaller desktop with a different idea of windows and a set of apps that all match. If you want to try it without leaving the desktop you have, start with one Rivet app on Plasma or GNOME. If you want the whole thing, [Rivet Mixtape](/docs/mixtape/) runs live from a USB stick, so trying it costs an evening, not your current setup.
