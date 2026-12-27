---
title: Rivet Shell
description: A Wayland desktop shell with a panel, dock, launcher, and wallpaper.
---

Rivet Shell is a Wayland shell. It draws a panel (you can have more than one), quick settings, notifications, an on-screen display, a dock, a launcher, widgets, the HUD, an overview, a lock screen, and the wallpaper.

![Rivet Shell: the panel, widgets and dock over a wallpaper](../../../../assets/screenshots/shell-wide.jpg)

The launcher also evaluates a sum. Widgets include a clock, CPU, memory, and battery. Notifications stay out of the way when mako or dunst is already running.

It talks to the compositor with the layer-shell protocol. That covers Softcore, niri, Hyprland, Sway, mango, river, labwc, Wayfire, and COSMIC. GNOME is not one of them. Under Softcore, `spawn=rivet-shell` in its settings starts the shell, and its default keys already open the launcher and the rest.

## Get it

Rivet Shell is an alpha: its releases are pre-releases. Install it with Rivet Manager or `rivetctl install shell`, download the AppImage or the archive from the [releases page](/releases/?app=shell), or on Arch install `rivet-shell` from [Rivet's repository](/docs/getting-started/install/). [Shell or standalone](/docs/getting-started/on-your-own/) has the line that starts it with your compositor. To try it on Softcore without installing anything, [start Rivet Mixtape](/docs/mixtape/live/), the live ISO.

To build it from source, run this from the top of a checkout of [Rivet's apps repository](https://github.com/rivetsoft/apps). It builds a release, puts it in `~/.local/bin` with the plugins that come with it, and adds Rivet Shell Settings to the app launcher:

```sh
utilities/rivet-dev install shell
```

A build run from the `target` folder doesn't add a launcher entry or a service.

### On FreeBSD

Rivet Shell runs on FreeBSD 15 too, as an alpha. Download the file ending in -x86_64-freebsd.tar.gz from its release, or follow [the FreeBSD steps](/docs/getting-started/install/#freebsd). It needs a compositor with layer-shell (Sway and niri both have FreeBSD packages) and a few packages of its own:

```sh
sudo pkg install wayland libxkbcommon unix-selfauth-helper
```

The lock screen checks your password through unix-selfauth-helper; without it, there's no Lock. The Wi-Fi and Bluetooth controls need NetworkManager and BlueZ, and locking before the computer sleeps needs logind, so those don't show on FreeBSD.

## Commands

```sh
rivet-shell                        # start it in this Wayland session
rivet-shell settings               # the Settings window
rivet-shell colors PICTURE         # the desktop's colors from a picture, with matugen
rivet-shell palette                # the built-in palettes; palette NAME uses one, palette none stops
rivet-shell plugin list            # also available, install NAME, remove NAME
rivet-shell ai                     # AI plan usage, as the panel's AI item reads it
rivet-shell lock                   # lock the screen; lock --preview shows it without locking
rivet-shell greeter                # the login screen for greetd (see Rivet Greeter)
rivet-shell --install-desktop-entry
rivet-shell --install-service      # start it with your session; --remove-service takes it out
```

`rivet-shell msg COMMAND` tells the running shell what to do. Bind keys to the ones you use: Softcore's default keys already use several.

| Command | What it does |
| --- | --- |
| `launcher` | Opens or closes the launcher |
| `hud`, `hud edit` | Opens or closes the HUD, or arranges it |
| `widgets edit` | Arranges the desktop's widgets |
| `overview` | Opens or closes the overview |
| `control-center` | Quick settings |
| `notifications` | The notifications |
| `calendar`, `power`, `network`, `bluetooth`, `sound`, `media`, `weather`, `ai` | Opens or closes that popup |
| `app-menu` | The App Menu item's first menu, with the keyboard in it |
| `clipboard` | The [clipboard history](/docs/shell/clipboard/); `clipboard N` copies the Nth copy again, `clipboard clear` clears the ones not pinned |
| `volume up`, `down`, `mute`, or a number | The volume |
| `mic mute` | Mutes or unmutes the microphone |
| `brightness up`, `down`, or a number | The screen's brightness |
| `media play-pause`, `next`, `previous`, `raise` | The player in Now Playing; `raise` brings its window forward |
| `dnd`, `night-light`, `keep-awake` | Turns that on or off |
| `subpanel NAME` | Opens or closes that sub panel; add `open`, `close` or `stay` |
| `wallpaper next`, `previous`, `random`, or a picture's path | The wallpaper, from the wallpaper folder |
| `lock`, `unlock` | Locks or unlocks the screen |
| `settings` | The Settings window |
| `reload` | Reads the settings file again |
| `quit` | Stops the shell |

## Lock screen and idle

As the computer sits untouched, the shell dims the screen, locks it, turns the screens off and suspends, each after its own time in Settings, Idle & Lock. Out of the box that's 4 minutes to dim, 5 to lock and 10 to turn the screens off; suspend is off. An app keeping the screen awake, Keep Awake, or music or a video playing holds them off.

It also locks before the computer sleeps, and on `loginctl lock-session` or `rivet-shell msg lock`. The lock screen checks your password with PAM, or on FreeBSD through unix-selfauth-helper. On the Idle & Lock page you choose its layout, whether it shows the date, your picture and name, the battery and what's playing, how much it darkens the wallpaper, and a message such as who to call if the computer is found. Try It (or `rivet-shell lock --preview`) shows it without locking anything.

To use another locker, choose Lock with, Another Program and give its command (hyprlock or swaylock is filled in when it's installed). Rivet Greeter shows the same lock screen at login.

## Overview

The overview is a dashboard you can arrange, with tabs for media, the calendar, quick settings, the weather and the wallpaper. Turn it on for the clock on Settings' Desktop page, or in the clock's options, and a click on the clock opens it. `rivet-shell msg overview` opens it from a key. The Desktop page also holds the HUD, which moved there from Widgets.

## Wallpaper and icons

Settings, Wallpaper picks the picture, and the shell shows it on every screen and makes the desktop's colors from it. The wallpaper item, added on the Panels page, shows the pictures in your wallpaper folder, with previous, random and next.

Dynamic icons, on the Appearance page, put your apps' icons on matching tiles, with folders, the trash and file types drawn to match, all in your colors. They become the icon theme for GTK, Qt and Rivet apps, and are drawn again when the wallpaper, accent or style changes. Pick the tile's shape, finish and color, how apps are drawn and how folders look; each follows the style until you choose. On another desktop, [Rivet Icons](/docs/icons/) draws the same theme.

## Style

Settings, Appearance, Style picks Modern, Retro, Glass or Aged Beige for the shell and the Rivet apps. Retro draws ink outlines and hard shadows, as on this site, and has Calm and Loud. Glass shows the desktop through the windows, blurred. Aged Beige is a nod to late-90s desktops: warm beige windows, beveled buttons that press in, sunken fields and title bars that fade from deep blue to teal, with a charcoal dark version. Each style shapes the panel and dock too, not only their colors. The choice is kept in `~/.config/rivet/look` (`style=retro`, `glass` or `beige`, and `retro=loud` for Loud), which running apps follow straight away. Each app can keep its own style in its Preferences. Pop-ups set to Spring, under Light and motion on the same page, come in Soft, Medium or Bouncy; Medium is the default. [Desktop colors](/docs/colors/) covers the colors.

## Files

| Path | What |
| --- | --- |
| `~/.config/rivet-shell/settings` | Every setting, as `key=value` lines. Settings writes it, and the shell reads it again when it changes |
| `~/.config/rivet/look` | The desktop's style: Modern, Retro, Glass or Aged Beige |
| `~/.config/rivet-shell/ai.env` | Keys for the AI item's providers |
| `~/.local/state/rivet-shell/crash.log` | What went wrong, when the shell stopped |

## What it needs

If a tool is missing, that control simply does not show. The list includes `wpctl`, `pactl` (the Sound popup and page), `brightnessctl`, `nmcli`, `bluetoothctl`, `powerprofilesctl`, `loginctl`, and `systemctl`. Music and video need only a player that speaks MPRIS. Night Light needs no tool: on a compositor that lets programs set the screens' colors (wlr-gamma-control), Softcore among them, the shell tints them itself, from the Displays page. While another night light program such as wlsunset or gammastep runs, the shell leaves the screens to it.

On FreeBSD, the battery comes from ACPI, the network from the system's interfaces, the volume from the base system's `mixer` when `wpctl` isn't installed, and brightness from backlight(4). Suspend, Restart and Shut Down show for members of the `operator` group.

## Plugins

A plugin adds an item to a panel and entries to the launcher. Disk Space and the Start Menu come with the shell, and the Notes, FTP, Edit, Calendar, Color and 1Password plugins install from Get Plugins. Each one is turned on from Settings' Plugins page. Other people can share theirs. [Plugins and hooks](/docs/shell/plugins/) covers installing one, writing one, and running your own commands on the shell's events.

The shell sits still when you do: while nothing on screen changes, it uses no CPU and no GPU. It paints with Rivet's own software renderer (`rivet_kit::soft`) into shared memory, and paints again only when something moves: the clock each minute, a status, a hover.

Panels, the launcher, widgets, the HUD and colors for other apps don't have pages of their own yet. The [Shell README](https://github.com/rivetsoft/apps/blob/main/apps/rivet-shell/README.md) and its [changelog](https://github.com/rivetsoft/apps/blob/main/apps/rivet-shell/CHANGELOG.md) have the full list.
