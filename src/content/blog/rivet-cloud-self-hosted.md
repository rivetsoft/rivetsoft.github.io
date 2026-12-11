---
title: "Rivet Cloud: a self-hosted cloud for your apps and your AI agents, on your own server"
shortTitle: Where Rivet Cloud is going
description: Rivet Cloud is a self-hosted cloud for the Rivet apps and your AI agents. Your data stays on your server and never reaches ours. We don't have any.
date: 2026-12-02
author: Aaron Mazade
category: progress
keywords:
  - self-hosted cloud
  - self-hosted AI agents
  - private cloud for Linux
  - Rivet Cloud
  - self-hosted CalDAV and CardDAV
cover: ../../assets/blog/rivet-cloud-riveting.jpg
coverAlt: Riveting's Preferences on the Rivet Cloud page, paired with a self-hosted cloud server, with the Rivets ready to move there
---

_Rivet Cloud is now called [Burrow Bubble](/burrow-bubble/)._

Most clouds are a business built on holding your data. Rivet Cloud goes the other way. It's a self-hosted cloud you run on your own server, with your AI agents connected to it, and your data never reaches our servers, because we don't have any.

This post is about where Rivet is heading, not a release. Rivet Cloud is early alpha, held back from release, and you can build it from source today. Here's what it is, what already works, and what comes next.

## The idea: your own modern cloud

The goal is one place, yours, that keeps all of this:

- **Your Rivets.** Rivets are the AI agents in [Riveting](https://github.com/rivetsoft/apps/tree/main/apps/riveting). On your server they keep working while your laptop is shut, and you can talk to them from any of your devices.
- **Your desktop apps' data.** Notes, calendars, contacts, bookmarks and settings follow you between computers and phones.
- **As many devices as you like.** Each one pairs with a short code and can be signed out on its own.
- **Your friends and family, if you want.** If you're the one who runs the server, the people around you who wouldn't run one can have a Rivet Cloud of their own on yours.

Rivet Cloud is one program. It runs on a VPS, a box at home or a Coolify host, as a Docker image or a plain program. It's free, and it's the whole thing: there's no paid edition and nothing held back for one.

## Why self-host only

We could have built Rivet Cloud the usual way, as a service you sign up for, with plans and a server farm holding everyone's notes and chats. We didn't, on purpose.

- **No account with us.** There's no sign-up, no billing, and nothing that phones home. We don't host anyone's data, so there's no data of yours for us to keep safe, sell or lose.
- **Opt in, app by app.** No Rivet app needs Rivet Cloud. Nothing connects until you add a server, and even then each app's sync stays off until you turn it on. Forget the server and every app carries on with the files on your computer.
- **Plain files.** Your notes are a folder of Markdown, your calendars are `.ics` files and your contacts are `.vcf` files, in the same layouts the desktop apps use. One small database keeps the server's own records. A backup is a copy of one folder.

One honest note about AI. Your Rivets answer through a provider (Claude, Codex or Grok), signed in on your server with your own account. What you ask a Rivet goes to that provider, as it would from your desktop. Everything else stays on your server.

## What already works

All of this is on the main branch:

- **Rivets on the server.** Move your Rivets from Riveting's Preferences, and they live and run on your server: chats, rooms, the board and memory. The Riveting window and your phone both show them as they work.
- **A Rivet app for phones.** Open your server on your phone, pair it with a code and add it to the home screen. It has your Rivets, the board, your calendar, notes and bookmarks. Your own server sends its notifications, encrypted so your phone's push service can't read them.
- **Calendars and contacts** over CalDAV and CardDAV, so Rivet Calendar, your phone's own apps, Thunderbird and DAVx5 all work with it.
- **Notes, bookmarks and settings sync.** Rivet Notes syncs the vaults you pick, Rivet Bookmarks syncs your bookmarks and gives you a start page, and Notes, Edit and Terminal can share their settings between computers.
- **AI agents.** Claude, ChatGPT and other assistants can read and change your notes through your server, once you turn that on and approve each one.

![Riveting with a Rivet named Nova open, its details in the sidebar on the right, and Chat, Board, Memory and Files at the top of the left sidebar](../../assets/blog/rivet-cloud-chat.jpg)

![Rivet's phone app, with a Rivet named Nova planning a trip, answered from a self-hosted Rivet Cloud server](../../assets/blog/rivet-cloud-phone.jpg)

## Hosting for less technical friends

Running a server isn't for everyone. Rivet Cloud's answer is that one person runs it for a household or a small group.

- **Teammates.** The owner invites someone with a link or an eight-letter code. They get a Rivet Cloud of their own on that server, with their own Rivets, notes, calendars and devices, kept apart from everyone else's. The owner can set limits on storage, devices and Rivets.
- **The owner doesn't see inside.** On the server's page you see each person's name, devices and how much they keep, never what's in it.
- **Shares.** You can share one notes vault with someone who doesn't need a whole Rivet Cloud, to read or to change. They see that vault and nothing else of yours.

![The People section of a Rivet Cloud server's page, with the owner, a teammate with limits, and an invite](../../assets/blog/rivet-cloud-people.jpg)

![Sharing a notes vault from Rivet Cloud with someone new, to read it](../../assets/blog/rivet-cloud-share.jpg)

There's one thing to know when a friend hosts for you, the same as with any server: whoever runs the machine can read the files on its disk. So pick a host you trust, or run your own.

## What comes next

In this order:

1. **The rest of shares.** Sharing a room of Rivets, a calendar, an address book and a group of bookmarks, the same way vaults are shared now.
2. **Rivet computers.** A computer for your Rivets to work on, in a container on your server and later in a virtual machine. It stays off until you turn it on.
3. **A first release**, so Rivet Cloud can be installed without building it from source.

The [Rivet Cloud README](https://github.com/rivetsoft/apps/tree/main/apps/burrow-bubble) has the details of what's built and how it works.

The end goal is simple to say: manage your Rivets and all of your desktop apps' data from your own private cloud, on as many devices as you want, with room for the people you'd host. Rivet, the mascot, has already claimed the spare room on the server.

No dates. It's done when it's done.
