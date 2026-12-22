---
title: "Rivet progress, week of December 21: a gaming pass, a signed catalog and a little spring"
description: "Happy holidays. Softcore 0.4.1 is out with a gaming pass, Rivet Manager and rivetctl now fetch a signed app catalog, and Terminal's Tab stops drawing a focus ring."
date: 2026-12-22
author: ulinaaron
category: progress
keywords:
  - Rivet progress
  - Softcore gaming
  - Softcore Wayland compositor
  - Rivet Manager
  - rivetctl
  - Rivet Linux desktop
cover: ../../assets/softcore/strip.jpg
coverAlt: Softcore, the Rivet Wayland compositor, with Rivet Files, Rivet Terminal over Rivet Notes, and Rivet Edit in columns that run off both edges of the screen
---

Happy holidays from the Rivet crew. This covers the week of December 21, and it's a short one, but a few things landed that we're glad to have out before the year ends.

## Softcore's gaming pass is out

Softcore 0.4.1 went out as a pre-release on December 21. It's a gaming pass: while a window has the whole display, frames are drawn on time for the display's refresh, variable refresh rate can be turned on per display, every key can go to a game, and a game can tear if you ask for it. Mesa's drivers can send a fullscreen window straight to the screen with direct scanout.

Also merged this week, and in the next release: Softcore gets a little spring. Columns, workspaces and the overview go a little past their place and settle back. Windows close quicker and a new one opens with a small bounce. When the wallpaper or theme changes, window borders and Softcore's own panels fade to the new colors. A desktop that asks for less motion still gets none of the sliding.

## Rivet Manager and rivetctl fetch a signed catalog

Rivet Manager and rivetctl no longer carry the app catalog inside the program. They fetch it, and they take it only when it's signed with the catalog's public key. A catalog that doesn't check out is left alone. This is in the next release.

## Terminal stops drawing a focus ring on Tab

Press Tab into Rivet Terminal and the focus ring no longer draws around it. The same change covers the other places a terminal or an editor takes focus. This is in the next release.

## Also this week

- Rivet Fetch has a new icon on the site: a thrown tennis ball, with no mascot in it.
- Rivet Notes has spell check, using the dictionaries your system already has. It's in the next release.
- Rivet Shell's Settings has Simple and Advanced views. Simple groups the fine controls into a few named choices, and Advanced shows every setting one by one. New setups open in Simple. It's in the next release.

No dates for the next release. It's done when it's done.
