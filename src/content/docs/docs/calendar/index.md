---
title: Rivet Calendar
description: A calendar in plain .ics folders, with CalDAV, Google and Microsoft accounts.
---

Rivet Calendar shows your days as a month, a week, a day or a list. Events are kept in plain `.ics` folders that vdirsyncer and khal share.

![Rivet Calendar's month view, with four calendars](../../../../assets/screenshots/rivet-calendar-wide.png)

## Events

Make, change and delete events, whole-day ones too. Repeat one every day, weekday, week, month or year, then change or delete a single occurrence or all of them. A rule made in another program is kept as it is, and so are alarms, attendees and anything else Rivet doesn't show.

Calendars are listed in the sidebar. Click one to show or hide it, right-click to rename it, recolor it or move it to the Trash, and use + to make another. The small month there marks the days with events.

## Meetings

Click an event to see its details: when it is, how it repeats, its calendar and place, who's invited and how they answered, and its notes with working links. **Edit** (or `E`) opens the editor.

An event on Google Meet, Zoom, Microsoft Teams, Webex, Jitsi Meet, Whereby, GoTo Meeting or Amazon Chime has a **Join** button, with **Copy Link** and its dial-in numbers ready to call. The service's own joining instructions are folded away under **Show Joining Details**.

An event you're invited to on a Google, Microsoft or CalDAV account shows **Going?** with **Yes**, **Maybe** and **No**. Your answer is saved to the event and sent with the next sync: Google and Microsoft tell the organizer, as do CalDAV servers that handle invitations, such as Nextcloud, Fastmail and iCloud. A server that doesn't keeps the answer without telling them. For a repeating event, choose **This One** or **Every One** (the default).

![A meeting's details in Rivet Calendar, with a Join Google Meet button, Going? with Yes, Maybe and No, and the guests and their answers](../../../../assets/screenshots/rivet-calendar-invite-wide.png)

## Reminders

An event's reminders show as notifications, even when Calendar is closed, with **Snooze** (10 minutes) and **Dismiss**. Click one to open its event. Each shows once, even when the event is in two calendars or the computer restarts.

The editor's **Remind** list sets one: when it starts, minutes, an hour or a day before, or for an all-day event, 9:00 on the day or the day before. Microsoft calendars sync it both ways. Opening Calendar starts `rivet-calendar reminders` with your session, and turning reminders off on Preferences' General page stops it.

## Search

`Ctrl+F`, or the magnifier in the toolbar, searches every calendar shown by title, place, notes and who's invited. Upcoming events come first, then earlier ones, each once at its next (or last) time. The arrow keys and `Enter`, or a click, open one on its day. `Esc` empties the box, then closes it.

## Accounts and subscriptions

Add an account from + beside Calendars:

- **CalDAV:** Nextcloud, Fastmail, iCloud (with an app password), Radicale and others. The password is kept in the keyring.
- **Google** and **Microsoft:** sign in in your browser. Calendars shared with you to look at stay read-only.

To add a Google or Microsoft account with your own app, or an iCloud, Yahoo or Fastmail account with an app password, see [Connect your accounts](/docs/accounts/).

Their calendars sync both ways, every 5 minutes and a few seconds after you change something. When an event changed on both sides, both changes are kept: a new time here and a new place there both stay. If both changed the same thing, the event keeps the server's, and this computer's version becomes a second event, named as a conflict copy, for you to keep or delete. Right-click one of its calendars to sync now or remove the account.

Subscribe to a feed (holidays, a shared calendar, a `webcal://` link) from the same + menu, or by opening the link with Rivet Calendar. It's read again every 6 hours. Opening an `.ics` file adds its events to a calendar you choose.

## Files

| File | What |
| --- | --- |
| `~/.local/share/rivet-calendar/NAME/` | A calendar: one `.ics` per event, its name in `displayname`, its color in `color` |
| `~/.config/rivet-calendar/accounts` | Accounts (passwords and sign-ins are in the keyring) |

## In Rivet Shell

Turn on **Calendar** in Settings, Plugins. Days with events get a dot in each calendar's color in the panel's calendar, and the chosen day's events are listed under the month. Click one to open it in Rivet Calendar.

## Keys

`T` today, `Left` and `Right` or `K` and `J` earlier and later, `D` `W` `M` `A` for the views, `N` or `Ctrl+N` a new event, `Ctrl+F` search, `Ctrl+S` saves the event you're editing, `Delete` deletes the open event, `F5` syncs, `Ctrl+W` closes the window and `Esc` closes the editor. `F1` lists them all, and you can change any of them there.

## In the terminal

```sh
rivet-calendar list 14                      # the next fortnight
rivet-calendar subscribe webcal://…/a.ics
rivet-calendar account add google
rivet-calendar sync
rivet-calendar reminders                    # reminders with no window (Calendar starts it)
```

## AI tools

`rivet-calendar mcp` is a tool server for AI assistants (MCP, over standard input and output). It reads the calendar folders, so it works with Calendar closed.

| Tool | What |
| --- | --- |
| `calendar_list_events` | The events in a span of days |
| `calendar_add_event` | Adds an event, repeating or not |
| `calendar_change_event` | Changes an event |

With Ask first on, which is the default, your AI app asks you before a change or a private read. The AI Tools page in Preferences has a switch for each tool and for Ask first, and it copies the lines your AI app's settings need.

`rivet-calendar mcp --all` also offers the tools of your other Rivetsoft apps that have them. [Connect an AI app](/docs/ai-tools/) has the setup.

## Get it

Rivet Calendar is an alpha: its releases are pre-releases. The current downloads are on the [Calendar page](/calendar/), and Rivet Manager and its terminal version install and update it. To build it from source instead, run this from the top of a checkout of the [Rivetsoft Apps repository](https://github.com/rivetsoft/apps). It builds a release, puts the program in `~/.local/bin` and adds it to the app launcher:

```sh
utilities/rivet-dev install calendar
```

A build of your own doesn't have Rivetsoft's Google and Microsoft client IDs, which aren't in the repository, so it asks for your own the first time you add one of those accounts (`rivet-calendar account add google --client-id ID`). The downloads have them.

More is in the [Calendar README](https://github.com/rivetsoft/apps/blob/main/apps/rivet-calendar/README.md).
