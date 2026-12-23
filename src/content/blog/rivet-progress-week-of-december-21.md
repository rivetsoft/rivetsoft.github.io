---
title: "Rivet progress, week of December 21: plugins, BSD and translations"
description: "Happy holidays. Plugins are coming to most apps, 16 apps run on FreeBSD, and the website now speaks four more languages."
date: 2026-12-22
author: ulinaaron
category: progress
keywords:
  - Rivet progress
  - Rivet plugins
  - FreeBSD
  - Rivet translations
  - Rivet Linux desktop
cover: ../../assets/softcore/strip.jpg
coverAlt: Softcore, the Rivet Wayland compositor, with Rivet Files, Rivet Terminal over Rivet Notes, and Rivet Edit in columns that run off both edges of the screen
---

Happy holidays from all of us at Rivetsoft. This week was mostly plumbing. Not glamorous, but three bigger things stand on it: plugins, BSD and translations.

## Plugins across most of the apps

This week a lot of shared groundwork is going in, so plugins can work across most of the major apps. None of it has shipped yet.

Rivet Shell already has [plugins](/plugins/), and its plugin guide explains how they work. The aim is the same kind of plugin across most of the apps.

## Running on BSD

We're also working on making the apps run on BSD. Sixteen apps already run on FreeBSD: Rivet Files, Notes, Edit, Terminal, FTP, Snip, Vice, Calendar, Color, Fetch, Long Shot, Reader, Cinema, Manager, rivetctl and the rivet command. Alpha downloads for FreeBSD come with the next releases.

Rivet Shell, Softcore and Rivet Greeter don't run on FreeBSD yet.

## Translations for the apps and the website

The website, docs included, is live in Spanish, German, French and Brazilian Portuguese. The language you pick carries across the site.

The apps are next, starting with Rivet Files and Rivet Manager. The translations are machine-drafted for now. Native speakers will be able to fix them soon.

## Also this week

- Softcore 0.4.1 is out as a pre-release. It's a gaming pass: frames are drawn on time for the display's refresh, variable refresh rate can be turned on per display, every key can go to a game, and Mesa's drivers can send a fullscreen window straight to the screen with direct scanout.
- Softcore gets a little spring, in the next release. Columns, workspaces and the overview go a little past their place and settle back, and windows close quicker. When the wallpaper or theme changes, window borders and Softcore's own panels fade to the new colors. A desktop that asks for less motion gets none of the sliding.
- In the next release, Rivet Manager and rivetctl download a signed list of apps instead of carrying one, so a new app shows up as soon as it's released.
- Pressing Tab in Rivet Terminal, Edit and Notes no longer draws a big outline across the text, in the next release.
- Rivet Fetch has a new icon on the site: a thrown tennis ball.
- Rivet Notes has spell check, using the dictionaries your system already has, in the next release.
- Rivet Shell's Settings has Simple and Advanced views, in the next release.

Enjoy the time off. We'll keep the plumbing warm.
