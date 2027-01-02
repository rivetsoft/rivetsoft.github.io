---
title: Plugins
description: What plugins add to Rivet Shell, Rivet Notes, Rivet Edit and Rivet Files, how to get them, and where to read about writing one.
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

A plugin is a folder with a `plugin.conf` and, usually, a program. [Writing a plugin](/docs/labs/plugins/) in the Labs docs has the guides, and how to [share yours](/docs/labs/plugins/sharing/).
