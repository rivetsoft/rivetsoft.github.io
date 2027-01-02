---
title: Rivet Terminal
description: A terminal with tabs and split panes.
---

Rivet Terminal has tabs and split panes, in your desktop's colors. Its own keys use Ctrl+Shift, so plain Ctrl+letters reach your programs (Ctrl+C stops one, Ctrl+D ends the shell). The emulation is [alacritty_terminal](https://github.com/alacritty/alacritty); the widget that draws it is Rivetsoft's own.

![Rivet Terminal with three panes](../../../../assets/screenshots/rivet-terminal-wide.png)

## Opening it

```sh
rivet-terminal                   # your shell
rivet-terminal -d ~/projects     # starting in a folder
rivet-terminal -e htop           # a program instead of the shell
rivet-terminal --separate        # a window of its own
```

`--directory` and `--working-directory` work as well as `-d`, and so does a folder on its own. Everything after `-e` (or `--`) is the program and its arguments.

Opening Rivet Terminal again adds a window to the one already running, so tabs and panes can move between its windows. `--separate` opens one that stays apart. `rivet-terminal --help` lists every option.

## Tabs and panes

Each tab holds one or more panes, arranged by a layout: Tall (one on the left, the rest stacked on the right), Fat, Grid, Side by Side, Stacked, and One at a Time. Ctrl+Shift+L moves to the next one, and Ctrl+Shift+Z shows one pane at a time and back. New tabs and panes start in the folder you're in.

Drag a pane by the bar at its top onto another pane to swap them, or out of the window to move it to another window or into one of its own. A tab pulled down out of the strip moves the same way. Detach Pane, Move Pane To and the tab's right-click menu (Detach Tab, Move Tab To) do it from the menus. The programs keep running as they move.

## Selecting and the mouse

Drag to select, double-click for a word, triple-click for a line, and hold Alt for a block. The right-click menu has copy, paste and the rest. Ctrl+click opens a link. Dropping files on a pane types their paths, quoted.

## Colors and pictures

It follows your desktop's colors and accent, light or dark, as Rivetsoft's other apps do. Or pick any of the 40 shared color themes (One Dark, Dracula, Catppuccin, Gruvbox, Tokyo Night…) in Preferences, Terminal; Color Theme in the command list (Ctrl+Shift+P) shows each as you move through.

Programs that use kitty's graphics protocol show real pictures: `kitten icat`, chafa and timg (`-f kitty`, `-pk`), yazi's previews, and apps built on ratatui-image. Sixel and iTerm2 pictures aren't supported yet.

## Keys

| Keys | What |
| --- | --- |
| Ctrl+Shift+T | New tab. |
| Ctrl+Shift+Enter, Ctrl+Shift+W | New pane, close the pane. Closing the last pane closes the tab. |
| Ctrl+Shift+N, Ctrl+Shift+Q | New window, close the window. |
| Ctrl+Shift+Right, Ctrl+Shift+Left | Next, previous tab. Ctrl+Tab and Ctrl+Shift+Tab do this too. |
| Ctrl+Shift+Page Down, Ctrl+Shift+Page Up | Move the tab right, left. Ctrl+Shift+. and Ctrl+Shift+, do this too. |
| Ctrl+Alt+Shift+., Ctrl+Alt+Shift+, | Move the pane. |
| Ctrl+Shift+], Ctrl+Shift+[ | Next, previous pane. |
| Ctrl+Shift+L | Next layout. |
| Ctrl+Shift+Z | One pane at a time, and back. |
| Ctrl+Shift+C, Ctrl+Shift+V | Copy, paste. Shift+Insert pastes too. |
| Ctrl+Shift+A | Select everything. |
| Ctrl+Shift+F, Ctrl+Shift+K | Find in the scrollback, clear it. |
| Shift+Page Up, Shift+Page Down | Scroll. Ctrl+Shift with Up, Down, Home and End scrolls too. |
| Ctrl+Shift+=, Ctrl+Shift+-, Ctrl+Shift+Backspace | Bigger, smaller, usual text. |
| Ctrl+Shift+P | Every command. |
| Ctrl+Shift+? | Keyboard Shortcuts, where you can change any of these. |
| Ctrl+Shift+M | Show or hide the menu bar. |
| Ctrl+Shift+F11 | Full screen. |
| Ctrl+, | Preferences. |

## Preferences

Preferences (Ctrl+,) has Appearance, Terminal, Behavior, Burrow Bubble and Keyboard pages: the menu bar, the color theme, bold text in the bright colors, the font, its size, the room around the text, the cursor, the program to run instead of your shell, how many lines to keep, copying text as soon as it's selected, flashing the pane on the bell, and asking before closing while a program is running. The menu bar is off until you turn it on. With Rivet Shell's App Menu item, the menus sit on the panel.

They're kept in `~/.config/rivet-terminal/settings`, one `key=value` per line:

```ini
font_size=13
# a color theme's name; empty follows your desktop's colors
scheme=
# block, beam or underline
cursor=block
bold_is_bright=true
padding=10
scrollback=10000
# empty runs your login shell
shell=
copy_on_select=false
visual_bell=true
confirm_close=true
```

With a [Burrow Bubble](/docs/burrow-bubble/) server paired and settings sync on, everything but `shell` follows you to your other computers. The Burrow Bubble page of Preferences shows how sync is going, and a note says so when a sync fails.

## AI tools

AI assistants can use Rivet Terminal to list the terminals you have open, read what one shows, and run a command in a new tab where you can watch it. The command is `rivet-terminal mcp`, a tool server that speaks MCP over standard input and output. Listing and reading need Rivet Terminal open. With Ask first on, which is the default, your AI app asks you before it reads a terminal, which can show passwords and keys. Running a command always asks.

`rivet-terminal mcp --all` also offers the tools of your other Rivetsoft apps that have them. The AI Tools page in Preferences has a switch for each tool and for Ask first, and it copies the lines your AI app's settings need. [Connect an AI app](/docs/ai-tools/) has the setup.

## Installing

The [install guide](/docs/apps/install/) has the usual ways. Unpacking the archive and running `install.sh` puts `rivet-terminal` in `~/.local/bin` and adds Rivet Terminal to the app launcher. The current downloads are on the [Terminal page](/terminal/).

The program is a portable x86_64 build, linked against glibc 2.31. The window needs [the same libraries as Rivet Files](/docs/files/#installing).

### From source

It needs Rust 1.88 or newer. From the top of a checkout of the [Rivetsoft Apps repository](https://github.com/rivetsoft/apps), this builds a release, puts the program in `~/.local/bin` and adds it to the app launcher:

```sh
utilities/rivet-dev install terminal
```

More is in the [Terminal README](https://github.com/rivetsoft/apps/blob/main/apps/rivet-terminal/README.md).
