---
title: Rivet Snip
description: Clip and mark up a screenshot, then copy or save it.
---

Rivet Snip clips and marks up screenshots: crop, arrows, boxes, text, numbered steps, a highlighter and blur, then copy or save.

![Rivet Snip with a marked-up screenshot](../../../../assets/screenshots/rivet-snip-wide.png)

## Marking up

Crop to the part that matters. The rest of the picture is kept until you save, so Undo brings it back. Then draw arrows, lines, boxes, ovals and freehand, highlight, type text, and place numbered circles that count up as you click.

Blur what shouldn't be read. The saved picture has squares of averaged color there, not a cover that could be lifted off.

Select a mark to drag it, give it another color or thickness, or remove it. Undo and Redo go through every change.

## Recording the screen

File, **Record the Screen…**, the launcher entry's **Record the Screen** action, or `rivet-snip record` asks what to record: the screen, a window or a region, with the microphone, the computer's sound or both, as MP4 or WebM. The video is saved in your Videos folder, and a window then offers to open it, copy its path or trim its ends.

![Rivet Snip asking what to record and with which sound, beside a finished recording being trimmed](../../../../assets/screenshots/rivet-snip-record-wide.png)

While it records, a tray icon shows the time and stops it, and `rivet-snip record --stop` stops it too. The [README](https://github.com/rivetsoft/apps/blob/main/apps/rivet-snip/README.md#recording-the-screen) lists the programs it records with.

## Where the picture comes from

Snip doesn't need a particular compositor.

| How | What to run |
| --- | --- |
| A compositor that takes its own screenshots hands over the file | `rivet-snip FILE --replace` |
| The same, without a file | `… \| rivet-snip -` (a PNG on standard input) |
| Snip takes the picture itself | `rivet-snip capture` |
| From the clipboard | `rivet-snip --clipboard`, or `Ctrl+V` in the window |
| From a file manager | Open With on a PNG, JPEG or WebP, or drop one on the window |

`rivet-snip capture` uses `grim` on compositors that let programs read the screen (Sway, Hyprland, niri, Softcore and others with wlr-screencopy). On GNOME, KDE and the rest it asks the desktop for the picture. It opens on the Crop tool. `--delay SECONDS` waits first, for a menu that has to be open.

## Where Save writes

- Opened with `--replace`: over the file it was given.
- Opened from a file without `--replace`: a new file beside it, `NAME marked.png`.
- With no file: `Screenshot from DATE TIME.png` in `Pictures/Screenshots`, or the folder `save_dir` names.

Copy puts the finished picture on the clipboard as a PNG. With `wl-clipboard` installed it stays there after the window closes.

## AI tools

AI assistants can use Rivet Snip to take a screenshot, start and stop a screen recording, list the ones you have, and open a picture for you to mark up. The command is `rivet-snip mcp`, a tool server that speaks MCP over standard input and output. A recording has sound only when it's asked for, and the question you get says so. With Ask first on, which is the default, your AI app asks you before everything but the list.

`rivet-snip mcp --all` also offers the tools of your other Rivetsoft apps that have them. The AI Tools page in Preferences has a switch for each tool and for Ask first, and it copies the lines your AI app's settings need. [Connect an AI app](/docs/ai-tools/) has the setup.

## Keys

| Keys | What |
| --- | --- |
| `V` / `C` | Select / Crop |
| `A` / `L` / `R` / `O` | Arrow / Line / Box / Oval |
| `P` / `H` | Pen / Highlighter |
| `T` / `N` / `B` | Text / Number / Blur |
| `Shift` while dragging | Lines at 45° steps; square boxes, ovals and blur |
| `Delete` | Remove the selected mark |
| `Ctrl+Z` / `Ctrl+Shift+Z` | Undo / Redo |
| `Ctrl+C` / `Ctrl+S` / `Ctrl+Shift+S` | Copy / Save / Save As |
| `Ctrl+scroll`, `Ctrl+0`, `Ctrl+1` | Zoom, fit, actual size |

## Settings

`~/.config/rivet-snip/settings`, as `key=value` lines: `theme`, `accent`, `follow_desktop_colors` and `text_size` as in the other apps, `save_dir`, and `close_after_copy`. The last color and thickness are kept there too.

## Get it

Rivet Snip is an alpha: its releases are pre-releases. The current downloads are on the [Snip page](/snip/), and Rivet Manager and its terminal version install and update it. To build it from source instead, run this from the top of a checkout of the [Rivetsoft Apps repository](https://github.com/rivetsoft/apps). It builds a release, puts the program in `~/.local/bin` and adds it to the app launcher:

```sh
utilities/rivet-dev install snip
```

More is in the [Snip README](https://github.com/rivetsoft/apps/blob/main/apps/rivet-snip/README.md).
