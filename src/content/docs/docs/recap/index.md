---
title: Rivet Recap
description: Records meetings on this computer, your microphone and what the computer plays, with notes you type as it records.
---

Rivet Recap records meetings on this computer: your microphone and what the computer plays, as two tracks, with notes you type while it records. It never joins a meeting or sends anything into one.

Rivet Recap is in early alpha and isn't released yet. See [Get it](#get-it).

![Rivet Recap recording a meeting, with the sound meters, notes and the transcript](../../../../assets/screenshots/rivet-recap-wide.png)

## Getting started

Recording needs PipeWire's tools (`pw-record` and `pw-dump`): `pipewire-utils` on Fedora, `pipewire` on Arch.

```sh
rivet-recap                # the window
rivet-recap --tray         # the tray icon, which records
rivet-recap record         # start recording
rivet-recap stop           # stop
```

The tray starts when you log in when that's on in Preferences. On Rivet Shell, the Recap plugin is a recording light on the panel, and `@recap` in the launcher.

## Recording

- Recap asks to record when another app holds the microphone, and stops a minute after that app lets go.
- A calendar event happening now gives the meeting its title and the people invited.
- Type notes beside the recording. The sound meters show both tracks.

## Transcripts and notes

A meeting is transcribed as it records, and again after it stops. Transcription is whisper.cpp on this computer, unless you choose OpenAI, Deepgram, AssemblyAI or ElevenLabs in Preferences, Transcription. Choosing one sends the audio to that service.

After the meeting, Recap separates who spoke on the call and suggests names from what was said. Nothing is named until you confirm.

Then it writes a note into a Rivet Notes vault: a summary when a summary model is set, then decisions, todos, what you typed and the transcript. The recording is deleted once the note is saved, unless **Keep the audio** is on.

## Settings

| Page | What |
| --- | --- |
| Recording | Ask when an app uses the microphone, apps never asked about, stopping when the meeting app lets go, the microphone and output, and the recording light in the tray |
| Transcription | Provider, model, language and words to listen for |
| Summaries | Provider and model, and what to include |
| Notes | The vault, the folder (`Meetings`), and keeping or deleting the audio |
| People | Your name, separating speakers, and recognizing voices (off unless you turn it on) |
| Privacy | The recording notice, and Delete All Meetings |

## Keys

| Key | What |
| --- | --- |
| `Ctrl+P` | Find a meeting |
| `F2` | Rename the meeting shown |
| `F9` | Show or hide the sidebar |
| `Ctrl+M` | Show or hide the menu bar |
| `Ctrl+,` | Preferences |
| `Esc` | Close a window |

## Files

| File | What |
| --- | --- |
| `~/.config/rivet-recap/settings` | Settings, as `key=value` lines |
| `~/.local/share/rivet-recap/meetings/` | A folder for each meeting: its details, the transcript, your notes, and the audio while it's processed or when kept |
| `~/.local/share/rivet-recap/models/` | Downloaded transcription models |
| `~/.local/share/rivet-recap/voices/` | Saved voices, when you turn that on |

Deleting a meeting in Recap removes its folder and leaves the note in your vault alone.

## Get it

Rivet Recap is in early alpha and isn't released yet. To build it from source, run this from the top of a checkout of [Rivet's apps repository](https://github.com/rivetsoft/apps). It puts the program in `~/.local/bin` and adds it to the app launcher:

```sh
utilities/rivet-dev install recap
```

More is in the [Recap README](https://github.com/rivetsoft/apps/blob/main/apps/rivet-recap/README.md).
