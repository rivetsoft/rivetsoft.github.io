---
title: Riveting
description: A chat with each of your Rivets, the AI helpers that answer through your own Claude, Codex, Grok or OpenCode.
---

Riveting is the window on your Rivets, and it works like a messaging app. Each Rivet is a chat with its own face, name and title. Rivets answer through the `claude`, `codex`, `grok` or `opencode` command already on your computer, with your own sign-in.

Riveting is in early alpha and isn't released yet. See [Get it](#get-it).

![Riveting with a chat open with a Rivet named Nova: a reply, a side conversation folded into one line, a Needs you card and Nova's details](../../../../assets/screenshots/riveting-chat-wide.png)

## Getting started

Install at least one of Claude Code, Codex, Grok or OpenCode, and sign in to it as you normally would. The first time Riveting opens, it asks what to call you and opens **Add a Rivet**: pick a face, a name, a starting role, what the Rivet is for, and its provider and model. Only a name is needed.

Each Rivet's process is kept apart from your own MCP servers, plugins, hooks and memory, and from the rest of your files.

## Chats and rooms

- **A chat** is you and one Rivet. When it needs another Rivet, it messages that Rivet on the side. Your chat shows one line saying so, which opens to show what they said.
- **Rooms** are group chats you make with several Rivets and a lead. The lead answers a message that names no one and hands parts on by @name. Typing @ lists the Rivets in the room.
- **Attach files** with the paper clip, by dropping them on the window, or by pasting. `Ctrl+V` pastes a copied picture.
- **Reply and react** from a message's menu. A reaction is light feedback the Rivet sees next time.
- **Search** (`Ctrl+F`) covers every chat, room and side conversation.

![A room in Riveting with several Rivets and a lead](../../../../assets/screenshots/riveting-room-wide.png)

## The board

The board holds everyone's cards in To do, Working, Needs you and Done. Each Rivet moves its own cards, and a card in Needs you shows the question it's waiting on.

![Riveting's board, with cards in To do, Working and Done](../../../../assets/screenshots/riveting-board-wide.png)

## Memory

Each Rivet keeps a memory of its own, and each room keeps a shared one. Both are plain Markdown files you can edit in the window or in Rivet Notes. When a Rivet notes something, the chat shows it, with Undo.

![A room's shared memory in Riveting, a plain Markdown file](../../../../assets/screenshots/riveting-memory-wide.png)

## Providers and models

Preferences, Providers shows Claude, Codex, Grok and OpenCode: whether each is installed and signed in, what to do if it isn't, a switch to turn it off, and a default model. Each Rivet can pick its own provider and model.

OpenCode reaches models the others don't offer, through OpenRouter with your own key:

1. Install OpenCode 2.0 or later from [opencode.ai](https://opencode.ai).
2. In Preferences, Providers, paste your OpenRouter key under OpenCode. It's kept in your system keyring and nowhere else. **Test** checks the key, at no cost.
3. Open **Models** and turn on the ones you want. Every model is off until you turn it on.

You pay OpenRouter for what your Rivets use, at its prices. Nothing goes through Rivetsoft.

The foot of the sidebar shows how much of your most-used plan limit is gone, read from your own sign-ins. Click it for each provider's limits and when they reset.

## A computer for a Rivet

A Rivet can have a computer of its own: a Linux container through Podman or Docker, where it runs commands and keeps files. Turn it on in the Rivet's details, beside its chat. **Watch Screen**, **Open Terminal** and **Show Files** look inside it. Its tools are listed with the Rivet's integrations in its details, and each can be turned off for that Rivet.

![Nova's details beside its chat: its computer turned on, with Watch Screen, Open Terminal and Show Files, and its integrations](../../../../assets/screenshots/riveting-computer-wide.png)

## Integrations

Preferences, Integrations is a library of services your Rivets can reach, such as GitHub, Stripe and Hugging Face, plus any MCP server at an address. Pick one, then paste its key or sign in in your browser. Keys go in your keyring, and Riveting asks before a Rivet changes something.

Google Calendar uses a Google account from this computer's accounts, or one you add there: see [Connect Google and Microsoft accounts](/docs/accounts/).

## Burrow Bubble

Preferences, Burrow Bubble pairs Riveting with your own [Burrow Bubble](/docs/burrow-bubble/) server and moves your Rivets there, so they keep working while this computer sleeps. Your Burrow's web app reaches them from a phone.

![Riveting's Preferences on the Burrow Bubble page, paired with a server, with Move My Rivets](../../../../assets/screenshots/riveting-cloud-wide.png)

## From a terminal

```sh
riveting say --to Nova "What's on the board today?"
riveting say --room Launch "Who has the release notes?"
```

`riveting say` sends a message and prints the answers and the board. `--server ADDRESS` sends it to your Burrow's Rivets.

## Keys

| Key | What |
| --- | --- |
| `Ctrl+N` | Add a Rivet |
| `Ctrl+Shift+N` | New room |
| `Ctrl+1` | Chat |
| `Ctrl+2` | Board |
| `Ctrl+3` | Memories |
| `Ctrl+4` | Files |
| `Ctrl+5` | Routines |
| `Alt+Up`, `Alt+Down` | Previous or next conversation |
| `Ctrl+F` | Search |
| `Ctrl+Up`, `Ctrl+Down` | Step through your messages |
| `Esc` | Stop the answer |
| `Ctrl+M` | Show or hide the menu bar |
| `F10` | Open the menus on the panel |
| `Ctrl+,` | Preferences |

## Files

| File | What |
| --- | --- |
| `~/.config/riveting/settings` | Riveting's settings, as `key=value` lines. No token is ever written here. |
| `~/.local/share/riveting/` | The Rivets, conversations, board and memories |

Keys and sign-ins are kept in your system keyring.

## Get it

Riveting is in early alpha and isn't released yet. To build it from source, run this from the top of a checkout of [Rivet's apps repository](https://github.com/rivetsoft/apps). It builds a release, puts the program in `~/.local/bin` and adds it to the app launcher:

```sh
utilities/rivet-dev install riveting
```

More is on the [Riveting page](/riveting/) and in the [README](https://github.com/rivetsoft/apps/blob/main/apps/riveting/README.md).
