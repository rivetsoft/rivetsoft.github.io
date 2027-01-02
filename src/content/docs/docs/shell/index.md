---
title: Rivet Shell
description: A Wayland desktop shell with a panel, dock, launcher, and wallpaper.
---

Rivet Shell is a Wayland shell. It draws a panel (you can have more than one), quick settings, notifications, an on-screen display, a dock, a launcher, a Start Menu, widgets, the HUD, an overview, an on-screen keyboard, a lock screen, and the wallpaper.

![Rivet Shell: the panel, widgets and dock over a wallpaper](../../../../assets/screenshots/shell-wide.jpg)

The launcher also finds your files and works out sums. Widgets include a clock, CPU, memory, and battery. Notifications stay out of the way when mako or dunst is already running.

It talks to the compositor with the layer-shell protocol. That covers Softcore, niri, Hyprland, Sway, mango, river-classic, labwc and Wayfire. COSMIC should work too, but hasn't been checked yet. GNOME doesn't support layer-shell. Under Softcore, `spawn=rivet-shell` in its settings starts the shell, and its default keys already open the launcher and the rest.

## Get it

Rivet Shell is an alpha: its releases are pre-releases. The [Rivetsoft desktop](/docs/desktop/install/) brings it. On another desktop, install it with `rivet-tui install shell`, download the AppImage or the archive from the [releases page](/releases/?app=shell), or on Arch install `rivet-shell` from [Rivetsoft's repository](/docs/apps/install/). [On other desktops](/docs/elsewhere/#rivet-shell) has the line that starts it with your compositor, and [Rivet Shell on other compositors](/docs/elsewhere/compositors/) has the rest of the setup. To try it on Softcore without installing anything, [start Rivet Mixtape](/docs/mixtape/live/), the live ISO.

To build it from source, run this from the top of a checkout of the [Rivetsoft Apps repository](https://github.com/rivetsoft/apps). It builds a release, puts it in `~/.local/bin` with the plugins that come with it, and adds Rivet Shell Settings to the app launcher:

```sh
utilities/rivet-dev install shell
```

A build run from the `target` folder doesn't add a launcher entry or a service.

### On FreeBSD

Rivet Shell runs on FreeBSD 15 too, as an alpha. Download the file ending in -x86_64-freebsd.tar.gz from its release, or follow [the FreeBSD steps](/docs/apps/install/#freebsd). It needs a compositor with layer-shell (Sway and niri both have FreeBSD packages) and a few packages of its own:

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
| `overview`, `overview edit` | Opens or closes the overview, or arranges it |
| `control-center` | Quick settings |
| `notifications` | The notifications |
| `calendar`, `power`, `network`, `bluetooth`, `sound`, `battery`, `media`, `weather`, `ai` | Opens or closes that popup |
| `plugin ID` | Opens or closes a plugin's popup; add `open`, `close` or `toggle` |
| `softcore` | The Softcore item's popup, on Softcore |
| `app-menu` | The App Menu item's first menu, with the keyboard in it |
| `clipboard` | The [clipboard history](/docs/shell/clipboard/); `clipboard N` copies the Nth copy again, `clipboard clear` clears the ones not pinned |
| `volume up`, `down`, `mute`, or a number | The volume. `mute` switches the sound off or back on; add `on` or `off` to say which |
| `mic mute` | Mutes or unmutes the microphone |
| `brightness up`, `down`, or a number | The screen's brightness |
| `media play-pause`, `next`, `previous`, `raise` | The player in Now Playing; `raise` brings its window forward |
| `dnd`, `night-light`, `keep-awake` | Turns that on or off; add `on` or `off` to say which |
| `subpanel NAME` | Opens or closes that sub panel; add `open`, `close` or `stay` |
| `wallpaper next`, `previous`, `random`, or a picture's path | The wallpaper, from the wallpaper folder; `wallpaper` alone opens the wallpaper item's popup |
| `osk`, `osk show`, `osk hide` | The on-screen keyboard; `osk type TEXT` types the text |
| `zoom in`, `out`, `off`, `toggle` | Zooms the screen: Softcore's magnifier, or Hyprland's zoom. Does nothing on other compositors |
| `reindex` | Builds the launcher's file index again |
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

## Start Menu

The Start Menu is for anyone who'd rather click than type. Turn it on from Settings' Plugins page and its button goes at the start of the panel.

![The Start Menu, opened from the start of the panel: a search box, pinned apps, recent files and the power buttons](../../../../assets/shell/start-menu.jpg)

It has a search box you type into right away, your pinned apps in a grid (drag to reorder, right-click to pin or unpin), All Apps by category or A to Z, your recent files, your name and picture, and Lock, Suspend, Log Out, Restart and Shut Down. On Softcore it can open when you tap Super on its own. It works from the keyboard and with a screen reader.

## Power menu

On a new setup, the power menu opens as a dialog in the middle of the screen, with your picture and name, a line about what each action does, and a letter key for each. Restart and Shut Down count down from 30 seconds, so you can take back a slip, and Log Out asks first. The list and the row are still there under the Power item's settings.

![The power dialog in the middle of the screen: your picture and name beside Lock, Suspend, Log Out, Restart and Shut Down, each with a line and a letter key](../../../../assets/shell/power-dialog.jpg)

## Files in the launcher

Type a few words in the launcher and the files in Documents, Desktop, Downloads and your Rivet Notes vaults that have them in their name or their text show under Files, with the words around the match. Enter opens one, and Ctrl+Enter or its right-click menu shows it in the file manager.

It reads plain text, Markdown, code, OpenDocument and Office files, and PDFs when Rivet Reader's PDF engine is installed. Hidden folders, anything a `.gitignore` leaves out, and keys, keyrings and browser profiles are never read, and nothing it reads leaves the computer.

The index is built in the background at the lowest priority, waits while the computer runs on its battery or is busy, and stays under 256 MB. The Files card on Settings' Launcher page has the switch, folders to add or leave out, and Rebuild Index.

## Accessibility

Settings' Accessibility page has High contrast, a text size for Rivetsoft's apps (up to twice the size) and Reduce motion. Running apps change at once. With high contrast on, backgrounds are plain black or white and the accent is darkened or lightened until it reads against them, in every style.

![Settings' Accessibility page, with High contrast, Text size, Reduce motion and the on-screen keyboard](../../../../assets/shell/settings-accessibility.jpg)

### On-screen keyboard

Turn the on-screen keyboard on from the Accessibility page. It types into whatever window has the keyboard, with the keys of your own layout, Shift and Caps Lock, a symbols page with the function keys, arrows, and Ctrl, Alt, Super and AltGr that hold for the next key. A held key repeats.

![The on-screen keyboard docked along the bottom of the screen](../../../../assets/shell/osk.jpg)

It comes up when a text field is ready for typing, where the compositor says so, and from the Keyboard panel item, `rivet-shell msg osk` or Mod+Alt+K on Softcore. It docks along the bottom or floats where you drag it, in five sizes. With dwell typing, rest the pointer on a key and it types, with no button to press. It works with the pointer for now; touch comes in a later release.

## Network, Bluetooth and VPN

Settings has a page for each. Network lists wired connections and the Wi-Fi networks to join or forget.

![Settings' Network page, with a wired connection and Wi-Fi networks to join, forget or set up in Details](../../../../assets/shell/settings-network.jpg)

- **Details**, on a wired or saved Wi-Fi connection, sets IPv4 and IPv6 to automatic or manual addresses, DNS servers, the proxy, whether it connects automatically and whether it's metered.
- **Join Another Network** joins a hidden network or a WPA2 or WPA3 Enterprise one (PEAP, TTLS, or TLS with a certificate).
- **Share** shows a saved network as a QR code for a phone, and **Hotspot** shares this computer's connection over Wi-Fi.
- **VPN**: Import a File adds a WireGuard `.conf` or, with NetworkManager's OpenVPN plugin installed, an OpenVPN `.ovpn`, and Forget removes a connection.
- **Bluetooth** pairs devices that show a code to compare, ask for one to be typed, or have a PIN. Devices show their battery, and Details has Connect automatically, a headset's sound profile and Send a File.

## Printers

Settings' Printers page shows each printer's state and queue. Pause or cancel jobs, set the default, print a test page, and add or remove printers. It works with CUPS.

![Settings' Printers page, with two printers, a queue and buttons to pause, cancel and print a test page](../../../../assets/shell/settings-printers.jpg)

## On Softcore

Under Softcore, Settings has a Softcore page too. Its Session card chooses whether your windows reopen when you log in: ask first, always, or off. Its Keys cards change Softcore's keys: press Change and then the new keys. Settings says when Softcore already uses them, and Reset puts back the ones Softcore starts with.

## Wallpaper and icons

Settings, Wallpaper picks the picture, and the shell shows it on every screen and makes the desktop's colors from it. The wallpaper item, added on the Panels page, shows the pictures in your wallpaper folder, with previous, random and next.

Dynamic icons, on the Appearance page, put your apps' icons on matching tiles, with folders, the trash and file types drawn to match, all in your colors. They become the icon theme for GTK, Qt and Rivetsoft's apps, and are drawn again when the wallpaper, accent or style changes. Pick the tile's shape, finish and color, how apps are drawn and how folders look; each follows the style until you choose. On another desktop, [Rivet Icons](/docs/icons/) draws the same theme.

## Style

Settings, Appearance, Style picks Modern, Retro, Glass or Aged Beige for the shell and Rivetsoft's apps. Retro draws ink outlines and hard shadows, as on this site, and has Calm and Loud. Glass shows the desktop through the windows, blurred. Aged Beige is a nod to late-90s desktops: warm beige windows, beveled buttons that press in, sunken fields and title bars that fade from deep blue to teal, with a charcoal dark version. Each style shapes the panel and dock too, not only their colors. The choice is kept in `~/.config/rivet/look` (`style=retro`, `glass` or `beige`, and `retro=loud` for Loud), which running apps follow straight away. Each app can keep its own style in its Preferences. Pop-ups set to Spring, under Light and motion on the same page, come in Soft, Medium or Bouncy; Medium is the default. [Desktop colors](/docs/colors/) covers the colors.

## Files

| Path | What |
| --- | --- |
| `~/.config/rivet-shell/settings` | Every setting, as `key=value` lines. Settings writes it, and the shell reads it again when it changes |
| `~/.config/rivet/look` | The desktop's style: Modern, Retro, Glass or Aged Beige |
| `~/.config/rivet-shell/ai.env` | Keys for the AI item's providers |
| `~/.local/state/rivet-shell/crash.log` | What went wrong, when the shell stopped |

## AI tools

AI assistants can use Rivet Shell to see the volume, brightness, network, battery and what's playing, and read your notifications. They can change the volume, brightness and wallpaper, control what's playing, turn Do Not Disturb, Night Light and Keep Awake on or off, and lock the screen. The command is `rivet-shell mcp`, a tool server that speaks MCP over standard input and output. With Ask first on, which is the default, your AI app asks you before a change, and before it reads notifications, which can show sign-in codes.

`rivet-shell mcp --all` also offers the tools of your other Rivetsoft apps that have them. The AI Tools page in Settings has a switch for each tool and for Ask first, and it copies the lines your AI app's settings need. [Connect an AI app](/docs/ai-tools/) has the setup.

## What it needs

If a tool is missing, that control simply does not show. The list includes `wpctl`, `pactl` (the Sound popup and page), `nmcli` (the Network page too), `bluetoothctl` (the Bluetooth page too), `powerprofilesctl`, `loginctl`, and `systemctl`. Brightness needs no extra tool; where a screen's brightness can't be changed, the slider is hidden. The Printers page works with CUPS. Music and video need only a player that speaks MPRIS. Night Light needs no tool: on a compositor that lets programs set the screens' colors (wlr-gamma-control), Softcore among them, the shell tints them itself, from the Displays page. While another night light program such as wlsunset or gammastep runs, the shell leaves the screens to it.

On FreeBSD, the battery comes from ACPI, the network from the system's interfaces, the volume from the base system's `mixer` when `wpctl` isn't installed, and brightness from backlight(4). Suspend, Restart and Shut Down show for members of the `operator` group.

## Plugins

A plugin adds an item to a panel and entries to the launcher. Disk Space and the Start Menu come with the shell, and the Notes, FTP, Edit, Calendar, Color and 1Password plugins install from Get Plugins. Each one is turned on from Settings' Plugins page. Other people can share theirs. [Plugins and hooks](/docs/shell/plugins/) covers installing one and running your own commands on the shell's events.

The shell sits still when you do: while nothing on screen changes, it uses no CPU and no GPU. It paints with Rivetsoft's own software renderer (`rivet_kit::soft`) into shared memory, and paints again only when something moves: the clock each minute, a status, a hover.

Panels, the launcher, widgets, the HUD and colors for other apps don't have pages of their own yet. The [Shell README](https://github.com/rivetsoft/apps/blob/main/apps/rivet-shell/README.md) and its [changelog](https://github.com/rivetsoft/apps/blob/main/apps/rivet-shell/CHANGELOG.md) have the full list.
