---
title: Rivet Icons
description: rivet-icons draws an icon theme from your installed apps on matching tiles, in your desktop's colors.
---

`rivet-icons` draws an icon theme from your installed apps: their icons on matching tiles, with folders, the trash and file types drawn to match, in your desktop's colors. It's written as an ordinary icon theme, Rivet Dynamic, in `~/.local/share/icons`, so GTK, Qt and Rivetsoft's apps read it like any other. Icons it doesn't draw, such as toolbar and menu icons, come from the themes it inherits.

![rivet-icons in Rivet Terminal, with its commands and options](../../../../assets/screenshots/rivet-icons-terminal-wide.png)

## Use it

```sh
rivet-icons install --use    # draw the theme and make it the desktop's
rivet-icons follow --use     # draw it again whenever the colors, style or apps change
rivet-icons remove           # take the theme away
```

`--use` makes it the desktop's icon theme. Without it, pick Rivet Dynamic in your desktop's settings.

## The choices

Each choice follows the desktop's style (Modern, Retro, Glass or Aged Beige) until you give one.

| Option | Values |
| --- | --- |
| `--shape` | `squircle`, `circle`, `rounded`, `square`, `block` (square corners) |
| `--finish` | `flat`, `shaded`, `rim` (a lit edge), `raised` (depth and a soft shadow), `ink` (an ink outline and a hard shadow), `bevel` (light on the top and left, dark on the bottom and right) |
| `--strength` | How strong the finish is, from 0 to 100 |
| `--tiles` | `theme` (the accent), `logo` (each app's own color), `ring` (a quiet tile with a ring in the app's color) |
| `--apps` | `color` (each app's own picture) or `tinted` (in two tones of the tile's color) |
| `--folders` | `standard` (on the tile) or `color` |

`--style`, `--accent RRGGBB`, `--dark` or `--light` draw it for a look other than the desktop's, and `--inherits` names the themes to take the rest from, such as `Papirus,Adwaita`. The choices are kept in `~/.config/rivet-icons/settings`.

## With Rivet Shell

Rivet Shell draws the same theme itself, from the Dynamic icons card on its Appearance page, so with the Shell you only need `rivet-icons` for scripts or another desktop. Turn it on in one or the other, not both: with different choices they draw over each other.

## Get it

Rivet Icons is an alpha: its releases are pre-releases. Rivet Manager lists it under Utilities, and `rivet-tui install rivet-icons` installs it too. The current downloads are on the [Icons page](/icons/). It has no window, so run `rivet-icons` in a terminal. Build from the repo with:

```sh
cargo build --release -p rivet-icons
```

Removing the program leaves a drawn theme where it is, so run `rivet-icons remove` first to take that away too. More is in the [Icons README](https://github.com/rivetsoft/apps/blob/main/crates/rivet-icons/README.md) and [docs/dynamic-icons.md](https://github.com/rivetsoft/apps/blob/main/docs/dynamic-icons.md).
