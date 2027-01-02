---
title: Rivet Reader
description: A reader for PDFs, comic books and pictures, with thumbnails, the outline, search, dark pages and your place in each file.
---

Rivet Reader reads PDFs, comic books and pictures, as one long scroll of pages or a page at a time. It keeps the page you left each file at.

![Rivet Reader reading a field guide, with the page thumbnails beside it](../../../../assets/screenshots/rivet-reader-wide.png)

## Getting started

Open a document from the window with `Ctrl+O`, or from a terminal:

```sh
rivet-reader Guide.pdf
```

Reader opens PDFs, comic books (cbz, and cbr and cb7 when the system has `unrar` or `7z`) and single pictures.

## Reading

- **Continuous** scroll, or **Single Page**. Zoom to **Fit Width**, **Fit Page** or 10 to 800%, with `Ctrl` and the wheel or a pinch. Rotate a quarter turn at a time.
- **Thumbnails** of every page and the document's **outline** are in the sidebar. The section you're reading is marked.
- **Find** (`Ctrl+F`) lights up every match on the pages, and `Enter` goes to the next.
- **Select text** by dragging over it, a word with a double-click or a line with three, and copy it with `Ctrl+C`.
- **Links** inside the document go to their page, and `Alt+Left` comes back. Links to websites open in the browser.
- **Dark pages** draw a document light on dark in the window's own colors. Colors keep their hue, and pictures stay as they are.
- **Print** a PDF through the desktop's print dialog.
- **Quick Actions** (`Ctrl+Shift+P`) lists every command, every section of the outline, and takes a page number to go to.

![Rivet Reader finding "panel" in a guide: every match lit on the page, and the outline in the sidebar](../../../../assets/screenshots/rivet-reader-find-wide.png)

![Rivet Reader with dark pages](../../../../assets/screenshots/rivet-reader-dark-wide.png)

![Rivet Reader reading a comic book a page at a time](../../../../assets/screenshots/rivet-reader-comic-wide.png)

## Keys

| Key | What |
| --- | --- |
| `Ctrl+O` | Open a document |
| `Ctrl+F` | Find in the document |
| `Enter`, `Shift+Enter` | Next or previous match |
| `Page Down`, `Page Up`, `Space` | A screen down or up (a page, in Single Page) |
| `Home`, `End` | First or last page |
| `Right`, `Left` | Next or previous page |
| `Alt+Left` | Back, after following a link |
| `Ctrl+Plus`, `Ctrl+Minus` | Zoom in or out |
| `Ctrl+0` | Fit width |
| `Ctrl+1` | Actual size |
| `Ctrl+2` | Fit page |
| `Ctrl+R`, `Ctrl+Shift+R` | Rotate right or left |
| `F9` | Show or hide the sidebar |
| `Ctrl+C` | Copy the selected text |
| `Ctrl+A` | Select the page's text |
| `Ctrl+P` | Print |
| `Ctrl+Shift+P` | Quick Actions |
| `Alt+Enter` | Properties |
| `Ctrl+M` | Show or hide the menu bar |
| `Ctrl+,` | Preferences |
| `Ctrl+Q` | Quit |

## Files

| File | What |
| --- | --- |
| `~/.config/rivet-reader/settings` | The view (`continuous` or `single`), dark pages (`auto` follows the desktop, `on`, `off`) and the sidebar |
| `~/.local/state/rivet-reader/places` | Where each file was left: page, zoom, view and rotation, for the last 1,000 files |

## Not yet

EPUB books (planned next), filling in forms, adding notes or highlights to a PDF, printing comics and pictures, and selecting text across more than one page.

## AI tools

AI assistants can use Rivet Reader to read a PDF's pages as text, search it, read its outline, list the documents you opened lately, and open one for you. The command is `rivet-reader mcp`, a tool server that speaks MCP over standard input and output. With Ask first on, which is the default, your AI app asks you before a document opens.

`rivet-reader mcp --all` also offers the tools of your other Rivetsoft apps that have them. The AI Tools page in Preferences has a switch for each tool and for Ask first, and it copies the lines your AI app's settings need. [Connect an AI app](/docs/ai-tools/) has the setup.

## Get it

The current downloads are on the [Reader page](/reader/), and Rivet Manager and its terminal version install it too. Its AppImage and archive carry PDFium, the PDF engine it uses, so there's nothing else to install. To build it from source, run this from the top of a checkout of the [Rivetsoft Apps repository](https://github.com/rivetsoft/apps). It builds a release, puts the program in `~/.local/bin` and adds it to the app launcher:

```sh
utilities/rivet-dev install reader
```

It fetches PDFium too, into `~/.local/lib/rivet-reader/`. For a build you only run, `utilities/rivet-dev pdfium` puts PDFium in `target/lib/rivet-reader/`, where the build finds it, and `RIVET_PDFIUM=/path/to/libpdfium.so` names another copy.

More is in the [Reader README](https://github.com/rivetsoft/apps/blob/main/apps/rivet-reader/README.md).
