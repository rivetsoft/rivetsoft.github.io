---
title: Share a plugin
description: How to get your plugin listed in the Marketplace and in Get Plugins, and how to update it.
---

Plugins are listed by pull request on [rivetsoft/plugins](https://github.com/rivetsoft/plugins).
Once yours is merged, it shows in the [Marketplace](/plugins/), in the apps' and Rivet Shell's
Get Plugins, and in `rivet-tui`.

## What a listing needs

- **An archive.** A `.tar.gz` of the plugin's folder, with `plugin.conf` at its top, at most
  32 MB, published at an `https` address such as a release on your repository. Symbolic links inside it may only point within the folder. `rivet-build plugin pack` makes one, with its SHA-256 beside it.
- **An open-source license**, as an SPDX expression such as `MIT` or `GPL-3.0-or-later`.
- **Its source**, at an `https` address where people can read it.

## Proposing it

Open a pull request on rivetsoft/plugins that adds your plugin to one list:

- `apps/registry.json` for a plugin for Rivet Notes, Rivet Edit or Rivet Files.
- `shell/registry.json` for a Rivet Shell plugin.

A plugin for both is listed in both. Each release names its version (the same as `version=` in
its `plugin.conf`), its download and its SHA-256. The pull request's check downloads your archive
and reads it with the apps' rules. Rivetsoft reviews every listing before it's merged.

[Sharing a plugin](/docs/labs/plugins/shell/#sharing-a-plugin) in the Rivet Shell guide walks through a whole listing, field by field.
[CONTRIBUTING](https://github.com/rivetsoft/plugins/blob/main/CONTRIBUTING.md) in
rivetsoft/plugins says what a review looks for.

## Updating it

Publish the new archive, then open another pull request that adds its release at the top of your
plugin's releases. It's reviewed like the first. Once it's merged, people who have your plugin get an Update button.

If a release turns out to be harmful, Rivetsoft revokes it, and it's turned off wherever it's
installed. Publish a fixed release to bring your plugin back.
