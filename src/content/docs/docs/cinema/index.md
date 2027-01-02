---
title: Rivet Cinema
description: A video and music player with a queue, previews as you seek, tracks and subtitles, and resume.
---

Rivet Cinema plays video and music from a queue of files, folders and playlists. It shows a frame from anywhere on the seek bar and starts each file where you left it.

Rivet Cinema is an alpha: its releases are pre-releases. There are no streams or web addresses yet, and the queue isn't kept between runs. See [Get it](#get-it).

![Rivet Cinema showing a video with its controls, the seek bar and the subtitles menu](../../../../assets/screenshots/rivet-cinema-wide.png)

## Getting started

Rivet Cinema plays through libmpv, the library behind the mpv player. Its downloads don't carry it: it uses your system's, so it plays with your system's codecs and video drivers. Install it with your system's packages:

| System | Package |
| --- | --- |
| Fedora | `mpv-libs` |
| Debian, Ubuntu 24.04 and later | `libmpv2` |
| Ubuntu 22.04, Linux Mint 21 | `libmpv1` |
| Arch | `mpv` (Rivetsoft's Arch package brings it) |

On Fedora, the `mpv` package doesn't bring `mpv-libs` with it, so install `mpv-libs` too. Without it the window still opens, says what to install and why libmpv didn't load, and the Doctor in Rivet Manager and its terminal version gives the command for your system. The seek bar's frames come from `ffmpeg` when it's installed.

Open a file or a folder from the window, or from a terminal:

```sh
rivet-cinema ~/Videos/film.mkv
rivet-cinema ~/Music/Album        # a folder plays everything in it
```

## Playing

Rivet Cinema plays nearly every video and audio format mpv plays, with hardware decoding (VA-API) where the graphics card has it.

- **The queue** takes files, folders (everything in them by name, then each folder inside) and `.m3u` or `.pls` playlists. Drag to reorder, double-click to play, and turn on repeat or shuffle. Opening more files while Cinema runs adds them to its queue.
- **The seek bar** shows a frame from where the pointer is, and marks chapters.
- **Audio and subtitles** have menus of their own. **Add Subtitle File…** loads one, and a subtitle file named like the video (`film.srt`, `film.en.srt`) loads by itself.
- **Resume:** a file over a minute long starts where you left it. Press `Home` to start over.
- **Music** shows its cover (from the file, or a `cover.jpg` beside it), title, artist and album, in a smaller window.
- **Full screen** hides the controls and the pointer after two seconds of playing.
- **The screen stays awake** while a video plays. Music doesn't keep it awake.

![Rivet Cinema with its queue open beside the video](../../../../assets/screenshots/rivet-cinema-queue-wide.png)

![Rivet Cinema playing music, with the cover beside the queue](../../../../assets/screenshots/rivet-cinema-music-wide.png)

## Media keys

Media keys, Rivet Shell's player controls and `playerctl` see and control Rivet Cinema through MPRIS:

```sh
playerctl -p rivet_cinema status
```

## Keep on top

`T` shows the video in a small window of its own. On X11 it asks to stay above the others. Wayland has no way for a window to ask that, so the small window has its own app id, `rivet-cinema-pip`, for a rule in your compositor:

| Compositor | Rule |
| --- | --- |
| Softcore | `rule.pip=app-id=rivet-cinema-pip floating` |
| Hyprland 0.55 and later, with a Lua config | In `hyprland.lua`: `hl.window_rule({ match = { class = "^(rivet-cinema-pip)$" }, float = true, pin = true })` |
| Hyprland 0.53 and later, with `hyprland.conf` | In `hyprland.conf`: `windowrule = match:class ^(rivet-cinema-pip)$, float on, pin on` |
| niri | `window-rule { match app-id="^rivet-cinema-pip$"; open-floating true; }` |
| Sway | `for_window [app_id="rivet-cinema-pip"] floating enable, sticky enable` |

Softcore draws floating windows over the columns of their workspace. It doesn't keep one on every workspace yet.

## AI tools

AI assistants can use Rivet Cinema to see what is playing and what is in the queue, play files or add them to the queue, and pause, skip or seek. The command is `rivet-cinema mcp`, a tool server that speaks MCP over standard input and output. With Ask first on, which is the default, your AI app asks you before it plays, queues or controls anything.

`rivet-cinema mcp --all` also offers the tools of your other Rivetsoft apps that have them. The AI Tools page in Preferences has a switch for each tool and for Ask first, and it copies the lines your AI app's settings need. [Connect an AI app](/docs/ai-tools/) has the setup.

## Keys

| Key | What |
| --- | --- |
| `Space`, `K` | Play or pause |
| `Left`, `Right` | Back or forward 5 seconds |
| `Shift+Left`, `Shift+Right` | Back or forward 1 second |
| `Ctrl+Left`, `Ctrl+Right` | Back or forward 30 seconds |
| `J`, `L` | Back or forward 10 seconds |
| `0` to `9` | Go to a tenth of the way |
| `Home` | Start over |
| `,`, `.` | A frame back or forward |
| `P`, `N` | Previous or next file |
| `[`, `]` | Slower or faster |
| `Backspace` | Normal speed |
| `Up`, `Down` | Volume |
| `M` | Mute |
| `A` | Next audio track |
| `S` | Next subtitles |
| `Z`, `X` | Subtitles earlier or later |
| `F`, `F11`, double-click | Full screen |
| `T` | Keep on top in a small window |
| `Q` | Queue |
| `I` | Details |
| `Ctrl+O`, `Ctrl+Shift+O` | Open a file, open a folder |
| `Ctrl+M` | Show or hide the menu bar |
| `Ctrl+,` | Preferences |
| `Ctrl+Shift+P` | Quick Actions |
| `F1`, `Ctrl+?` | Keyboard shortcuts |
| `Ctrl+W` | Close the window |
| `Ctrl+Q` | Quit |

Any key but `0` to `9` and `Escape` can be changed on the Keyboard page in Preferences.

## Files

| File | What |
| --- | --- |
| `~/.config/rivet-cinema/settings` | Volume, resume, hardware decoding, languages, subtitle size, repeat and shuffle, as `key=value` lines |
| `~/.local/state/rivet-cinema/positions` | Where each file was left, the newest 500 |
| `~/.cache/rivet-cinema/art/` | Covers taken from music files, for the desktop's player controls |

## Not yet

Streams and web addresses, a saved queue between runs, an equalizer, and a menu of chapters.

## Get it

The current downloads are on the [Cinema page](/cinema/), and Rivet Manager and its terminal version install and update it. To build it from source instead, run this from the top of a checkout of the [Rivetsoft Apps repository](https://github.com/rivetsoft/apps). It builds a release, puts the program in `~/.local/bin` and adds it to the app launcher:

```sh
utilities/rivet-dev install cinema
```

More is in the [Cinema README](https://github.com/rivetsoft/apps/blob/main/apps/rivet-cinema/README.md).
