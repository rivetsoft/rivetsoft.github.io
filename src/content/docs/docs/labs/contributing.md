---
title: Working on the code
description: Set up a computer, find your way around the code, and send a change to Rivetsoft.
---

Read [the Rivetsoft ethos](/docs/contributing/ethos/) first. It's short, and it explains most of the rules below. [Contributing](/docs/contributing/) has the repositories and what's welcome.

## Setting up a computer

You need Rust 1.88 or newer and git. Clone the repository and build:

```sh
git clone https://github.com/rivetsoft/apps.git
cd apps
cargo build                 # Rivet Files (the program is `rivet-files`)
cargo build -p rivet-notes  # any other app, by its package name
```

Some apps link system libraries. Rivet Shell needs the headers for libxkbcommon and PAM (`libxkbcommon-devel pam-devel` on Fedora, `libxkbcommon-dev libpam0g-dev` on Debian and Ubuntu), and the tests read the desktop's file-type database (`shared-mime-info`). Rivet Cinema plays through libmpv, which it loads when it starts, so building it needs nothing extra.

To push or make releases you also need a git identity, an SSH remote (`git@github.com:rivetsoft/apps.git`), and squashfs-tools for AppImages. [Development](https://github.com/rivetsoft/apps/blob/main/docs/development.md#setting-up-a-computer) has the details and the build profiles.

## Finding your way around

`rivetsoft/apps` is one Cargo workspace. Each folder in `apps/` is a program, and each folder in `crates/` is a library the programs share. No app depends on another app; they only depend on crates.

| Crate | What it holds |
| --- | --- |
| `rivet-look` | The shared look: the theme, the desktop's colors followed live, fonts, icon themes, Rivetsoft's own icons, the quick panel, windows inside an app, code colors |
| `rivet-kit` | The software renderer that draws a window in memory, for screenshots and checks |
| `rivet-mem` | Memory: the allocator's setup, caches kept to a size, handing freed memory back |
| `rivet-xdg` | Desktop plumbing: folders, bookmarks, drives, file types, default apps, launching, the trash, the keyring |
| `rivet-media` | Previews, thumbnails, pictures, and playback through libmpv |
| `rivet-term` | The terminal, drawn as a widget |
| `rivet-connections` | Saved server connections, shared by Rivet FTP and `ssh` |
| `rivet-git` | Git, by running the `git` program |
| `rivet-cal` | Calendars in `.ics` folders, and syncing them |
| `rivet-archive` | Archives, by running the system's archive tools |
| `rivet-doc` | PDFs, comic books and pictures as pages |
| `rivet-lockscreen` | The lock screen Rivet Shell and Rivet Greeter share |
| `rivet-install` | Installing and updating the apps from their releases: Rivet Manager's engine |

Before writing something an app needs, look for it in these crates. Before adding something to one app that a second app will want, put it in a crate. Each app has its own `README.md`, `CHANGELOG.md` and `data/` folder, and the longer notes are in [`docs/`](https://github.com/rivetsoft/apps/tree/main/docs). [AGENTS.md](https://github.com/rivetsoft/apps/blob/main/AGENTS.md) has the full map, including how the apps talk to each other.

## Checking a change

```sh
cargo build -p rivet-shell                               # the app you changed
cargo test -p rivet-shell                                # its tests
cargo clippy --workspace --all-targets -- -D warnings    # what CI runs: any warning fails it
```

A change to a crate reaches every app that uses it, so test those apps too.

### Screenshots

Screenshots are the main way to see a change. Every app draws itself into a PNG without a display:

```sh
cargo build -p rivet-notes
target/debug/rivet-notes --screenshot out.png
```

Run `cargo build` first: `cargo check` and `cargo clippy` don't rebuild the program, so the picture would show the old code. Environment variables set the scene: which popup is open, which page, a theme, a search. Rivet Shell's start with `RIVET_SHELL_` (`RIVET_SHELL_POPUP`, `RIVET_SHELL_PAGE`, `RIVET_SHELL_THEME`), and each app has its own, such as `RIVET_LONGSHOT_DETAILS`. `RIVET_SHOT_SIZE=1440x900` and `RIVET_SHOT_SCALE=2` change the picture's size. If a feature can't be reached by an existing variable, add one beside the others.

Screenshot runs use sample data and never save settings. A screenshot proves how something draws, not that it works on a live desktop, so say which one you checked. `rivet-build help` lists the commands that rebuild every README picture, and [`rivet-build shot`](/docs/labs/rivet-build/) draws one app's.

## Changelogs

For anything a person would notice, add a new file `apps/<app>/changes/<short-name>.md` with one or more bullets, written for that person: what they can now do, not what the code does. Don't edit `CHANGELOG.md`: a release writes the fragments into it, so two pull requests never touch the same file. `rivet-build changes APP` shows what the next release will say. Don't change version numbers or tag by hand either.

Use American spelling everywhere: color, behavior, canceled. A test fails if Rivet Files' README or changelog has the British forms.

## Words in the apps

Plain, calm and direct. Labels in sentence case, buttons and menu items in Title Case, no exclamation marks, and one name per thing across the apps (vault, connection, panel, plugin). The [rivet-copy guide](https://github.com/rivetsoft/apps/blob/main/.claude/skills/rivet-copy/SKILL.md) has the rules, with examples.

## Commits and pull requests

- One subject line, `App Name: what changed`, in plain words: `Rivet Shell: notifications get their own panel`. Add a short body when the reason isn't obvious.
- Commit only the files of your change.
- CI builds, tests and lints the whole workspace with `--locked`, so commit `Cargo.lock` with any dependency change.
- CI also builds every app's release program and AppImage, as a release would. Open the pull request against `main` and keep it green.
- For a change you can see, put a screenshot in the pull request.

## Your own code

Rivetsoft is clean-room work. Don't paste code from other projects, even ones under a permissive license. Read their documentation, then write our own. Dependencies come in as crates under their licenses, and Rivetsoft stays MIT or Apache-2.0:

- No dependency under the GPL, AGPL or LGPL is bundled or linked when building.
- When an app needs such a library, it uses the system's copy: loaded at run time (Rivet Cinema and libmpv), or run as its own program (Rivet Long Shot and `heif-dec`).
- Say what a new dependency is for in a comment beside it, and prefer a little code of our own to a large crate.

Each app's README lists what it is built from and under which licenses.

## Softcore

[Softcore](https://github.com/rivetsoft/apps/tree/main/apps/softcore) is in the apps repository, in `apps/softcore`, built on [Smithay](https://github.com/Smithay/smithay). It needs the usual compositor libraries with their headers: libseat, libinput, libudev, libgbm, libdrm, libxkbcommon, EGL, libwayland, PipeWire, libdisplay-info, and clang for the PipeWire bindings.

```sh
cargo build --release -p softcore
./target/release/softcore              # from a desktop it opens in a window
./target/release/softcore --headless   # a display in memory, for checks and screenshots
cargo test -p softcore -p softcore-settings
```

It uses `rivet-look`, `rivet-kit` and `rivet-xdg` from the same checkout, so a change to a shared crate reaches Softcore in the same pull request. CI checks it in a job of its own whenever it or a crate it uses changes; without the compositor libraries, add `--exclude softcore --exclude softcore-settings` to `--workspace` commands. A change you can see goes in a fragment in `apps/softcore/changes/`, and [the manual](https://github.com/rivetsoft/apps/blob/main/apps/softcore/docs/manual.md) explains every setting.

## This website

The site is Astro with Starlight for these docs. You need Node.js 22 or newer:

```sh
npm install
npm run dev      # on port 43123
npm run build
npm test         # includes a check of every link in the built site
```

[Its README](https://github.com/rivetsoft/rivetsoft.github.io#readme) says what goes on the site's pages and what goes in the docs.
