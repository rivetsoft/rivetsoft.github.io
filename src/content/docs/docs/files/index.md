---
title: Rivet Files
description: How to get around, work with files, add your own actions, and the keys in Rivet Files.
---

Rivet Files is the file manager your friends will want: find any folder in a few keystrokes, preview files without opening them, and undo almost anything. It runs on its own, and the shell can use it as the Open and Save picker. It is a Rust and egui app, with no GTK or Qt, in the same family as Dolphin, Nemo, Thunar, and Caja.

The current downloads are on the [Files page](/files/). [Installing](#installing), below, has what each one needs.

![Icon view of Home in the pink scheme](../../../../assets/screenshots/icons-wide.png)

## Getting around

- **Type a location.** Press Ctrl+L and type a path. Matching folders appear, even from a few scattered letters. Tab completes the suggested one.
- **Quick Open.** Ctrl+P finds a folder from a few letters and opens it. It looks in recent folders, places, bookmarks, drives, and folders under Home.
- **Quick Actions.** Ctrl+Shift+P lists every command and setting. Try "tree", "theme dark", or "zen".
- **Split view.** F3 shows two folders side by side. Drag between them, or copy or move to the other pane. F6 switches panes.
- **Filter a folder.** Start typing, or press Ctrl+F. Enter searches the subfolders too.
- **Filters.** Ctrl+Shift+F limits a folder by type, name, or date: everywhere, for this folder, or for this folder and below. They are kept in `~/.config/rivet-files/filters`.

![A filter hiding some of the folder](../../../../assets/screenshots/filters-wide.png)

## Previews

- **Peek.** F11 opens a side panel with a large preview, video playback, colored code, and file details. Drag the grip under the preview to change its height.
- **Preview.** Space shows the selection in the whole window. Left and Right step through the folder's pictures, videos, and text. Return opens the file.

![Peek showing a picture](../../../../assets/screenshots/peek-picture-wide.png)

## Rename many files

Select several files and press F2. Bulk Rename can insert text, dates, or numbers, remove or replace text, and change case. Every new name is previewed before anything is renamed.

![Bulk rename, with a preview of the new names](../../../../assets/screenshots/bulk-rename-wide.png)

## Be other apps' Open and Save window

Rivet Files can be the window other apps show for Open and Save, through xdg-desktop-portal. Turn it on in Preferences, System, File picker, or from a terminal:

```sh
rivet-files --file-picker on
```

The picker you had stays as the fallback. This is not available inside the Flatpak.

## Your own actions in the right-click menu

A custom action is one small `.action` file in `~/.local/share/rivet-files/actions`. Preferences, Modules, Add an Example writes a starter file. An action looks like this:

```ini
[Action]
Name=Shrink Pictures
Icon=image-x-generic
Exec=mogrify -resize 50% %F
For=some
Types=image/*
Requires=mogrify
```

The full list of codes is in the [Files README](https://github.com/rivetsoft/apps/blob/main/apps/rivet-files/README.md).

## Layout

- **Menu bar:** Ctrl+M shows or hides it.
- **Status bar:** F8. Preferences can put it at the top or the bottom.
- **Sidebar:** F9.
- **Zen mode:** F12. The files fill the window, and the toolbar, sidebar, and Peek slide in when the pointer reaches an edge.
- **Terminal mode:** F7. Monospace text, Nerd Font icons, and panels drawn as boxes. It uses the monospace font from Preferences, Appearance, Typography, and any installed Nerd Font.
- **Modules:** Preferences, Modules turns off Bulk Rename, Convert and Resize, or custom actions.

![Preferences, Appearance](../../../../assets/screenshots/preferences-wide.png)

## Keys

F1 opens the Keyboard page, which lists every shortcut and lets you change any of them; the keys Rivetsoft's apps share are in [Keyboard shortcuts](/docs/keys/). A short set:

| Keys | What |
| --- | --- |
| Ctrl+L | Type a location. Tab completes the suggested folder. |
| Ctrl+F | Filter this folder. Typing does this too, unless Vim keys are on. |
| Ctrl+N, Ctrl+Shift+N | New window, new folder. |
| Ctrl+T, Ctrl+W | New tab, close tab. |
| Alt+Left or Backspace, Alt+Right | Back, forward. |
| Alt+Up | The parent folder. |
| Ctrl+H | Show hidden files. |
| Ctrl+1, Ctrl+2, Ctrl+3, Ctrl+4 | Icon, list, compact, or columns view. |
| F2 | Rename. With several selected, Bulk Rename. |
| Delete | Move to Trash. |
| Ctrl+I, Alt+Enter | Properties. |
| Ctrl+Z, Ctrl+Shift+Z | Undo, redo. |
| Ctrl+P | Quick Open. |
| Ctrl+Shift+P | Quick Actions. |
| F3, F6 | Split view, the other pane. |
| F7, F8, F9, F11, F12 | Terminal mode, status bar, sidebar, Peek, Zen mode. |
| Space | Preview the selection. |
| Ctrl+, | Preferences. |

### Vim keys

Off until you turn them on in Preferences, Behavior.

| Keys | What |
| --- | --- |
| `h` `j` `k` `l` | Move. In the list view, `h` goes to the parent and `l` opens. |
| `-`, `o` | The parent folder, open. |
| `gg`, `G` | First, last. Counts work: `5j`, `10G`. |
| `V` | Visual selection. |
| `yy`, `dd` or `x`, `p` | Copy, cut, paste. |
| `cw`, `D` | Rename, move to Trash. |
| `.` or `zh` | Show hidden files. |
| `H`, `L` | Back, forward. |
| `/`, `:` | Search, Quick Actions. |
| `~` | Home. |

The status bar shows `-- VISUAL --` and any half-typed command. While Vim keys are on, typing letters does not filter the folder; `/` does.

## AI tools

`rivet-files mcp` is a tool server for AI assistants (MCP, over standard input and output). It opens no window.

| Tool | What |
| --- | --- |
| `files_list` | What is in a folder |
| `files_move`, `files_copy` | Moves (or renames) or copies a file or folder, never over another |
| `files_trash` | Moves something to the trash |
| `files_open_with` | Lists the apps for a file, or opens it in one |

Preferences, AI Tools turns them on or off, one by one, and whether a change waits for your OK; a tool that deletes or replaces something always asks. `rivetctl mcp` offers the same tools with the other apps'.

## Where things are kept

- Filters: `~/.config/rivet-files/filters`
- Actions: `~/.local/share/rivet-files/actions`
- Thumbnails: `~/.cache/thumbnails`, shared with other file managers
- Crash reports: `~/.local/state/rivet-files/crashes`. Nothing is sent unless you choose to share it.

## Installing

The [install guide](/docs/getting-started/install/) has the usual ways. This is the rest.

### What the builds need

The downloads are x86_64, linked against glibc 2.31. Counting the keyboard libraries in the AppImage, they need glibc 2.33 or newer, which Ubuntu 22.04 and Debian 12 have. Older systems can build from source.

Rivet Files talks to X11 or Wayland directly. A normal desktop already has the display libraries. A minimal install often lacks the keyboard library loaded at startup: `libxkbcommon` on Wayland, and `libxkbcommon-x11` plus `libxcb-xkb` on X11. If one is missing, Rivet Files prints the install command instead of crashing. The AppImage carries all three.

### What install.sh does

It copies the program to `~/.local/bin/rivet-files`, writes `~/.local/share/applications/rivet-files.desktop`, and installs icons under `~/.local/share/icons`. `./install.sh --uninstall` takes it off again: the program, the desktop file and the icons. `./install.sh --default` also makes Rivet Files the default file manager. In the app, Preferences, System, App launcher, Remove deletes only the desktop file and the SVG icon Rivet Files wrote.

Before 0.13.0 the program was `rivet`, and its settings were in `~/.config/rivet`. Rivet Files copies them to `~/.config/rivet-files` on its first start. Run over the old version, `install.sh` leaves `rivet` as a link to `rivet-files`, and Rivet Manager and rivetctl take it away when they update Rivet Files.

### Flatpak

A `.flatpak` bundle is attached to a GitHub release once CI has built it. It is not on Flathub yet. The manifest and the steps are in [packaging/README.md](https://github.com/rivetsoft/apps/blob/main/apps/rivet-files/packaging/README.md). The app id is `io.github.rivetsoft.rivet-files`.

Bundles up to 0.10.0 used `io.github.ulinaaron.rivet-files`. To move to the new id, install the new bundle and remove the old app. Your settings, bookmarks and Trash stay where they are, because Rivet keeps them in your home folder rather than the Flatpak's own folder.

```sh
flatpak install --user rivet-files.flatpak
flatpak uninstall --user --delete-data io.github.ulinaaron.rivet-files
```

Inside the sandbox, home, other disks, Trash, and the theme files in `~/.config` are the real ones. The host's `/usr` and `/etc` are under Host system files (`/run/host`). Open With, Run, Open in Terminal and Connect to Server are hidden, because the sandbox can't start the computer's programs. Opening a file still works through the desktop portal. The file picker is not available.

### Arch Linux

Rivet Files is `rivet-files` in Rivetsoft's pacman repository. The [install guide](/docs/getting-started/install/#get-started) adds the repository and installs it.

### From source

`utilities/rivet-dev install` builds a release and adds Rivet Files to the app launcher. It needs Rust 1.88. Or build it yourself:

```sh
cargo build --release
./target/release/rivet-files
```
