---
title: Rivet Cursors
description: rivet-cursors installs Rivetsoft's Modern, Retro, Glass and Beige pointers as cursor themes for any desktop.
---

`rivet-cursors` installs Rivetsoft's Modern, Retro, Glass and Beige pointers, and any a plugin adds, as cursor themes your desktop and its apps can use: GNOME, KDE Plasma, niri, Hyprland and Sway among them, and apps that load their own cursor, such as GTK 3 and X11 programs.

![rivet-cursors list in Rivet Terminal: Rivet Modern, Retro and Glass](../../../../assets/screenshots/rivet-cursors-wide.png)

## Use it

```sh
rivet-cursors install                   # Rivetsoft's four, in ~/.local/share/icons
rivet-cursors install rivet-retro --accent e66100
rivet-cursors install rivet-beige        # only the one you name
rivet-cursors install all --system      # with the plugins' themes, for everyone (sudo)
rivet-cursors list
rivet-cursors remove                    # takes away what it installed
```

Then pick one in your desktop's settings, or set `XCURSOR_THEME=Rivet-Modern` (and `HYPRCURSOR_THEME=Rivet-Modern` on Hyprland).

| Theme | How it looks |
| --- | --- |
| Rivet Modern | Near-black with a white edge and a soft shadow |
| Rivet Retro | Paper with an ink line and a hard shadow, in whole pixels |
| Rivet Glass | See-through white over a pale blue, with a light edge and a wide soft shadow |
| Rivet Beige | A warm white with a plain black line and no shadow, crisp at every size, and an hourglass while it waits |

Each theme is an Xcursor theme and a hyprcursor theme in one folder. An installed theme can't follow the desktop's accent, so Retro's shadow and the busy ring are orange unless `--accent` names another color. `--no-hyprcursor` leaves the hyprcursor theme out.

## With Softcore

Softcore draws the same cursors itself, in the desktop's style and accent, and installs Rivetsoft's four themes for the apps it starts. You only need `rivet-cursors` on another desktop. [Softcore's settings](/docs/softcore/settings/#cursors) cover `cursor_theme`.

## Get it

Rivet Cursors is an alpha: its releases are pre-releases. Rivet Manager lists it under Utilities, and `rivetctl install rivet-cursors` installs it too; on Arch, install `rivet-cursors` from [Rivetsoft's repository](/docs/getting-started/install/). The current downloads are on the [Cursors page](/cursors/). Build from the repo with:

```sh
cargo build --release -p rivet-cursor
```

Removing the program leaves installed themes in place, so run `rivet-cursors remove` first to take them away too. More is in the [Cursors README](https://github.com/rivetsoft/apps/blob/main/crates/rivet-cursor/README.md) and [docs/cursors.md](https://github.com/rivetsoft/apps/blob/main/docs/cursors.md).
