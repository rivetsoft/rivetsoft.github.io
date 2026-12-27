---
title: "Obsidian vs Logseq vs Rivet Notes: files, outliners and where your notes live"
shortTitle: Notes vs Obsidian, Logseq
description: "Obsidian vs Logseq in 2026: Markdown files or a database, sync, phones, plugins and price, and where Rivet Notes, a notes app for Linux, fits beside them."
date: 2026-12-18
author: ulinaaron
category: comparisons
keywords:
  - Obsidian vs Logseq
  - Obsidian alternative
  - Logseq alternative
  - Logseq DB version
  - Markdown notes on Linux
  - local-first notes
  - outliner notes app
  - Rivet Notes
cover: ../../assets/screenshots/notes-live-wide.png
coverAlt: Rivet Notes, a Markdown notes app for Linux, showing a note with typed properties, a todo list, and Peek with its backlinks
---

Obsidian and Logseq are the two names most people land on when they want notes that live on their own computer. They started out close, with Markdown files and `[[double brackets]]`, and in 2026 they're further apart than ever. This post compares the two as they are today, adds Rivet Notes, the notes app of the Rivet family, and says where each one is the better pick.

It isn't a contest, and every fact about Obsidian and Logseq comes from their own sites, docs and repositories, linked as we go and checked on the date above. Both change quickly, so if something here is out of date, [open an issue](https://github.com/rivetsoft/rivetsoft.github.io/issues) and we'll fix it. Their screenshots are on their own sites: [Obsidian](https://obsidian.md) and [Logseq](https://logseq.com).

**The big change this year.** Logseq 2.0 stores your notes in a database instead of Markdown files, and the file-based app now lives on as a separate one, Logseq OG ([the announcement](https://logseq.io/page/b2ad9ce1-9cb7-4436-8083-54cb4516d324/df4dc09d-0a12-4c87-904e-22a9bf4c350a)). Most of what you read about Obsidian vs Logseq was written before that.

## At a glance

| | Your notes are | Built with | License | Runs on |
| --- | --- | --- | --- | --- |
| **Obsidian** | Markdown files in a folder | Electron ([installer updates](https://obsidian.md/help/Getting+started/Update+Obsidian)) | Proprietary, free for any use ([license](https://obsidian.md/license)) | Linux, Windows, macOS, iOS, Android ([download](https://obsidian.md/download)) |
| **Logseq** | A database, SQLite underneath ([DB version](https://github.com/logseq/docs/blob/master/db-version.md#export-and-import)) | ClojureScript on Electron ([repository](https://github.com/logseq/logseq)) | AGPL-3.0 | Linux, Windows, macOS, and the web at [app.logseq.com](https://app.logseq.com/); phones in testing |
| **Logseq OG** | Markdown or Org files in a folder ([repository](https://github.com/logseq/og)) | ClojureScript on Electron | AGPL-3.0 | Desktop and phones ([README](https://github.com/logseq/og#readme)) |
| **Rivet Notes** | Markdown files in a folder | Rust and egui, no Electron | MIT or Apache-2.0 | Linux |

## Obsidian

[Obsidian](https://obsidian.md) keeps a vault: a folder of plain Markdown files, with its settings in a `.obsidian` folder. It's free for any use, work included, since the commercial license became optional in February 2025 ([announcement](https://obsidian.md/blog/free-for-work/)). It isn't open source.

- **What's in it:** links and backlinks, a graph view, Canvas for laying notes out on a board, Bases for table views of your notes' properties, daily notes, templates, slides and an audio recorder, all as core plugins ([core plugins](https://obsidian.md/help/plugins)).
- **Plugins:** the community directory lists 11,830 plugins and 1,111 themes ([community](https://community.obsidian.md/)).
- **Phones:** free apps for iOS and Android, community plugins included ([mobile](https://obsidian.md/mobile)).
- **Sync and publishing:** Obsidian Sync is $4 a month billed yearly, end-to-end encrypted, with one vault and 1 GB on Standard and up to 10 vaults and 100 GB on Plus. Publish is $8 a month per site ([pricing](https://obsidian.md/pricing), [plans](https://obsidian.md/help/sync/plans)).
- **On Linux:** AppImage, deb and Snap, and a Flatpak kept by the community ([download](https://obsidian.md/download)).

**The better pick when** you want the most complete notes app there is, on every computer and phone you own, with a plugin for anything. For most people asking "Obsidian or Logseq?", it's the answer.

## Logseq

[Logseq](https://logseq.com) is an outliner: every line is a block you can fold, move, link to and zoom into, and the day starts on a journal page. Since 2.0 those blocks live in a database, and a page and a block are both "nodes" with typed properties and tags ([DB version](https://github.com/logseq/docs/blob/master/db-version.md)). It's open source under the AGPL.

- **Status:** the current release is 2.0.4, marked Beta Testing ([release](https://github.com/logseq/logseq/releases/tag/2.0.4)). Its README says the DB version is in beta and that "data loss is possible", so keep backups ([README](https://github.com/logseq/logseq#readme)).
- **Your files:** a graph is a SQLite database. You can export it as SQLite, as EDN, or as standard Markdown without block properties ([export](https://github.com/logseq/docs/blob/master/db-version.md#export-and-import)).
- **Logseq OG:** if you want Markdown files on disk, Logseq OG keeps them, with security and Electron updates but no new features ([announcement](https://logseq.io/page/b2ad9ce1-9cb7-4436-8083-54cb4516d324/df4dc09d-0a12-4c87-904e-22a9bf4c350a)).
- **Phones:** the DB version's new iOS app is invite-only, and its Android app isn't open for testing yet ([iOS app](https://github.com/logseq/docs/blob/master/db-version.md#ios-app)).
- **Sync:** real-time sync and collaboration, end-to-end encrypted, for Open Collective backers ($5 a month) and sponsors ($15 a month), or on a server you host ([sync](https://github.com/logseq/docs/blob/master/db-version.md#sync)).
- **Plugins:** the marketplace has hundreds of plugins and themes, and 65 or more of them work with DB graphs so far ([marketplace](https://logseq.github.io/marketplace/), [plugins](https://github.com/logseq/docs/blob/master/db-version.md#plugins)). There's also an MCP server for AI assistants ([MCP](https://github.com/logseq/docs/blob/master/db-version.md#mcp-server)).

**The better pick when** you think in bullets: a journal page every day, blocks you link and reuse anywhere, queries over tags and properties, flashcards and PDF notes. Nothing else here is as much of an outliner. The DB version is where Logseq is going, and Logseq OG is there if you want files.

## Rivet Notes

![Rivet Notes showing a daily note with a paragraph, a journal block of todos and bullets with signifiers, and another paragraph under it](../../assets/screenshots/notes-journal-wide.png)

[Rivet Notes](/notes/) is the notes app of the Rivet family. A vault is any folder of `.md` files, and Notes keeps no database and no settings in it. Only Burrow Bubble sync adds a small `.rivet` folder. Folders that start with a dot, such as `.obsidian`, are left out, so it can open the same vault as Obsidian. It has stable releases for Linux.

- **Writing:** live mode shows Markdown rendered on every line but the one you're on, or source mode shows it as written. Frontmatter shows as typed properties: text, numbers, dates with a calendar, checkboxes, lists, tags and links.
- **Links:** `[[wiki links]]`, links to headings and to any block, `#tags` and a graph of the vault. Renaming a note updates every link to it. Templates read Obsidian's `{{date}}` and `{{title}}`.
- **Todos:** todos with a due date, priority and progress, gathered on a Todos page as a list or a board.
- **Peek:** a panel beside the note with its backlinks, links, a small graph of its neighbors and its properties.
- **Journal blocks:** for people who think in Logseq's bullets, an **alpha** module, off until you turn it on in Preferences. Any list becomes an outliner block between your paragraphs: bullets fold, move, indent and zoom with an outliner's keys, carry bullet-journal marks and get links of their own. The file stays a plain Markdown list. It works today, and it isn't stable yet.
- **With Rivet Shell:** its Notes plugin puts your open todos on the panel and makes a new note from the launcher.
- **AI Tools:** `rivet-notes mcp` lets an AI assistant search your vaults, read and write notes and tick todos. By default, it asks before it changes anything.
- **Sync:** [Burrow Bubble](/burrow-bubble/), the Rivet server you host yourself, syncs vaults between computers and shares a note by link. You can use it today if you run it yourself ([setup](/docs/burrow-bubble/self-hosting/), [repository](https://github.com/rivetsoft/burrow-bubble)), but it's early, not stable, and has no release yet. Any folder sync tool works too.

Under the hood it's Rust and egui, with no Electron and no web page inside, and it wears your desktop's colors like the other Rivet apps.

What it doesn't have yet: no phone app, no Windows or macOS, and no plugins of its own beyond the built-in modules.

*Update, December 26, 2026: Rivet Notes has had plugins since 0.9.0.*

*Update, December 27, 2026: journal blocks are out of alpha since Rivet Notes 0.12.0. They're a regular module now, still off until you turn them on.*

The search box finds titles, folders, tags and each note's first line, not every word inside your notes yet. There's no canvas, no flashcards and no PDF notes. And it has far fewer people using it than either of the others.

![The Todos page in Rivet Notes as a board, with To do, In progress and Done columns of cards](../../assets/screenshots/notes-todos-board-wide.png)

**The better pick when** you're on Linux and want your notes as plain Markdown you could open in anything else, with todos, a board and a bit of outliner where you want one, in an app that matches the rest of your desktop.

## In short

- **Obsidian** is the safe pick: every platform, a phone app, the biggest plugin library, and your notes stay Markdown files. Its code is closed, and its own sync is a paid add-on.
- **Logseq** is the pick for outliner people. Its new database version is in beta, its phone apps are in testing, and Logseq OG keeps the Markdown files for those who want them.
- **Rivet Notes** fits if you're on Linux and want plain Markdown folders with links, todos and a board, and don't need a phone app yet.

Obsidian and Rivet Notes both open a folder of Markdown as it is, and Logseq imports one, so trying another app costs an evening, not a migration.
