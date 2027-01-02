---
title: Rivet Long Shot
description: A picture viewer that steps through a folder in Rivet Files' order, with zoom, turning, slideshows and camera details.
---

Rivet Long Shot opens a picture and steps through the rest of its folder, in the order Rivet Files shows it.

Rivet Long Shot is an alpha: its releases are pre-releases. There's no cropping or editing yet, and GIF, SVG, HEIC, AVIF, JPEG XL and camera raw pictures turn for viewing only. See [Get it](#get-it).

![Rivet Long Shot with a photo of a lake and its camera details](../../../../assets/screenshots/rivet-longshot-wide.png)

## Getting started

Open a picture and the arrow keys go through its folder. The pictures on either side are read ahead, so the next one is there at once.

```sh
rivet-longshot PICTURE                       # and the rest of its folder
rivet-longshot FOLDER                        # its first picture
rivet-longshot --sort modified --desc PICTURE
rivet-longshot --slideshow PICTURE
```

## Looking

- **Zoom** to fit the window or to 100%, or anywhere between with the wheel or a pinch, around the pointer. Double-click goes between fitting and 100%. Drag to move a picture bigger than the window.
- **Slideshow** (`F5`) fills the screen and moves on every 5 seconds, or 3, 10 or 20. `Space` pauses it.
- **Details** (`I`) shows the picture's size, kind and color, and the camera, lens, exposure, date and place when the camera wrote them down.
- **Animations** in GIF, WebP and PNG play.
- **Copy**, **Open With**, **Set as Wallpaper** (with Rivet Shell running) and **Move to Trash**, with Undo.

## What it opens

| Pictures | How |
| --- | --- |
| PNG, JPEG, WebP, GIF, TIFF, BMP, ICO, TGA, QOI, PNM | Read by Long Shot itself |
| SVG | Drawn by Long Shot, sharp up close |
| Camera raw (DNG, CR2, NEF, ARW, ORF, RW2, RAF, PEF and others) | The full-size JPEG the camera keeps inside the file |
| HEIC, HEIF, AVIF, JPEG XL | With `heif-dec`, `djxl`, ImageMagick or ffmpeg installed |

## Turning and saving

Turning and flipping change only what you see until you choose **Save**. Moving to another picture asks first.

- **JPEG:** only the note inside the file that says which way is up changes. No pixel is written again, so nothing is lost.
- **PNG, WebP, TIFF, BMP, QOI, TGA, PNM:** the picture is written again in its own format with the same pixels. Camera details inside these files aren't kept.
- **GIF, animations, SVG, HEIC, AVIF and raw files:** turning is only for viewing.

The new file is written beside the old one and then put in its place, so a failure partway leaves the picture as it was.

## With Rivet Files

When Long Shot is the app that opens pictures, Rivet Files tells it the order its folder is sorted in, so the next picture is the one next to it in Files. With another app as the default, a picture's right-click menu has **Open in Rivet Long Shot**.

To make Long Shot the app that opens pictures, choose it in Rivet Files' **Open With**, or run:

```sh
xdg-mime default rivet-longshot.desktop image/png image/jpeg image/webp image/gif
```

## Keys

| Key | What |
| --- | --- |
| `Right`, `Page Down`, `Space` | Next picture |
| `Left`, `Page Up`, `Backspace` | Previous picture |
| `Home`, `End` | First or last picture |
| `+`, `−` | Zoom in or out |
| `0` | Fit the window |
| `1` | Actual size |
| `R`, `Shift+R` | Turn right or left |
| `H` | Flip across |
| `V` | Flip top to bottom |
| `Ctrl+S` | Save the turned picture |
| `Ctrl+Shift+S` | Save a copy |
| `I` | Details |
| `F5` | Slideshow, or stop it |
| `F11`, `F` | Full screen |
| `Ctrl+C` | Copy the picture |
| `Delete` | Move to the trash |
| `Ctrl+O`, `Ctrl+Shift+O` | Open a picture, open a folder |
| `Ctrl+M` | Show or hide the menu bar |
| `Ctrl+,` | Preferences |
| `Ctrl+W`, `Ctrl+Q` | Close |

## Settings

`~/.config/rivet-longshot/settings` holds `key=value` lines: `theme`, `accent`, `follow_desktop_colors` and `text_size` as in Rivetsoft's other apps, `details` (the panel is open), `strip` (the row of pictures along the bottom) and `slideshow_seconds`.

## AI tools

AI assistants can use Rivet Long Shot to list a folder's pictures, read a picture's size and camera details, turn or flip a picture and save it, and open one for you. The command is `rivet-longshot mcp`, a tool server that speaks MCP over standard input and output. With Ask first on, which is the default, your AI app asks you before a picture is saved or opened.

`rivet-longshot mcp --all` also offers the tools of your other Rivetsoft apps that have them. The AI Tools page in Preferences has a switch for each tool and for Ask first, and it copies the lines your AI app's settings need. [Connect an AI app](/docs/ai-tools/) has the setup.

## Get it

The current downloads are on the [Long Shot page](/longshot/), and Rivet Manager and its terminal version install and update it. To build it from source instead, run this from the top of a checkout of the [Rivetsoft Apps repository](https://github.com/rivetsoft/apps). It builds a release, puts the program in `~/.local/bin` and adds it to the app launcher:

```sh
utilities/rivet-dev install longshot
```

More is in the [Long Shot README](https://github.com/rivetsoft/apps/blob/main/apps/rivet-longshot/README.md).
