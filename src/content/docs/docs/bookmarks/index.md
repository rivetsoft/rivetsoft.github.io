---
title: Rivet Bookmarks
description: Bookmarks in groups in a plain file, and a start page drawn from them for your browser's home page.
---

Rivet Bookmarks keeps your bookmarks in groups, in a plain file, and draws a start page from them for your browser's home page. The start page has a search box over your links, in your desktop's colors and over your wallpaper.

Rivet Bookmarks is in early alpha and isn't released yet. See [Get it](#get-it).

![Rivet Bookmarks with four groups of links](../../../../assets/screenshots/rivet-bookmarks-wide.png)

## Getting started

Open Rivet Bookmarks and add a link with `Ctrl+N`, or import your browser's bookmarks:

```sh
rivet-bookmarks                               # the window
rivet-bookmarks import bookmarks.html         # from a browser's exported bookmarks
```

Then turn on the start page in Preferences, Start page, and make it your browser's home page in Preferences, Browser home page.

## Links and groups

- Each link has a name, an address, a line under it, tags and an icon. Drag links and group headings to put them in order, or drag a link onto another group to move it.
- A link shows its site's own icon, fetched in the background, or a picture you choose.
- Double-click a link, or press `Enter`, to open it in your default browser.
- Typing in the search field narrows the page, and `Ctrl+P` is the quick panel over every link.

## The start page

`rivet-bookmarks serve` is a small web server on this computer only, at `http://127.0.0.1:7718/`. Preferences, Start page runs it whenever you're logged in. The page follows your desktop's colors and style (Modern or Retro) and Rivet Shell's wallpaper, and loads nothing from other sites. Typing filters your links, and `Enter` searches the web (DuckDuckGo unless you choose another).

The server listens on 127.0.0.1 only, answers only GET, and only to requests addressed to this computer, so another web page can't read your bookmarks through it.

Port 7718 is clear of the ports Linux hands out for outgoing connections and the ones development servers use. Change it in Preferences if something else uses it.

## Your browser's home page

Preferences, Browser home page sets the start page as the home page of Firefox, LibreWolf, Waterfox, Floorp and Zen, and of Chromium, Chrome, Brave, Vivaldi and Edge. What they had before is kept, and put back when you turn it off. Chromium's family needs the browser closed to change it, and every browser needs closing to turn it off. For any other browser, set its home page to the address above.

## From a terminal

```sh
rivet-bookmarks serve                         # the start page, until stopped
rivet-bookmarks service on                    # the start page whenever you're logged in
rivet-bookmarks service status                # running, stopped or failed, and why
rivet-bookmarks homepage on                   # every browser found opens the start page
rivet-bookmarks export bookmarks.html         # for a browser to import
rivet-bookmarks open docs                     # open the first bookmark matching "docs"
```

## On Rivet Shell's panel

Turn on the Bookmarks plugin in Rivet Shell's Settings, Plugins. Its panel menu has your groups, each opening to its links, and the launcher lists every link under `@bookmarks`.

## AI tools

`rivet-bookmarks mcp` is a tool server for AI assistants (MCP, over standard input and output). It opens no window.

| Tool | What |
| --- | --- |
| `bookmarks_list_groups` | The groups |
| `bookmarks_list_group` | One group's links |
| `bookmarks_add_link` | Adds a link |

Preferences, AI Tools turns them on or off, and whether a change waits for your OK. `rivet-tui mcp` offers the same tools with the other apps'.

## Keys

| Key | What |
| --- | --- |
| `Enter` | Open the selected bookmark |
| Arrow keys | Move between bookmarks |
| `Ctrl+N` | New link |
| `F2` | Edit the selected link |
| `Delete` | Remove the selected link |
| `Ctrl+F` | Search |
| `Esc` | Clear the search |
| `Ctrl+P` | Quick Open: go to a bookmark |
| `Ctrl+M` | Show or hide the menu bar |
| `Ctrl+,` | Preferences |

## Files

| File | What |
| --- | --- |
| `~/.local/share/rivet-bookmarks/bookmarks` | Your bookmarks, a file you can edit by hand |
| `~/.config/rivet-bookmarks/settings` | `port`, `search` (with `%s` for the words), `title`, `wallpaper`, `new_tab`, `favorites_first` and `style` |
| `~/.cache/rivet-bookmarks/icons` | Site icons |

The bookmarks file has a section for each group:

```ini
[Work]
icon=🔧

link=Tickets
url=https://tickets.example.com
note=Support queue
tags=internal, daily
favorite=no
```

## Sync

Preferences, Burrow Bubble pairs this computer with your own [Burrow Bubble](/docs/burrow-bubble/) server. Turn on Sync bookmarks and they stay the same on every paired computer and in the server's web app. Sync is off until you turn it on.

## Not yet

A browser extension.

## Get it

Rivet Bookmarks is in early alpha and isn't released yet. To build it from source, run this from the top of a checkout of the [Rivetsoft Apps repository](https://github.com/rivetsoft/apps). It builds a release, puts the program in `~/.local/bin` and adds it to the app launcher:

```sh
utilities/rivet-dev install bookmarks
```

The start page's service needs that installed copy: a build run from the `target` folder doesn't add it.

More is in the [Bookmarks README](https://github.com/rivetsoft/apps/blob/main/apps/rivet-bookmarks/README.md).
