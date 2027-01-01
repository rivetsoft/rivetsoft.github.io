---
title: Signing in
description: What the Rivetsoft entry on your login screen starts, which apps open your files, and what runs when you sign in.
---

Your login screen lists Rivetsoft: one entry for the whole desktop. Softcore is the compositor underneath. It gets an entry of its own only when you [install Softcore on its own](/docs/elsewhere/#softcore-on-its-own).

## What starts

The Rivetsoft entry, `rivetsoft.desktop`, runs `rivetsoft-session`. That starts Softcore, which starts Rivet Shell and the session's services. If there's a Softcore in `~/.local/bin`, it runs before the one your packages installed.

| Variable | Value in the Rivetsoft desktop |
| --- | --- |
| `XDG_CURRENT_DESKTOP` | `Rivetsoft:softcore` |
| `XDG_SESSION_DESKTOP` | `rivetsoft` |

Both names are there so that what's made for the Rivetsoft desktop and what's made for Softcore find it.

## Which apps open what

In the Rivetsoft desktop, these open by default:

| What | Opens in |
| --- | --- |
| Folders | Rivet Files |
| Text and code | Rivet Edit |
| Markdown | Rivet Notes |
| PDFs and comics | Rivet Reader |
| Pictures | Rivet Long Shot |
| Archives | Rivet Vice |
| Calendars | Rivet Calendar |
| Terminal | Rivet Terminal |

Your own choices come first. Change them in Rivet Shell's [Settings](/docs/desktop/settings/), on the Default Apps page.

## Startup apps

Softcore runs the apps set to start when you sign in: the `.desktop` files in `~/.config/autostart` and `/etc/xdg/autostart`. Settings' Startup Apps page lists them.

## Coming from Softcore

If you signed in to Softcore before the Rivetsoft entry was there, Rivet Greeter offers Rivetsoft once. Pick Softcore after that and it stays picked.
