---
title: Plugins
description: What plugins add to Rivet Shell, Rivet Notes, Rivet Edit and Rivet Files, how to get them, and where to start writing one.
---

A plugin adds to an app without changing it. Plugins for Rivet Shell put items on its panel and
entries in its launcher. Plugins for the apps add cards to Rivet Notes' Peek, note templates, commands to Quick Actions, formatters to Rivet Edit and actions to Rivet Files' right-click menu.

Every plugin is its own program, written in any language, so one that crashes or hangs can't take
the app with it. A plugin does nothing until you turn it on.

The [Marketplace](/plugins/) lists them all: Rivetsoft's official plugins, and the ones other
people have shared.

## Getting one

- **In an app:** on the Plugins page of Preferences, choose Get Plugins. A plugin you install
  there reaches every app it adds to.
- **In Rivet Shell:** on Settings' Plugins page, choose Get Plugins.
- **In Rivet Manager:** its Plugins view lists what you have and what you can install.
- **In a terminal:** `rivet-tui plugin install ID` for the apps, or `rivet-shell plugin install ID`
  for Rivet Shell.

Each plugin shows what it may see and change before you install it.
[How plugins stay safe](/docs/plugins/safety/) explains those badges.

## Writing one

A plugin is a folder with a `plugin.conf` and, usually, a program.

- **For Rivet Shell**, the program prints what the panel item and its menu show, one line of JSON
  at a time. [Plugins and hooks](/docs/shell/plugins/) is the whole guide.
- **For the apps**, the program answers the app's requests in JSON-RPC, one message per line.
  Some plugins need no program at all: a note template is a Markdown file, and a formatter can
  run a tool you already have, such as `rustfmt`. The
  [plugin design](https://github.com/rivetsoft/apps/blob/main/docs/extensions.md) has every key
  and request, and the [extensions API](https://github.com/rivetsoft/apps/blob/main/docs/extensions-api.md)
  has the newer ones.

To start, copy one that comes with an app: Readability from Rivet Notes
([`apps/rivet-notes/data/plugins/readability`](https://github.com/rivetsoft/apps/tree/main/apps/rivet-notes/data/plugins/readability),
in Python) or Formatters from Rivet Edit
([`apps/rivet-edit/data/plugins/formatters`](https://github.com/rivetsoft/apps/tree/main/apps/rivet-edit/data/plugins/formatters),
with no program). Put the copy in `~/.local/share/rivet-plugins/` under a new name, then turn it on from the Plugins page of the app's Preferences. What your program prints to standard error shows in the
terminal you started the app from.

When it's ready, [share it](/docs/plugins/sharing/) to have it listed in the Marketplace and in
Get Plugins.
