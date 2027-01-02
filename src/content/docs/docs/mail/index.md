---
title: Rivet Mail
description: A mail client for Google, Microsoft and any IMAP and SMTP account, read as conversations and kept on this computer.
---

Rivet Mail reads Google, Microsoft and any IMAP and SMTP account as conversations. Mail is kept on this computer, so the window opens at once and reads offline.

Rivet Mail is in early alpha and isn't released yet. See [Get it](#get-it).

![Rivet Mail with a conversation open](../../../../assets/screenshots/rivet-mail-wide.png)

## Getting started

Open Rivet Mail and add an account. Google and Microsoft sign in in your browser, and the sign-in is shared with Rivet Calendar, so an account used in both signs in once. Any other address signs in with a password, kept in the keyring. Its servers are found from the address, and **Server settings** shows them to check or change.

Gmail takes an app password, and Microsoft and Google can sign in with your own app: [Connect your accounts](/docs/accounts/) has the steps, and an account added there is ready in Rivetsoft's other apps.

```sh
rivet-mail                                 # the window
rivet-mail mailto:sam@example.org          # write to someone
rivet-mail account                         # the accounts
rivet-mail sync                            # bring every account's new mail down now
rivet-mail --search lunch                  # the window, searching
```

## Reading

- **Conversations.** Messages are grouped by the replies they answer, and your own replies from Sent show in place. Older messages fold to one line.
- **Offline first.** Read, star, archive and delete apply at once, and go to the server at the next sync. Mail that can't be sent waits and goes with the next sync.
- **New mail** comes in as it arrives on servers that can say so, and every 10 minutes otherwise, with a notification.
- **Private by default.** Pictures from the internet stay hidden until you choose **Show Images**. Preferences, Reading can show them for people you've written to. Tracking pixels are removed, and links lose their `utm_` tracking.
- **Newsletters and promotions** leave the inbox for views of their own. Unsubscribe in one click, and clean up a sender's mail from **Senders**.
- **Many conversations at once.** Pick them with `Ctrl`-click, `Shift`-click or `Ctrl+A`, then archive, delete, move, mark, star or junk them together, with one Undo.

## Search

Search covers the mail kept on this computer, with filters:

| Filter | Finds |
| --- | --- |
| `from:`, `to:`, `subject:` | Who it's from or to, and words in the subject |
| `is:unread`, `is:starred`, `is:newsletter` | Unread, starred or newsletter mail |
| `has:attachment` | Mail with attachments |
| `after:`, `before:`, `newer_than:30d`, `older_than:30d` | Mail by date |
| `in:` | One folder, including Trash and Junk |

## Writing

Write, reply, reply to all and forward, with attachments, from any of your accounts. Email links open here once Rivet Mail is the app for them (`rivet-mail --install-desktop-entry` sets that).

Format with bold, italic, links, lists and quotes from the bar under the text, or `Ctrl+B`, `Ctrl+I` and `Ctrl+K`. Messages go as HTML with a plain-text copy; Plain Text in the composer's menu sends plain text alone.

## On Rivet Shell's panel

Turn on the Mail plugin in Rivet Shell's Settings, Plugins. The panel shows the unread count, and its menu the newest unread messages. The launcher has **Write a Message**, and `@mail` finds messages by subject and sender. The plugin brings new mail down while the window is closed too.

## AI tools

`rivet-mail mcp` is a tool server for AI assistants (MCP, over standard input and output). It reads the mail kept on this computer, so it works with Mail closed. `rivet-tui mcp` offers the same tools with the other apps'.

| Tool | What |
| --- | --- |
| `mail_latest`, `mail_unread` | The newest or unread messages |
| `mail_read` | One message, or its whole conversation, as text |
| `mail_search` | The search bar's filters |
| `mail_list_accounts`, `mail_list_folders` | The accounts and their folders |
| `mail_mark`, `mail_archive`, `mail_move` | Read, starred, archived or moved |
| `mail_draft` | A new message or a reply, kept as a draft |
| `mail_send` | Sends a draft, and always asks you first |

Preferences, AI Tools turns them on or off, one by one, and whether a change waits for your OK.

## Keys

| Key | What |
| --- | --- |
| `Ctrl+N` | Write a message |
| `F5` | Check for mail |
| `Ctrl+F` | Search |
| `Ctrl+A` | Select all |
| `Ctrl+R` | Reply |
| `Ctrl+Shift+R` | Reply to all |
| `Ctrl+L`, `Ctrl+Shift+F` | Forward |
| `Ctrl+Enter` | Send the message |
| `J`, `K` | Next or previous conversation |
| `E`, `A` | Archive |
| `#`, `Delete` | Delete |
| `Space`, `X` | Pick a conversation, or unpick it |
| `V` | Move to a folder |
| `S` | Star or unstar |
| `Shift+I`, `Shift+U` | Mark as read, mark as unread |
| `!` | Junk or not junk |
| `Alt+1` to `Alt+9` | Go to a tab |
| `Ctrl+M` | Show or hide the menu bar |
| `Ctrl+,` | Preferences |
| `F1` | Keyboard Shortcuts, where you can change any key |
| `Ctrl+Q` | Quit |

## Files

| File | What |
| --- | --- |
| `~/.config/rivet-mail/settings` | Settings, as `key=value` lines |
| `~/.local/share/rivet-mail/` | Your mail, kept as plain files |

Passwords and sign-ins are kept in your system keyring.

## Not yet

Accepting invitations and PGP.

## Get it

Rivet Mail is in early alpha and isn't released yet. To build it from source, run this from the top of a checkout of the [Rivetsoft Apps repository](https://github.com/rivetsoft/apps). It builds a release, puts the program in `~/.local/bin`, adds it to the app launcher and makes it the app for email links:

```sh
utilities/rivet-dev install mail
```

A build without Rivetsoft's Google and Microsoft client IDs, which aren't in the repository, asks for your own the first time you add one of those accounts. More is in the [Mail README](https://github.com/rivetsoft/apps/blob/main/apps/rivet-mail/README.md).
