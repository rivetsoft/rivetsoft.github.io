---
title: Writing a plugin
description: Where to start with a plugin for Rivet Shell, Rivet Notes, Rivet Edit or Rivet Files, in any language.
---

A plugin is a folder with a `plugin.conf` and, usually, a program.

- **For Rivet Shell**, the program prints what the panel item and its menu show, one line of JSON
  at a time. [Writing a Rivet Shell plugin](/docs/labs/plugins/shell/) is the whole guide.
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

When it's ready, [share it](/docs/labs/plugins/sharing/) to have it listed in the Marketplace and in
Get Plugins.
