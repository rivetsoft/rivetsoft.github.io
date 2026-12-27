---
title: How plugins stay safe
description: What a plugin's badges mean, the sandbox the apps run plugins in, and how listed plugins are reviewed and revoked.
---

A plugin says what it may see and change, and you see that on its badges in the
[Marketplace](/plugins/) and in Get Plugins before you install it. A plugin with no badge asked
for nothing.

## The badges

| Badge | What it means |
| --- | --- |
| Reads | Reads the file or note you have open |
| Changes | Changes the file or note you have open |
| Network | Uses the internet |
| Apps | Sees which apps are installed |
| Opens Apps | Opens apps, files and folders |
| Pins | Sees and changes the dock's pinned apps |
| Recent Files | Sees your recent files |
| Your Name | Sees your name and picture |
| Power | Locks, suspends, and asks to log out, restart or shut down |
| Super Key | Opens when you tap the Super key |

Reads, Changes and Network are for plugins for the apps. The rest are what a Rivet Shell plugin
asks Rivet Shell for.

## The sandbox in the apps

Rivet Notes, Rivet Edit and Rivet Files hold a plugin to its badges. One without Reads never gets
the text of what you have open, whatever it asks for. On Linux, its program also runs in a
sandbox:

- With **bubblewrap** installed (it comes with Flatpak), the plugin sees the system's folders and
  its own folder read-only, an empty home folder, a temporary folder of its own and the files
  you give it. Without Network, it has no internet.
- Without bubblewrap, the apps use **Landlock**, which is in the Linux kernel. It keeps the
  plugin to the same folders. It can cut off the internet only on Linux 6.7 and later.
- Under either, the plugin can't reach your session bus, Wayland, X11 or the compositor.
- Where neither works, a plugin that runs a program shows "No sandbox here" on its row and doesn't start. Run Without a Sandbox lets it run with your own access, until you turn that off.

On FreeBSD, the apps hold a plugin to its badges, but don't sandbox it yet.

## Rivet Shell plugins

Rivet Shell doesn't sandbox its plugins. A Rivet Shell plugin's badges say what it asks the shell
for, and the shell holds it to that, but its program can do anything you can on your computer.

## The list

Every plugin in the Marketplace and in Get Plugins is in
[rivetsoft/plugins](https://github.com/rivetsoft/plugins):

- Rivetsoft reviews every listing and every update before it's listed.
- Every listed plugin is open source, so you can read what it does.
- Each release is pinned by its SHA-256, and an app or the shell refuses a download that doesn't
  match.
- When a release turns out to be harmful, it goes on the revoked list. The apps and Rivet Shell
  turn it off where it's installed, keep it off and stop offering it.

Review only goes so far, and a third-party plugin is still someone else's code. Read a plugin's source before you turn it
on, and turn on only the ones you trust.
