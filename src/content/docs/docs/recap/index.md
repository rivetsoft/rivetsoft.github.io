---
title: Rivet Recap
description: Records meetings on this computer, your microphone and what the computer plays, with notes you type as it records.
---

Rivet Recap records meetings on this computer: your microphone and what the computer plays, as two tracks, with notes you type while it records. It never joins a meeting or sends anything into one.

Rivet Recap is in early alpha and isn't released yet. See [Get it](#get-it).

![Rivet Recap recording a meeting, with the sound meters, notes and the transcript](../../../../assets/screenshots/rivet-recap-wide.png)

## Getting started

Recording needs PipeWire's tools (`pw-record` and `pw-dump`): `pipewire-utils` on Fedora, `pipewire` on Arch.

Transcribing on this computer needs whisper.cpp's `whisper-cli` (the `whisper-cpp` package) and two models, which Preferences, Transcription downloads into `~/.local/share/rivet-recap/models/`: Base, English while it records and Small, English after it stops. Or choose a service there instead.

```sh
rivet-recap                # the window
rivet-recap --tray         # the tray icon, which records
rivet-recap record         # start recording
rivet-recap record Standup # with a title
rivet-recap stop           # stop
rivet-recap status         # is a meeting recording?
rivet-recap list           # the meetings kept, a line each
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
| Recording | The microphone and the output the call plays on, starting Recap in the tray when you log in, asking when an app uses the microphone, and stopping when the meeting app lets go |
| Transcription | Where it's transcribed, the language, words to listen for, and the models |
| Summaries | Summarize a meeting after it stops, and the server, model and key that do it |
| Notes | The vault, the folder (`Meetings`), and keeping or deleting the audio |
| People | Your name, separating speakers, and recognizing voices (off unless you turn it on) |
| Privacy | The recording notice to copy, and the folder meetings are kept in |

Apps Recap never asks about again are the `ignored=` line of `~/.config/rivet-recap/settings`.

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

Rivet Recap is in early alpha and isn't released yet. To build it from source, run this from the top of a checkout of the [Rivetsoft Apps repository](https://github.com/rivetsoft/apps). It builds a release, puts the program in `~/.local/bin` and adds it to the app launcher:

```sh
utilities/rivet-dev install recap
```

More is in the [Recap README](https://github.com/rivetsoft/apps/blob/main/apps/rivet-recap/README.md).
