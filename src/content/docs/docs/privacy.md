---
title: Privacy
description: Rivetsoft's apps have zero telemetry. Here is everything they send over the network, when, and how to stop it.
---

Rivetsoft's apps have zero telemetry. Nothing about you or how you use the apps is collected or sent anywhere: no usage counts, no IDs and no crash reports. There is no Rivetsoft server for them to send anything to.

They do go online for things you'd expect, like updates, the weather or syncing a calendar. This page lists every one of them, checked against the code. Where one is on before you set anything up, the table says so.

## What goes online

| What | When | Where to | What it sends | How to stop it |
| --- | --- | --- | --- | --- |
| Rivet Manager's update check | **On from the start.** Opening Rivet Manager checks once. Its tray icon, on unless you turn it off, checks at sign-in and every 6 hours | GitHub's list of Rivetsoft releases | A request naming the program and its version, such as `rivet-manager/0.5.0`. No ID | In Rivet Manager's Settings, turn off "Keep Rivet Manager in the tray", or set "Look for updates" to only when you sign in |
| Installing and updating apps | When you choose Install or Update in Rivet Manager, or run `rivet-tui` | GitHub releases. Each download is checked against its sha256 | The same program name and version | Don't install or update |
| Building an app from source | When you run `rivet-tui build` | The apps repository on GitHub, with `git` | What `git` sends | Don't build |
| Cover art in Rivet Shell | **On from the start.** When a music player says its cover is on the web, the shell downloads it once into its cache | The address the player gave, such as Spotify's image server. Never a Rivetsoft server | A plain request for that picture | No switch yet. Players that keep their covers on your computer never trigger it |
| The weather | Only once you choose a place and put the weather on a panel or the desktop | Open-Meteo, which needs no account | The place you chose, to about 100 meters, or the name you type while you search | Take the weather off the panel and the desktop |
| AI usage on the panel | Only once you add the AI usage item to a panel, and only for the AI tools you're signed in to | Each tool's own service: Anthropic, OpenAI, xAI, OpenRouter or DeepSeek | Your own sign-in, to that service only | Take the item off the panel, or turn a service off in the item's settings |
| Plugin store | When you open Settings → Plugins, or install or update a plugin | Rivetsoft's plugin list on GitHub, then the release file and download each plugin's author named | A request naming Rivet Shell and its version | Don't open the store |
| Calendar accounts and feeds | Once you add a CalDAV, Google or Microsoft account or subscribe to a feed. Accounts sync every 5 minutes while Rivet Calendar is open (every 10 from its panel plugin), a few seconds after you change an event, and when you sync by hand. Feeds are looked at every 10 minutes | Your own server, Google, Microsoft or the feed's address | Your own sign-in and your events, to the account they belong to | Remove the account or the subscription |
| Burrow Bubble | Only once you pair the computer with a Burrow Bubble server. Pairing sends this desktop's colors, so the server's web app can follow them. Everything else waits until you turn on an app's sync or move your Rivets there | Your own Burrow, never Rivetsoft's. Rivetsoft doesn't host it for anyone | This desktop's colors, and what you turned sync on for: those vaults, calendars, bookmarks, settings or Rivets | Turn the app's sync off, or forget the server in Preferences |
| Site icons in Rivet Bookmarks | **On from the start.** Once for each bookmark without an icon of its own | The bookmarked site | A plain request for its page and its icon | No switch yet. A bookmark given a picture of its own never triggers it |
| Rivet Mail | Once you add an account. New mail is checked every 10 minutes, and when you sync by hand | Your mail provider | Your sign-in and your mail | Remove the account |
| Rivet Contacts accounts | Once you add a CardDAV, Google or Microsoft account. It syncs every 5 minutes while Rivet Contacts is open | That account | Your sign-in and your contacts | Remove the account |
| Rivet Recap | Only when you choose a transcription or summary service, or download a model | The service you chose; Hugging Face and GitHub for models | The recording or its text, to the service you chose | Transcribe on this computer, and leave summaries off |
| Riveting | When you write to a Rivet | Your own AI provider, through its command (`claude`, `codex`, `grok` or `opencode`), and the integrations you added | Your messages and what the Rivet reads for them | Don't write to a Rivet |
| Git in Rivet Edit | When you choose Fetch, Pull or Push | The repository's own remote | What `git` sends | Don't choose them |
| Rivet FTP, and network places in Rivet Files | When you connect to a server | That server | What SFTP or the mount sends | Disconnect |
| Links | When you click one, such as Source code in About | Your browser opens it | Nothing from the app | |

[Softcore](/docs/softcore/), the compositor, has no network code at all.

## Crash reports

When an app crashes, it saves a report on your computer, in `~/.local/state/` under the app's name. Names, file paths and server addresses are taken out before it's written, and the 20 newest are kept. Nothing is sent.

On the next start the app shows the report once and says so. From there you can copy it, open its folder, or choose Report on GitHub, which opens a new issue in your browser with the report filled in. You read it over and send it from your own GitHub account, or close the tab.

## The website

This website is separate from the apps, and it counts visits with a counter we host ourselves, as [its privacy page](/privacy/) explains.
