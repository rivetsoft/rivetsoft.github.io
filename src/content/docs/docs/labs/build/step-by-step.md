---
title: Building a Rivetsoft app
description: What rivet-build new makes, file by file, what you change, and how the app gets to its first release.
---

`rivet-build new` makes an app that already runs: a window with a sample to-do list, menus, Preferences, a settings file, a tool for AI assistants and tests. You replace the list with your own data and page.

This page says what each file is for, what you change, and how the app gets to its first release. Start with [Getting started](/docs/labs/build/) to install Rivet Build. Read [Working on the code](/docs/labs/contributing/) too, and open an issue to talk about the app before you write much of it.

## 1. Make it

```sh wrap
rivet-build new stopwatch --line "Times things, with laps and a history."
rivet-build dev stopwatch
```

`dev` builds the app and opens its window. The first build takes several minutes, because it builds every crate the app uses. Later ones are much quicker.

`new` makes these files in `apps/rivet-stopwatch`:

| File | What it holds | What you do with it |
| --- | --- | --- |
| `Cargo.toml` | The crates it uses, and what Rivet Build knows about it | Add what you need |
| `src/main.rs` | How the program starts | Add commands, if it has any |
| `src/app.rs` | The window: toolbar, sidebar, page, menus and sample data | Put in your own data and page |
| `src/keys.rs` | Every action and its key | Add your actions |
| `src/prefs.rs` | Preferences | Add your settings |
| `src/settings.rs` | The settings it keeps | Add a field for each one |
| `src/mcp.rs` | Its tools for AI assistants | Add your tools |
| `tests/smoke.rs` | Tests that start the program and draw its window | Add your own |
| `data/` | The launcher entry and two placeholder icons | Draw the icons |
| `README.md`, `CHANGELOG.md` | A first version of each | Write the README |

It also lists the app in the files that name every app, held back from release. To take all of it out again, run `rivet-build new stopwatch --remove`.

## 2. Cargo.toml

It asks for Rust 1.95 or later. These are the dependencies:

```toml
[dependencies]
# The Rivetsoft app layer: main() in one call, settings in one place each, and the test
# fixtures (docs/app-layer.md).
rivet-app = { path = "../../crates/rivet-app" }
# The window, --screenshot drawn in memory, and the allocator's setup.
rivet-kit = { path = "../../crates/rivet-kit", features = ["window"] }
# The look: colors, fonts, icons, the toolbar, the sidebar, Preferences.
rivet-look = { path = "../../crates/rivet-look" }
# The settings file, the launcher entry, opening files and folders.
rivet-xdg = { path = "../../crates/rivet-xdg" }
# Its tools for AI assistants, `rivet-stopwatch mcp` (docs/app-tools.md).
rivet-tools = { path = "../../crates/rivet-tools" }
serde_json = "1.0.154"
# The menus, drawn under the toolbar's menu button or shown on Rivet Shell's panel.
rivet-menu = { path = "../../crates/rivet-menu" }
eframe = { version = "0.37.0", default-features = false, features = ["accesskit", "clipboard", "default_fonts", "glow", "wayland", "x11"] }
```

Use the same eframe version and features as the other apps. Default features are off, so `accesskit` has to be named for screen readers to work. When you add a dependency, give it a comment that says what it's for.

What [Rivet Build](/docs/labs/rivet-build/) and the release scripts know about the app is in the same file:

```toml
[package.metadata.rivet]
id = "stopwatch"
name = "Rivet Stopwatch"
program = "rivet-stopwatch"
icon = "rivet-stopwatch"
desktop = "rivet-stopwatch.desktop"
launcher = true
kind = "gui"
tools = true
aliases = ["rivet-stopwatch"]
system-deps = ["xkbcommon"]

[package.metadata.rivet.copy]
headline = "Times things, with laps and a history."
line = "Times things, with laps and a history."
short = "Times things, with laps and a history"
pending = true

[package.metadata.rivet.release]
channel = "alpha"
tag = "rivet-stopwatch-v"
dist = "rivet-stopwatch"
held = true
```

`[package.metadata.rivet.copy]` holds the app's public words, and every listing is made from them. After you change them, run `rivet-build copy sync`. `pending = true` marks the headline as a draft. Remove it when the headline is final.

## 3. main.rs

`rivet-app` does what every app does the same way, so `main` is one call:

```rust
fn main() -> ExitCode {
    rivet_app::App::new("rivet-stopwatch", "Rivet Stopwatch", &ICON, rivet_app::meta!(), |cc, shot, _| Box::new(app::App::new(cc, shot)))
        .help(HELP)
        .desktop(include_str!("../data/rivet-stopwatch.desktop"))
        .size([1100.0, 720.0], [560.0, 400.0])
        .tools(mcp::app)
        .run()
}
```

This gives the app `--help`, `--version`, `--install-desktop-entry`, `--screenshot`, `mcp` and crash reports. [The app layer](https://github.com/rivetsoft/apps/blob/main/docs/app-layer.md) has the rest, such as opening files and adding commands of your own.

## 4. The window

`src/app.rs` starts with a sample to-do list: Inbox, Starred, Recent and Done. Replace `Section`, `sample()` and the code that reads them with your own data, and draw your page in `App::page`.

Take the parts of the window from the crates. [Components](/docs/labs/build/components/) shows each one with the call that draws it, and [The crates](/docs/labs/build/crates/) says what each crate is for. An app never picks a color or a corner radius of its own, and `rivet-build check` finds the places where it does.

If you need something that another app has but no crate does, move it into a crate first, in its own commit, and add it to the crate's README.

Anything that takes time, such as reading a folder, decoding a picture or running a program, goes on a thread. Send the result back over a channel and call `ctx.request_repaint()`. Never wait for it while drawing, or the window freezes.

Give each action a line in `src/keys.rs`. The menus, Quick Actions and the Keyboard page in Preferences all read it from there.

## 5. Settings

Settings are kept in `~/.config/rivet-stopwatch/settings`, as `key=value` lines a person can edit by hand. Each one is a field in `src/settings.rs` with its key and default:

```rust
#[key("show_sidebar", default = true)]
pub show_sidebar: bool,
```

Loading and saving are written for you. A line that this version doesn't know is kept as it was, and screenshot runs never save. Show the setting in Preferences, in `src/prefs.rs`.

## 6. Tools for AI assistants

`rivet-stopwatch mcp` serves the app's tools to AI assistants, through `rivet-tools`. A new app has one, `about`. Add yours to `tools()` in `src/mcp.rs`, and say whether each one reads, changes or destroys something. They show up in Preferences, under AI Tools. [The rules for tools](https://github.com/rivetsoft/apps/blob/main/docs/app-tools.md) are in the repository.

## 7. Icons and the launcher entry

- **`data/rivet-stopwatch.desktop`**: add a `GenericName`, the right `Categories`, and `MimeType` for what it opens.
- **`data/rivet-stopwatch.svg`** is the icon in the Retro style: a 128 by 128 `viewBox`, shapes outlined in `#24121b` at a stroke of 4 with round joins, a hard shadow of the same shapes moved 5 down and right, and the site's colors: blue `#0084b8`, yellow `#fff270`, pink `#d53f8c` and light blue `#40a3ca`. Compare yours with `apps/rivet-longshot/data/rivet-longshot.svg`.
- **`data/rivet-stopwatch-modern.svg`** is the same icon in the Modern style, the one packages ship.

## 8. Screenshots

```sh
rivet-build shot stopwatch /tmp/stopwatch.png
rivet-build shot stopwatch /tmp/preferences.png RIVET_STOPWATCH_PREFS=general
```

This draws the window with its sample data, and never saves settings. The comment at the top of `src/app.rs` lists the variables that set up a scene, such as `RIVET_STOPWATCH_THEME=light`. Add one for anything you can't see at the start.

Save the README's picture as `docs/screenshots/rivet-stopwatch-wide.png`. The README already links to it, so the picture is missing there until you do. Add the app to `utilities/lib/app-screenshots.sh` as well. Match the other apps' pictures: the same size and theme, tidy sample data, nothing personal.

## 9. Accessibility

Every app has to work with a screen reader and the keyboard alone. egui's own widgets name themselves. Anything drawn by hand gets a role, a name and its state through `rivet_look::a11y::Access`, and can be reached with Tab. [Accessibility](https://github.com/rivetsoft/apps/blob/main/docs/accessibility.md) has the rules. A new shared control goes in `crates/rivet-kit/tests/access.rs`, which fails on any control a screen reader can't name.

## 10. Tests and the check

```sh
cargo test -p rivet-stopwatch
rivet-build check stopwatch
```

The tests in `tests/smoke.rs` start the program in a throwaway home and draw its window. `check` runs all the checks your app should pass before you push.

## 11. README and CHANGELOG

- **README.md**: what it does, in short bullets, how to build and run it, where its files are kept, and what it's built from with each library's license. `new` writes the start of it, with the app's status.
- **CHANGELOG.md**: `new` writes an Unreleased section with the first version's line. After that, leave the file alone. What's new goes in `changes/`, one small file for each change, with bullets written for the person using the app. A release writes them into the changelog.

## 12. Where the app is listed

A new app stays held until it's ready: built and checked like the others, but not released. `new` adds it to these for you:

- `utilities/lib/apps.sh`, with `HOLD=1`
- `rivet.toml` and `crates/rivet-install/catalog.json`, the catalog that Rivet Manager reads
- `crates/rivet-tools/src/known.rs`, the apps with tools for AI assistants
- `copy.json`, every app's public words
- `AGENTS.md`, and the comment at the top of the workspace's `Cargo.toml`

These are left for you:

1. **CI**: add it to `PORTABLE` in `.github/workflows/ci.yml`, and to the list in `release.yml`'s description. CI then builds its downloads when a pull request changes it.
2. **The top README**: an entry under Not released yet, with its screenshot.
3. **AGENTS.md**: the app's name in the "Used by" table, for each crate it uses.

If you added something to a crate, add a line to `docs/shared-crates.md` too. Notes for the user docs go in `docs/guide-backlog.md`.

## 13. A Shell plugin, if it fits

An app can put an item on Rivet Shell's panel or entries in its launcher through a plugin whose program is the app itself: `rivet-stopwatch shell-plugin`, speaking JSON lines. Official plugins live in `shell/plugins/NAME/plugin.conf` in [rivetsoft/plugins](https://github.com/rivetsoft/plugins). Rivet Calendar and Rivet Color are good examples. Read [Writing a Rivet Shell plugin](/docs/labs/plugins/shell/) first. If your plugin needs something the plugin API can't do, add it in a way every plugin can use, not only yours. The app must still work without Rivet Shell.

## 14. From held to released

1. **Held.** Merged with `HOLD=1`. People build it from source.
2. **Coming soon.** Add it to `src/data/apps.ts` on this website with `comingSoon: true` and its screenshot, so it shows with a Coming soon badge and no downloads.
3. **Released.** In one pull request in `rivetsoft/apps`, remove `HOLD=1` from `apps.sh` and `held = true` from the app's Cargo.toml, and run `rivet-build catalog`. Then `rivet-build release bump stopwatch`, `rivet-build release ship stopwatch` and `rivet-build release live stopwatch` make the release (see [Releasing](https://github.com/rivetsoft/apps/blob/main/docs/releasing.md)). On the website, remove `comingSoon` and add its docs under `src/content/docs/docs/stopwatch/`.
