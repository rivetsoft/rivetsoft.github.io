---
title: Building a Rivetsoft app
description: An outline for adding a new app to the Rivetsoft workspace, from the first folder to its first release.
---

This is how Rivet Long Shot, Rivet Reader, Rivet Cinema, Rivet Greeter and rivetctl were added, step by step. Each step names the files to touch. Read [Contributing](/docs/contributing/) first, and open an issue to talk about the app before you write much of it.

`rivet new` makes most of this for you: the folder, a `main.rs` that builds, the settings file, `data/`, the screenshot hooks, the README and changelog, and the app's place in the lists, held back. Start with [Getting started](/docs/developers/); this page says what each piece is for, and what's left to do by hand.

The example app here is called Rivet Hello: `apps/rivet-hello`, package and program `rivet-hello`.

## 1. The folder

```
apps/rivet-hello/
  Cargo.toml
  README.md
  CHANGELOG.md
  data/rivet-hello.desktop
  data/rivet-hello.svg
  src/main.rs
```

The workspace takes in every folder under `apps/`, so there's nothing to add to the top `Cargo.toml` but a line in its comment that lists the apps. The app's own `Cargo.toml`:

```toml
[package]
name = "rivet-hello"
version = "0.1.0"
edition = "2024"
rust-version = "1.88"
description = "The smallest Rivet app"
license = "MIT OR Apache-2.0"
repository = "https://github.com/rivetsoft/apps"
publish = false

[dependencies]
rivet-kit = { path = "../../crates/rivet-kit" }
rivet-look = { path = "../../crates/rivet-look" }
rivet-xdg = { path = "../../crates/rivet-xdg" }
eframe = { version = "0.37.0", default-features = false, features = ["accesskit", "clipboard", "default_fonts", "glow", "wayland", "x11"] }

[package.metadata.rivet]
id = "hello"
name = "Rivet Hello"
program = "rivet-hello"
icon = "rivet-hello"
desktop = "rivet-hello.desktop"
launcher = true
kind = "gui"

[package.metadata.rivet.release]
channel = "alpha"
tag = "rivet-hello-v"
dist = "rivet-hello"
held = true
```

`[package.metadata.rivet]` says what the app is, for the [rivet command](/docs/developers/rivet-command/) and the release scripts. Every folder in `apps/` needs it, and CI checks that it matches `utilities/lib/apps.sh`. `rivet new` writes it for you.

Use the same eframe version and features as the other apps. Default features are off, so `accesskit` has to be named for screen readers to work. Every other dependency gets a comment saying what it is for.

## 2. The shared crates

- **`rivet-look`** makes the app look like the others. Call `LiveLook::frame` first in every frame: it loads the desktop's font, applies the theme from a light or dark choice and an accent, and follows the desktop's colors while the app runs. It also has the quick panel (`quick`, for `Ctrl+P`), windows inside the app for Preferences and About (`windows`), tabs, small drawn controls (`widgets`), icons, and code colors. An app never picks a color or a corner radius of its own.
- **`rivet-kit`** draws the window in memory for `--screenshot` (`headless::run` and `Shot`), and has the accessibility checks.
- **`rivet-mem`**, through `rivet_kit::mem`: call `alloc::setup()` first in `main`. Use `ByteCache` for anything that caches pictures or other big things.
- **`rivet-xdg`** for the user's folders (`places`), file types, default apps and launching (`launch`), the trash, the file picker (`portal`), and crash reports (`crash`).

Need something an app already has but no crate does? Lift it into a crate first, in its own commit, and say so in the crate's README.

## 3. A minimal main.rs

This compiles against the crates on `main` and passes clippy. It opens a window in Rivetsoft's look, follows the desktop's colors, keeps a settings file, and draws itself into a PNG with `--screenshot`.

```rust
//! Rivet Hello: the smallest Rivet app. It opens a window in the Rivet look, follows the
//! desktop's colors while it runs, keeps its settings in a plain file and draws itself into a
//! PNG for checks.

use std::path::PathBuf;
use std::process::ExitCode;
use std::sync::atomic::{AtomicBool, Ordering};

use eframe::egui;
use rivet_look::live::{Choice, LiveLook};
use rivet_look::theme::Mode;

/// Screenshot runs set this, so a check never writes over someone's settings.
static NO_SAVE: AtomicBool = AtomicBool::new(false);

/// Kept in `~/.config/rivet-hello/settings` as `key=value` lines. Unknown keys are skipped, so
/// a file from a newer version still loads.
#[derive(Clone, Debug, PartialEq)]
struct Settings {
    theme: Mode,
    accent: [u8; 3],
    follow_desktop_colors: bool,
    /// Text size in points; 0 follows the desktop's.
    text_size: f32,
}

impl Default for Settings {
    fn default() -> Self {
        Settings { theme: Mode::System, accent: [0x00, 0x84, 0xb8], follow_desktop_colors: true, text_size: 0.0 }
    }
}

impl Settings {
    fn path() -> PathBuf {
        rivet_xdg::places::config_home().join("rivet-hello/settings")
    }

    fn load() -> Settings {
        std::fs::read_to_string(Self::path()).map(|t| Settings::parse(&t)).unwrap_or_default()
    }

    fn parse(text: &str) -> Settings {
        let mut s = Settings::default();
        for line in text.lines() {
            let Some((k, v)) = line.split_once('=') else { continue };
            let v = v.trim();
            match k.trim() {
                "theme" => {
                    s.theme = match v {
                        "light" => Mode::Light,
                        "dark" => Mode::Dark,
                        _ => Mode::System,
                    }
                }
                "accent" => {
                    if let Some(n) = v.strip_prefix('#').filter(|h| h.len() == 6).and_then(|h| u32::from_str_radix(h, 16).ok()) {
                        s.accent = [(n >> 16) as u8, (n >> 8) as u8, n as u8];
                    }
                }
                "follow_desktop_colors" => s.follow_desktop_colors = v == "true",
                "text_size" => s.text_size = v.parse().unwrap_or(0.0),
                _ => {}
            }
        }
        s
    }

    fn text(&self) -> String {
        let theme = match self.theme {
            Mode::Light => "light",
            Mode::Dark => "dark",
            Mode::System => "system",
        };
        let [r, g, b] = self.accent;
        format!("theme={theme}\naccent=#{r:02x}{g:02x}{b:02x}\nfollow_desktop_colors={}\ntext_size={}\n", self.follow_desktop_colors, self.text_size)
    }

    fn save(&self) {
        if NO_SAVE.load(Ordering::Relaxed) {
            return;
        }
        let path = Self::path();
        if let Some(dir) = path.parent() {
            let _ = std::fs::create_dir_all(dir);
        }
        if let Err(e) = std::fs::write(&path, self.text()) {
            eprintln!("rivet-hello: couldn't save {}: {e}", path.display());
        }
    }
}

struct HelloApp {
    look: LiveLook,
    /// Set by `--screenshot`: counts frames, then saves the picture and closes.
    shot: Option<rivet_kit::Shot>,
    s: Settings,
}

impl HelloApp {
    fn new(screenshot: Option<PathBuf>) -> HelloApp {
        let mut s = if screenshot.is_some() { Settings::default() } else { Settings::load() };
        // RIVET_HELLO_THEME=dark sets the scene for a screenshot, beside the other apps' hooks.
        if screenshot.is_some() && std::env::var("RIVET_HELLO_THEME").as_deref() == Ok("dark") {
            s.theme = Mode::Dark;
        }
        HelloApp { look: LiveLook::new(), shot: screenshot.map(rivet_kit::Shot::new), s }
    }
}

impl eframe::App for HelloApp {
    fn ui(&mut self, ui: &mut egui::Ui, _frame: &mut eframe::Frame) {
        let ctx = ui.ctx().clone();
        let c = Choice { mode: self.s.theme, accent: self.s.accent, follow_desktop_colors: self.s.follow_desktop_colors, text_size: self.s.text_size };
        // First in every frame: fonts, the theme, and the desktop's colors (not followed in checks).
        self.look.frame(&ctx, &c, self.shot.is_none());
        egui::CentralPanel::default().show(ui, |ui| {
            ui.heading("Rivet Hello");
            ui.label("A window in the Rivet look.");
            if ui.checkbox(&mut self.s.follow_desktop_colors, "Use the desktop's colors").changed() {
                self.s.save();
            }
            if let Some(docs) = rivet_xdg::places::user_dirs().documents {
                ui.label(format!("Your documents are in {}", docs.display()));
            }
        });
        if let Some(shot) = &mut self.shot {
            shot.step(&ctx);
        }
    }
}

fn main() -> ExitCode {
    rivet_kit::mem::alloc::setup();
    let mut args: Vec<String> = std::env::args().skip(1).collect();
    if args.iter().any(|a| a == "-V" || a == "--version") {
        println!("rivet-hello {}", env!("CARGO_PKG_VERSION"));
        return ExitCode::SUCCESS;
    }
    let screenshot = args.iter().position(|a| a == "--screenshot").and_then(|i| {
        args.remove(i);
        (i < args.len()).then(|| PathBuf::from(args.remove(i)))
    });
    if let Some(path) = screenshot {
        NO_SAVE.store(true, Ordering::Relaxed);
        rivet_kit::headless::run([900.0, 600.0], move |_cc| Box::new(HelloApp::new(Some(path))));
        return ExitCode::SUCCESS;
    }
    let viewport = egui::ViewportBuilder::default().with_title("Rivet Hello").with_app_id("rivet-hello").with_inner_size([900.0, 600.0]);
    let options = eframe::NativeOptions { viewport, persist_window: false, ..Default::default() };
    match eframe::run_native("Rivet Hello", options, Box::new(|_cc| Ok(Box::new(HelloApp::new(None))))) {
        Ok(()) => ExitCode::SUCCESS,
        Err(e) => {
            eprintln!("rivet-hello: couldn't open the window: {e}");
            ExitCode::FAILURE
        }
    }
}
```

A real app splits this up the way the others do: `main.rs` for the options, `gui.rs` for the window, `settings.rs` for the settings file. Add `--help`, `--install-desktop-entry` (Rivet Long Shot's is a good model) and the crash reporter (`rivet_xdg::crash::install`, with `NO_WRITE` set in screenshot runs).

Anything that takes time, such as reading a folder, decoding a picture or running a program, goes on a thread. Send the result back over a channel and call `ctx.request_repaint()`; the frame never waits.

## 4. Settings

Settings live in `~/.config/rivet-hello/settings` (`rivet_xdg::places::config_home()`), as `key=value` lines a person can edit by hand. Skip keys you don't know, so a file from a newer version still loads, and never save during a screenshot run. Write a test that a settings value goes through `text()` and `parse()` unchanged.

## 5. data/

- **`rivet-hello.desktop`**: `Name=Rivet Hello`, a `GenericName` and a one-line `Comment`, `Exec=rivet-hello %f` (or `%U`), `Icon=rivet-hello`, `StartupWMClass=rivet-hello`, the right `Categories`, and `MimeType` for what it opens.
- **`rivet-hello.svg`**: the icon in the house style. A 128 by 128 `viewBox`, shapes outlined in `#24121b` at a stroke of 4 with round joins, a hard shadow of the same shapes moved 5 down and right, and the site's colors: blue `#0084b8`, yellow `#fff270`, pink `#d53f8c` and light blue `#40a3ca`. Open `apps/rivet-longshot/data/rivet-longshot.svg` beside yours.

## 6. Screenshots

`--screenshot FILE.png` runs the app through `rivet_kit::headless::run`, with sample data, and never saves settings. Add environment variables that set up each scene, named `RIVET_HELLO_*` and read only in screenshot runs, with a comment saying what each does. `RIVET_SHOT_SIZE`, `RIVET_SHOT_SCALE` and `RIVET_SHOT_AFTER` work in every app that runs through `rivet_kit::app::run`; the `main.rs` above calls `headless::run` with a fixed size instead.

Make the sample data with a script in `utilities/lib/` (Rivet Cinema's makes its own sample media), add the app to `utilities/lib/app-screenshots.sh` or a script of its own, and save the README picture as `docs/screenshots/rivet-hello-wide.png`. Match the other apps' pictures: the same size and theme, tidy sample data, nothing personal.

## 7. Accessibility

Every app has to work with a screen reader and the keyboard alone. egui's own widgets name themselves. Anything drawn by hand gets a role, a name and its state through `rivet_look::a11y::Access`, and can be reached with Tab. [Accessibility](https://github.com/rivetsoft/apps/blob/main/docs/accessibility.md) has the rules. A new shared control goes in `crates/rivet-kit/tests/access.rs`, which fails on any control a screen reader can't name.

## 8. README and CHANGELOG

- **README.md**: the icon and name, one line on what it does, its status (**Just started**: not released yet; build it from source), the screenshot, what it does in short bullets, how to build and run it, where its files are kept, and what it's built from with each library's license.
- **CHANGELOG.md**: `# Changelog` and nothing else yet. What's new goes in `changes/`: a first fragment, `changes/new-app.md`, with bullets written for the person using it, starting with "Rivet Hello, a new app". A release writes the fragments into the changelog.

## 9. Register it, held back

A new app stays held until it's ready: built and checked like the others, but never released.

1. **`utilities/lib/apps.sh`**: add it to `ALL_APPS` and give it a line in `app_select` with `HOLD=1`. Release commands that go through every app pass over a held one.
2. **Cargo.toml**: `[package.metadata.rivet]`, with `held = true` under `[package.metadata.rivet.release]`, matching that line. [The rivet command](/docs/developers/rivet-command/) has every key.
3. **CI**: add it to the `portable-release` list in `.github/workflows/ci.yml`, and to the list in `release.yml`'s description. CI then builds its release program and AppImage on every pull request.
4. **Rivet Manager**: add it to `order` under `[catalog]` in `rivet.toml` and run `rivet catalog`, which writes `crates/rivet-install/catalog.json` from each app's metadata, and add a line in Rivet Manager's changelog. A test checks that the apps held there are the ones with `HOLD=1`.
5. **AGENTS.md**: a row in the table of apps, and in the "used by" table for each crate it uses.
6. **The top README**: an entry under Not released yet, with its screenshot.
7. **Flatpak crate list**: if the app brought new crates into `Cargo.lock`, run `rivet flatpak-sources` and commit the result. CI checks it.
8. **docs/**: a line in `docs/shared-crates.md` for anything added to a crate, and notes for the user docs in `docs/guide-backlog.md`.

## 10. A Shell plugin, if it fits

An app can put an item on Rivet Shell's panel or entries in its launcher through a plugin whose program is the app itself: `rivet-hello shell-plugin`, speaking JSON lines. Official plugins live in `shell/plugins/NAME/plugin.conf` in [rivetsoft/plugins](https://github.com/rivetsoft/plugins). Rivet Calendar and Rivet Color are good examples. Read [Plugins and hooks](/docs/shell/plugins/) first, and add a new ability to the plugin API for every plugin rather than special-casing one app. The app must still work with no shell.

## 11. From held to released

1. **Held.** Merged with `HOLD=1`. People build it from source.
2. **Coming soon.** Add it to `src/data/apps.ts` on this website with `comingSoon: true` and its screenshot, so it shows with a Coming soon badge and no downloads.
3. **Released.** In one pull request in `rivetsoft/apps`, remove `HOLD=1` from `apps.sh` and `held = true` from the app's Cargo.toml, and run `rivet catalog`, with a line in Rivet Manager's changelog. Then `rivet release bump hello`, `ship hello` and `live hello` make the release (see [Releasing](https://github.com/rivetsoft/apps/blob/main/docs/releasing.md)). On the website, remove `comingSoon` and add its docs under `src/content/docs/docs/hello/`.
