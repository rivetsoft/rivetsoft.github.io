---
title: Keeping it up to date
description: One pacman command updates CachyOS and the Rivet desktop on an installed Rivet Mixtape.
---

On an installed Rivet Mixtape, the Rivet apps are packages like everything else. One command updates CachyOS and the Rivet desktop together:

```sh
sudo pacman -Syu
```

It asks for your password, then brings every package up to date, the ones from Rivet's `[rivet]` repository included.

![Rivet Terminal after sudo pacman -Syu on an installed Rivet Mixtape: CachyOS's repositories and rivet are all up to date](../../../../assets/screenshots/mixtape-installed-update-wide.png)

There's no Rivet Manager on it, because pacman does the whole job. Rivet Manager leaves apps that pacman installed alone anyway.

## The live ISO

A running live session doesn't update itself, and a restart puts it back as it was. To try the newest Rivet apps live, download the ISO again: a new one comes out within a day of a Rivet package on it changing, from the [latest release](https://github.com/rivetsoft/rivet-mixtape/releases/latest).
