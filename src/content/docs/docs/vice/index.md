---
title: Rivet Vice
description: An archive manager. Look inside an archive, take out all or some of it, and make new ones.
---

Rivet Vice opens an archive and shows what is in it, folder by folder. Take out all of it or only some, or make a new one.

![Rivet Vice inside a trip archive, with folders of photos, maps and notes](../../../../assets/screenshots/rivet-vice-wide.png)

## Opening

Vice opens zip, jar, tar (gz, xz, bz2, zst, lz), 7z, rar, iso, cab, deb and rpm, and single compressed files (gz, xz, bz2, zst, lz, lzma). It runs the archive tools the computer already has (`zip`, `unzip`, `tar`, `7z`), so what it can open depends on which are installed.

Walk through the folders as in Rivet Files, with the same toolbar and a button for each folder. Each row shows its type icon, size, type and when it was last changed. Click a heading, or use the sort button, to sort by it. `Ctrl+F` finds names anywhere in the archive. In Rivet Files, right-click an archive and choose **Open in Rivet Vice**.

## Taking things out

**Extract All** takes everything out into a folder you choose. An archive with one thing at its top comes out as that thing. One with several gets a folder named after the archive.

Select rows and **Extract Selected** takes out only those, keeping the folders they are in. Nothing already there is written over: a name that is taken gets a number after it.

## Making an archive

**New Archive** makes one of files or of a folder, or drop files on the window. Then choose the name and the kind: zip, tar.gz, tar.xz, tar.zst or 7z.

## Adding to an archive

**Add**, or dropping files on an open archive, puts them into the folder shown. This works for zip, 7z and plain tar. A name already in the archive gets a number after it.

## Keys

| Key | What |
| --- | --- |
| `Ctrl+O` | Open an archive |
| `Ctrl+N` | Make a new archive of files |
| `Ctrl+E` | Extract everything |
| `Ctrl+F` | Find names in the archive |
| `Ctrl+A` | Select everything in the folder shown |
| `Backspace`, `Alt+Up` | Go up a folder |
| `Escape` | Clear the selection |
| `Ctrl+click`, `Shift+click` | Add to the selection, or select a run |

## With no window

```sh
rivet-vice --extract-here ARCHIVE…
rivet-vice --extract-to FOLDER ARCHIVE…
rivet-vice --compress --format tar.gz FILE…
```

## Not yet

Adding to a compressed tar, deleting from an archive, opening a file straight from one, archives with a password, and archives split into parts.

## AI tools

AI assistants can use Rivet Vice to list what is in an archive, extract all or some of it, and make a new one. The command is `rivet-vice mcp`, a tool server that speaks MCP over standard input and output. Extracting never writes over a file. With Ask first on, which is the default, your AI app asks you before it extracts or makes an archive.

`rivet-vice mcp --all` also offers the tools of your other Rivetsoft apps that have them. The AI Tools page in Preferences has a switch for each tool and for Ask first, and it copies the lines your AI app's settings need. [Connect an AI app](/docs/ai-tools/) has the setup.

## Get it

Rivet Vice is an alpha: its releases are pre-releases. The current downloads are on the [Vice page](/vice/), and Rivet Manager and its terminal version install and update it. To build it from source instead, run this from the top of a checkout of the [Rivetsoft Apps repository](https://github.com/rivetsoft/apps). It builds a release, puts the program in `~/.local/bin` and adds it to the app launcher:

```sh
utilities/rivet-dev install vice
```

More is in the [Vice README](https://github.com/rivetsoft/apps/blob/main/apps/rivet-vice/README.md).
