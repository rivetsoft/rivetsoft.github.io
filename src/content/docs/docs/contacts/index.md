---
title: Rivet Contacts
description: People you write to and meet, kept as vCard files that Rivet Mail and Rivet Calendar read too.
---

Rivet Contacts keeps the people you write to and meet as vCard files on this computer. Rivet Mail and Rivet Calendar read the same files when they suggest an address.

Rivet Contacts is in early alpha and isn't released yet. See [Get it](#get-it).

![Rivet Contacts with a contact open](../../../../assets/screenshots/rivet-contacts-wide-light.png)

## Getting started

```sh
rivet-contacts                       # the window
rivet-contacts people.vcf            # open, and import that file
```

Address books and groups are in the sidebar. The list has search and a letter jump. A contact has a name, emails, phones, addresses, a birthday, an organization, notes and a photo.

## What it does

- **Address books.** Each is a folder of `.vcf` files, the layout khard and vdirsyncer use, so either can share the folders. A card is read and written without dropping a field Rivet doesn't show.
- **Opening someone.** An email starts a new message in Rivet Mail when it's installed, and otherwise in your mail app. A phone number and an address open in the app set for them.
- **Import and export** a `.vcf` file, with one contact or many.
- **Duplicates.** Find two contacts that share an email or a phone, and merge them. Both sides' emails, phones and notes are kept.
- **Accounts.** Sync both ways with a CardDAV server, Google or Microsoft. This is new and has only been tested against stand-in servers. [Connect Google and Microsoft accounts](/docs/accounts/) has the steps for each provider.
- **On Rivet Shell's panel.** Turn on Contacts in Settings, Plugins. People are listed under `@contacts` in the launcher, and choosing one opens them here.

## Keys

| Key | What |
| --- | --- |
| `Ctrl+N` | New contact |
| `Down`, `J` | Next contact |
| `Up`, `K` | Previous contact |
| `Esc` | Clear the search, or go back to the list |
| `F9` | Show or hide the sidebar |
| `Ctrl+M` | Show or hide the menu bar |
| `Ctrl+,` | Preferences |
| `Ctrl+Q` | Quit |

## Files

| File | What |
| --- | --- |
| `~/.config/rivet-contacts/settings` | Settings, as `key=value` lines |
| `~/.local/share/rivet-contacts/` | A folder of `.vcf` files for each address book |

## Not yet

Burrow Bubble address books, and a history of when you were last in touch.

## Get it

Rivet Contacts is in early alpha and isn't released yet. To build it from source, run this from the top of a checkout of [Rivet's apps repository](https://github.com/rivetsoft/apps). It builds a release, puts the program in `~/.local/bin` and adds it to the app launcher:

```sh
utilities/rivet-dev install contacts
```

More is in the [Contacts README](https://github.com/rivetsoft/apps/blob/main/apps/rivet-contacts/README.md).
