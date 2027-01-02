---
title: Rivet Manager TUI
description: Rivet Manager TUI installs, updates, removes and builds Rivetsoft's apps from the terminal, and lets AI assistants do the same over MCP.
---

Rivet Manager TUI is Rivet Manager in the terminal, and its command is `rivet-tui`. It installs, updates, removes and builds Rivetsoft's apps, in a full-screen list or one command at a time, and `rivet-tui mcp` lets an AI assistant do the same.

Up to version 0.11.0 it was called rivetctl, and so was its command. From 0.12.0 on, the command is `rivet-tui`. If you have rivetctl installed, update it to get Rivet Manager TUI. The `rivetctl` command still works for now.

![Rivet Manager TUI's list of Rivetsoft's apps in Rivet Terminal, with two updates](../../../../assets/screenshots/rivet-tui-wide.png)

It runs on the same engine as Rivet Manager: the same releases, channels, kept versions and installs in `~/.local/bin`, and the same lock, so the two never disagree and never work on one app at the same time. Everything it installs is for you alone, with no password, except to add Rivetsoft to the login screen.

Rivet Manager TUI also installs Rivet Shell and Softcore on their own, which Rivet Manager doesn't. For the whole desktop, [install Rivetsoft](/docs/desktop/install/).

## Get it

To install it, find Rivet Manager TUI in Rivet Manager's list. Once you have it, `rivet-tui install tui` keeps it up to date, even while it's running. Or take the AppImage or the archive from the [Rivet Manager TUI page](/tui/); the archive's `install.sh` puts `rivet-tui` in `~/.local/bin`.

## The full-screen list

Run `rivet-tui` on its own. Every app is listed by category, with what's installed and what Stable, Alpha and Edge each offer.

| Key | What it does |
| --- | --- |
| Up, Down | Pick an app |
| Enter | Install it, or install its update |
| U | Install every update |
| c | Choose its channel |
| p | Keep it at this version, or let it update again |
| r | Remove it (its settings and documents stay) |
| b | Build it from source, or every app marked with Space |
| m | The menu of what can be done with it |
| R | Look for new releases |
| h | Show or hide the apps held back from release |
| ? | Every key |

![Rivet Manager TUI updating Rivet Notes and Rivet Terminal](../../../../assets/screenshots/rivet-tui-progress-wide.png)

## Commands

```sh
rivet-tui list                          # every app, installed and offered
rivet-tui install notes edit            # install, or update
rivet-tui install notes@0.4.2           # that version
rivet-tui install notes --channel edge  # from the Edge channel, from now on
rivet-tui update                        # every update (or: update notes)
rivet-tui remove notes                  # its settings and notes stay
rivet-tui channel notes alpha           # stable, alpha, edge, or default
rivet-tui pin notes                     # keep it at its version
rivet-tui unpin notes                   # let it update again
rivet-tui build fetch@main              # from source at a branch, tag or commit
rivet-tui doctor                        # what the installed apps do without here
```

`--json` prints JSON instead, for scripts. `--held` includes the apps held back from release.

## Channels

- **Stable**: full releases, and the alpha of an app with no full release yet.
- **Alpha**: every release, alphas included.
- **Edge**: a build of each app's newest code, made every night. It can break.

Every app follows the channel chosen in Rivet Manager's settings, Stable when there's none. `rivet-tui channel notes edge` gives one app its own, and Rivet Manager follows that too. `rivet-tui channel notes default` puts it back.

## Building from source

`rivet-tui build APP[@REF]` keeps a copy of the source in `~/.cache/rivet-manager/source`, checks out the branch, tag or commit (`main` when there's none), builds it and installs it. It needs git and Rust's cargo. In the full-screen list, b does the same from `main`, and Esc stops a build and puts back what was installed. Each app's last build log is in `~/.cache/rivet-manager/logs`.

![Rivet Manager TUI building Rivet Notes from source](../../../../assets/screenshots/rivet-tui-build-wide.png)

## For AI assistants

`rivet-tui mcp` speaks the Model Context Protocol over standard input and output. Add it to an assistant (Claude, Codex or any MCP client) as a local server whose command is `rivet-tui mcp`. For example, in Claude Code:

```sh
claude mcp add rivet -- rivet-tui mcp
```

Its own tools are `list_apps`, `app_status`, `install_app`, `update_apps`, `pin_app`, `remove_app`, `list_plugins`, `install_plugin`, `turn_plugin`, `remove_plugin` and `doctor`. The ones that change something do nothing until they're called with `confirm` set to true; without it, they say what they would do. When a tool is called with `confirm` set to true, your AI app also asks you while Ask first is on. Before removing something, it asks even when Ask first is off. If your AI app can't ask, `confirm` is enough, even for removing something. The AI Tools page in Rivet Manager's Settings has the switches for these tools.

It also offers the AI tools of your installed Rivetsoft apps that are on your `PATH`, named for each app, such as `notes_search` or `files_list`. With Ask first on, which is the default, your AI app asks you before one of them changes something or reads something private, such as what a terminal shows or your notifications. Some tools always ask, such as the ones that delete something, run a command or upload files. Each app's own AI Tools switches apply. [Connect an AI app](/docs/ai-tools/) has more.

## When something goes wrong

- **"Rivet Manager is installing or removing it right now"**: Rivet Manager, or another Rivet Manager TUI, is working on that app. Try again when it's done.
- **"The download doesn't match its checksum"**: nothing was installed and the app is as it was. Try again; if it keeps happening, tell us on GitHub.
- **"It came from your system's packages" or "installed some other way"**: that app is from a package, Flatpak or a folder such as `/usr/local/bin`, and Rivet Manager TUI leaves it as it is. Update it where it came from.
- **No releases listed**: Rivet Manager TUI couldn't reach GitHub, and shows the releases from its last check. `rivet-tui doctor` checks the rest of the setup.
