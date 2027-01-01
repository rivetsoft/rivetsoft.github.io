---
title: Keeping it up to date
description: One pacman command updates CachyOS and the Rivetsoft desktop on an installed Rivet Mixtape.
---

On an installed Rivet Mixtape, Rivetsoft's apps are packages like everything else. One command updates CachyOS and the Rivetsoft desktop together:

```sh
sudo pacman -Syu
```

It asks for your password, then brings every package up to date, the ones from Rivetsoft's `[rivet]` repository included.

![Rivet Terminal after sudo pacman -Syu on an installed Rivet Mixtape: CachyOS's repositories and rivet are all up to date](../../../../assets/screenshots/mixtape-installed-update-wide.png)

Rivet Manager does the same job without the terminal: its System view shows what would change and how much it downloads, and Update Now runs that one `pacman -Syu`, then updates any Flatpak apps.

## The live ISO

A running live session doesn't update itself, and a restart puts it back as it was. To try the newest Rivetsoft apps live, download the ISO again: a new one comes out within a day of a Rivetsoft package on it changing, from the [latest release](https://github.com/rivetsoft/rivet-mixtape/releases/latest).
