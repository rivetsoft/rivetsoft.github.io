---
title: Rivet Manager
description: How Rivet Manager installs and updates Rivetsoft's apps, which versions it offers, what it checks, and what to do when something goes wrong.
---

Rivet Manager installs and updates Rivetsoft's apps, and tells you when there's something new. It's optional: every app can still be installed by hand from its release. The current downloads are on the [Rivet Manager page](/manager/), and the usual way to start is its AppImage, from the [install page](/docs/apps/install/#get-started).

It was called Rivet Welcome before. A Rivet Welcome updates itself into Rivet Manager and keeps its settings, the versions you kept and the tray, and `rivet-welcome` still starts it.

![Rivet Manager with two updates ready](../../../../assets/screenshots/manager-apps-wide.png)

## The apps

Rivetsoft's apps each have a card: what's installed, what's out, and Install, Update, Open or Remove. The cards are grouped into Installed, Get more apps and Coming soon, with Utilities (Rivet Icons, Rivet Cursors, Rivet Fetch and [Rivet Build](/docs/labs/rivet-build/)) below them. Each card's badge says Stable or Alpha, from the release.

Rivet Shell and Softcore are pieces of the desktop, so Rivet Manager doesn't offer new installs of them. They come with the [Rivetsoft desktop](/docs/desktop/install/), and [Rivet Manager TUI](/docs/tui/) installs them on their own. A Softcore or Rivet Shell that Rivet Manager installed before stays under Desktop, where it keeps updating and can be removed.

- **Install** puts the program in `~/.local/bin` and the app in your launcher. It doesn't ask for a password.
- **Update All** installs every update in turn.
- **Remove** (in the card's menu) takes the program, its launcher entry and its icon. Its settings and your documents stay. Removing Rivet Files first stops it from being the Open and Save window, so other apps' file pickers keep working.
- **What's New** (in the card's menu) shows the release notes.
- **Keep This Version** (in the card's menu) holds an app where it is, and **Allow Updates** lets it move on again.

An app released after your copy of Rivet Manager shows up too, so nothing waits for Rivet Manager to learn its name. What the tray, [Rivet Manager TUI](/docs/tui/) or a terminal installs, updates or removes shows in the window a moment later.

### Apps installed another way

An app installed by Flatpak, Rivetsoft's pacman repository, a distribution package or a build in `/usr/local/bin` is shown with its version and where it came from, but never updated or removed here. Update it the way you installed it.

## The other views

- **Doctor** lists what the installed apps need from the system and don't have here, such as a library or a tool, with the command that installs it.
- **Burrow Bubble** pairs this computer with your own [Burrow Bubble](/docs/burrow-bubble/) server, and shows each installed app that syncs with its switches, its last sync and what AI may read.
- **Settings** has pages for Updates, Appearance, Where apps go, Online Accounts, AI Tools (what AI assistants may do with Rivetsoft's apps), Keyboard and About. Ctrl+, opens it, and F1 opens its Keyboard page, where any key can be changed.
- **Online Accounts** in Settings lists the Google, Microsoft and other accounts Rivetsoft's apps share, with Add Account, Reconnect and Remove. See [Connect your accounts](/docs/accounts/).
- **Plugins** lists the plugins for Rivet Notes, Rivet Edit and Rivet Files: the ones you have and the ones in the plugin list, with Install, Update, Remove and each one's switch. One install reaches every app a plugin adds to, and each stays off until you turn it on.
- **System** shows on Rivet Mixtape, and anywhere you turn system updates on. See System updates.

## Which versions

**Versions** in Settings decides what's offered:

- **Stable:** each app's stable releases, or its alpha versions while it has no stable release yet.
- **Alpha:** every release, alpha versions included. They're newer and less tested.
- **Edge:** a build of each app's newest code, made every night and shown by its commit and day. An app with no edge build gets its newest release. Going back from Edge replaces the edge builds with the channel's releases, even though their numbers are lower.

An app can follow a per-app channel, set with `rivet-tui channel APP CHANNEL` (`default` puts it back on Rivet Manager's). Its badge shows that channel.

![Rivet Manager's Settings on the Updates page: the tray, notifications, which versions to install and how often to look](../../../../assets/screenshots/manager-settings-wide.png)

## What it checks

Rivet Manager changes nothing until a download is complete and checked, so a failure leaves the version you had.

1. It looks for the archive with the app's exact name for this computer, and refuses a release that has no SHA-256 sum published beside it.
2. Before downloading, it checks there's room on the disk and that it can write to the folder the programs go in.
3. It downloads, carrying on from where it stopped if the connection drops (up to four tries), and checks the archive against its sum.
4. It runs the installer that comes in the archive, then asks the new program its version. If either fails, the version you had before is put back, file by file, so the app is never missing, even if the window closes halfway.

One app is worked on by one Rivet Manager at a time, so the window, the tray and the terminal never install the same app at once.

## The tray

The tray icon starts when you sign in. It looks for new versions then and every few hours, shows a dot when there are some, and sends a notification once. Click it to open the window. Its menu has Open Rivet Manager, Check for Updates, Install the Update (or Install N Updates) and Quit.

It works in Rivet Shell's panel and in any tray that speaks StatusNotifierItem, such as KDE's and waybar's. In Settings you can turn it off, turn off the notification, and choose how often it looks: every 3, 6 or 12 hours, every day, or only when you sign in.

## System updates

On Rivet Mixtape, Rivet Manager is the system's updater too. Its System view lists what would change and how much it downloads, and one Update Now covers the CachyOS, Arch and Rivetsoft packages and your Flatpak apps. It says beforehand when a restart will follow, and afterwards lists any settings files left to merge. The tray shows when system updates are ready, and its notification has an Update button.

On other systems this is off. Settings' Updates page names the updater you already have, such as GNOME Software or Discover, with a button that opens it. Turning on Update the system from Rivet Manager switches to Rivet Manager's own updater, through PackageKit, or pkg on FreeBSD. Looking for updates never asks for a password and never changes the system. An image-based system such as Silverblue updates as a whole, so the switch isn't offered there.

## Building from source

On Linux, any app in the list can be built on your computer instead of downloaded. Choose Build from Source… in a card's menu, or turn on Build apps from source on Settings' Updates page to build them all. A card's Download Instead turns it back off for that one.

Before a build, Rivet Manager lists what it needs (git, Rust, a C compiler and the app's system libraries) with the command that installs anything missing. It shows the build's progress with a button to cancel, and a canceled or failed build leaves the installed version in place. What was compiled is kept for the next build and can take a few gigabytes. The Building card in Settings says how much, with a button that removes it.

## When something goes wrong

- **The download stopped.** It's tried four times, carrying on from where it stopped. If it still fails, the half download is kept in `~/.cache/rivet-manager/downloads`, and the next try carries on from there.
- **"Doesn't match its checksum" or "has no checksum".** The archive is refused. Try again; if it keeps happening, the release itself is broken, so [report it](https://github.com/rivetsoft/apps/issues).
- **Not enough space, or the folder isn't yours to change.** Free some space, or fix the owner of `~/.local/bin`, and try again. Nothing was downloaded.
- **The installer failed.** The version you had is put back, and the message ends with the installer's last line of output.
- **GitHub's limit on checks is used up.** Without a token, GitHub answers 60 requests an hour from one address, and the message says when you can check again. To raise the limit to 5,000, set `GITHUB_TOKEN` to any GitHub token; it needs no scopes.
- **"Another Rivet Manager is installing or removing it right now".** Wait for the other one (the tray, the window or a terminal) to finish, then try again.

## AI tools

AI assistants can use Rivet Manager to see which of Rivetsoft's apps and plugins you have, install, update and remove them, turn plugins on or off, keep an app at a version, and check what your apps are missing. The command is `rivet-manager mcp`, a tool server that speaks MCP over standard input and output. With Ask first on, which is the default, your AI app asks you before a change. Removing something always asks.

`rivet-manager mcp --all` also offers the tools of your other Rivetsoft apps that have them. The AI Tools page in Settings has a switch for each tool and for Ask first, and it copies the lines your AI app's settings need. [Connect an AI app](/docs/ai-tools/) has the setup.

## From a terminal

```sh
rivet-manager                # the window (and the tray, when it's on)
rivet-manager --tray         # only the tray
rivet-manager mcp            # AI tools, over MCP
rivet-manager list           # every app: installed and released versions
rivet-manager check          # look for updates (exit status 2 when there are some)
rivet-manager install notes edit
rivet-manager update         # install every update
rivet-manager remove ftp
rivet-manager remove-welcome # remove a Rivet Welcome still here from before the rename
rivet-manager --install-desktop-entry
```

It needs `curl`, `tar` and `sha256sum`, which nearly every Linux system has.

## Where things are

| What | Where |
| --- | --- |
| Settings | `~/.config/rivet-manager/settings` |
| The tray's sign-in entry | `~/.config/autostart/rivet-manager-tray.desktop` |
| The last releases list | `~/.cache/rivet-manager/releases.json` |
| Downloads in progress | `~/.cache/rivet-manager/downloads` |
| Programs it installs | `~/.local/bin` (or `$XDG_BIN_HOME`) |

The [Rivet Manager README](https://github.com/rivetsoft/apps/blob/main/apps/rivet-manager/README.md) has the settings for testing against another repository.
