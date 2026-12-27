---
title: "Rivet Edit vs Zed: two Rust code editors for Linux, side by side"
shortTitle: Edit vs Zed
description: How Rivet Edit and Zed differ in maturity, language support and fit, and why Zed is the better pick for most people while Rivet Edit suits the Rivet desktop.
date: 2026-11-29
author: ulinaaron
category: comparisons
keywords:
  - Rivet Edit vs Zed
  - Zed alternative
  - Rust code editor for Linux
  - lightweight code editor
  - egui code editor
cover: ../../assets/blog/edit-vs-zed-diagnostics.png
coverAlt: Rivet Edit, a lightweight Rust code editor for Linux, showing a type error from rust-analyzer with a wavy underline and "1 error" in the status bar
---

Rivet Edit and Zed are both code editors written in Rust, and that's about where the likeness ends. Zed is a full-featured editor made by [Zed Industries](https://github.com/zed-industries). Rivet Edit is a lightweight code editor, and a young one, made as part of the Rivet family of Linux apps. This post compares the two: what each is built with, what each does with your code, and when each is the better pick. For most people looking for a Zed alternative, the answer is to keep using Zed. The rest of this post is about who Rivet Edit is for.

Every fact about Zed comes from its own docs and source, linked as we go and checked on the date above. Zed changes quickly, so if something here is out of date, [open an issue](https://github.com/rivetsoft/rivetsoft.github.io/issues) and we'll fix it. Zed's own screenshots are on [zed.dev](https://zed.dev/).

## At a glance

| | Built with | License | Runs on |
| --- | --- | --- | --- |
| **Rivet Edit** | Rust and egui, no GTK or Qt | MIT or Apache-2.0 | Linux |
| **Zed** | Rust and GPUI, Zed's own GPU-drawn interface ([GPUI](https://github.com/zed-industries/gpui)) | GPL-3.0-or-later, with Apache-2.0 parts ([README](https://github.com/zed-industries/zed#readme)) | macOS, Linux and Windows ([README](https://github.com/zed-industries/zed#readme)) |

## Maturity first

Zed is by far the more mature editor. It comes from the people who made Atom and Tree-sitter ([README](https://github.com/zed-industries/zed#readme)), and its repository has tens of thousands of commits ([GitHub](https://github.com/zed-industries/zed)). It has a debugger, a terminal, remote editing over SSH, real-time collaboration, AI tools and an extension store, all covered below. Rivet Edit has none of those.

*Update, December 26, 2026: Rivet Edit has had a terminal panel and plugins since 0.6.0. The rest still stands.*

It's a young editor: a few releases old, used by few people, and missing things you may take for granted, such as split panes, a debugger and a built-in terminal.

So this isn't a contest. Rivet Edit doesn't try to be a smaller Zed. It's the code editor of a set of Linux apps that share one look, so it fits that set.

## Rivet Edit

Rivet Edit opens a folder as its workspace, with the files in a tree and each open file in a tab. It's drawn with egui and has no GTK or Qt. Here is what it does with code today, without overstating it.

- **Tree-sitter, for colors.** Rivet Edit has tree-sitter grammars for Rust, Python, JavaScript, TypeScript and TSX, JSON, shell, C, Go, HTML, CSS, TOML and YAML. It uses them to color the code, worked out on a separate thread so typing never waits for the colors. That's all it uses them for so far: there's no folding, no selecting by syntax node and no outline yet.
- **Language servers you already have.** For a language whose server is installed, such as rust-analyzer, clangd, pyright, gopls, typescript-language-server or taplo, Rivet Edit starts it and shows its errors and warnings as wavy lines, with a count in the status bar. Hover shows a name's documentation, formatted, with code in its colors. F12 or Ctrl+click goes to its definition, Shift+F12 lists where it's used, and Alt+Left goes back. Rename Symbol (F2) shows every line it will change before it changes them, Format Document (Shift+Alt+F) formats the file, and Quick Fix (`Ctrl+.`) lists the server's fixes and refactorings for the cursor's place. It downloads nothing. With no server, Go to Definition looks the name up in the folder, and Find References becomes a folder search. Inlay hints and symbol search aren't there yet.
- **Suggestions as you type.** The list opens as you type, or with Ctrl+Space, and shows the language server's suggestions with their kind and type, then words already in the file. The selected suggestion's documentation shows beside the list. A suggestion such as a function call puts in its arguments as placeholders that Tab moves between, and one that needs an import adds it. While you type a call's arguments, its parameters show above the line, with the current one underlined. Suggestions asked for while the server is still loading a project arrive once it's ready. This is the newest part of the editor: most of it landed after the last release, so until the next one it's in the build from source.
- **Git**, through the shared rivet-git crate, which runs your own `git`. There's a panel to stage, commit, amend and switch branches, and the gutter marks each change, so you can view it, revert it or stage just that part.
- **The rest of an everyday editor:** several cursors, find and replace in a file or a whole folder, Vim keys, and forty color themes.

![Rivet Edit's suggestion list in a Rust file: rust-analyzer suggests iter().le(…) and len() after "counts.le", with the selected suggestion's documentation beside the list](../../assets/blog/edit-vs-zed-completion.png)

### How it fits the Rivet desktop

This is why Rivet Edit exists. On a desktop of Rivet apps, or beside them on any other desktop, it behaves like the rest:

- **Your wallpaper's colors.** It uses the desktop's font and follows its colors as they change. When Rivet Shell or matugen recolors the desktop from a new wallpaper, an open Rivet Edit window changes with it. The code can keep the app's colors or use a theme of its own.
- **The same quick panel.** Go to File (`Ctrl+P`) and Commands (`Shift+Ctrl+P`) are the quick panel every Rivet app has, with the same fuzzy matching that Rivet Shell's launcher uses.
- **Themes shared with Rivet Terminal.** The editor's color themes and Rivet Terminal's come from one list, so the same Catppuccin or Gruvbox is in both.
- **A Rivet Shell plugin.** Turn on the Edit plugin in the shell's settings and your five most recent folders appear on the panel and in the launcher under `@edit`, each opening in a new window ([plugins](/docs/shell/plugins/)).
- **Built to stay small.** An idle window doesn't redraw, and an open file doesn't cost time on every frame in proportion to its size. To keep memory in check, files over 8 MB or 200,000 lines don't open; Find in Files still searches them. We haven't measured it against Zed, so there are no numbers here.

![Go to File in Rivet Edit: the quick panel every Rivet app shares, with a short search and matching paths](../../assets/screenshots/edit-go-to-file-wide.png)

The [Rivet Edit docs](/docs/edit/) cover the keys and settings.

## Zed

[Zed](https://zed.dev/docs/) describes itself as an open-source code editor with built-in collaboration and AI tools. Its interface is drawn by GPUI, a GPU-accelerated UI framework for Rust that the Zed team writes alongside the editor ([GPUI](https://github.com/zed-industries/gpui)). On Linux, its builds work best with a Vulkan-capable GPU. It installs with a script from zed.dev, from Flathub, or from many distributions' own packages ([Linux](https://zed.dev/docs/linux)).

- **Languages.** Zed uses Tree-sitter for highlighting and for structure-based features such as the outline panel, and language servers for completion, diagnostics, go to definition and refactoring ([configuring languages](https://zed.dev/docs/configuring-languages)). It supports hundreds of languages, some built in and the rest through extensions ([languages](https://zed.dev/docs/languages)). It installs language servers for you ([completions](https://zed.dev/docs/completions)), and for Rust it uses the rust-analyzer on your `PATH` or fetches its own ([Rust](https://zed.dev/docs/languages/rust)). It can select by syntax node ([key bindings](https://zed.dev/docs/key-bindings)), and its Vim mode alone covers renaming, go to implementation and symbol search ([Vim mode](https://zed.dev/docs/vim)).
- **Completions and AI.** Beside the language server's completions, Zed has edit predictions from its own Zeta model or from providers such as GitHub Copilot ([completions](https://zed.dev/docs/completions)), plus an Agent Panel, external agents and an inline assistant ([AI](https://zed.dev/docs/ai/overview)).
- **Collaboration.** Several people can edit one project at once, with channels and voice chat, once signed in ([collaboration](https://zed.dev/docs/collaboration)).
- **A whole workbench.** A debugger through the Debug Adapter Protocol, with Rust, C, C++, Go, Python and JavaScript built in ([debugger](https://zed.dev/docs/debugger)); a terminal ([terminal](https://zed.dev/docs/terminal)); remote development over SSH ([remote development](https://zed.dev/docs/remote-development)); and a Git panel with a project diff and inline blame ([Git](https://zed.dev/docs/git)).
- **Make it yours.** Extensions add languages, themes, debuggers and MCP servers ([extensions](https://zed.dev/docs/extensions)). There are hundreds of themes and a theme builder ([themes](https://zed.dev/docs/themes)), and keymaps for VS Code, JetBrains, Sublime Text, Emacs and others ([key bindings](https://zed.dev/docs/key-bindings)).

**The better pick when** you want a complete editor to work in all day. That covers debugging, remote machines, pairing with other people, AI help, any of hundreds of languages, or the same editor on macOS and Windows. Zed does all of that today, and Rivet Edit does none of it.

*Update, December 26, 2026: Rivet Edit has had a terminal panel and plugins since 0.6.0. The rest still stands.*

## In short

- **For most people, Zed.** It's mature, has the language features you'd expect in a modern editor, and runs on all three big desktop systems.
- **Rivet Edit** fits if you use the Rivet apps or Rivet Shell and want an editor that matches them: the same colors from your wallpaper, the same `Ctrl+P` panel, themes shared with Rivet Terminal and recent folders in the launcher, in a small app with no GTK or Qt. Expect a young editor, with far fewer features than Zed.

Try it from [its page](/edit/), or see every version on the [releases page](/releases/?app=edit). Rivet Edit and Zed run fine side by side, so there's no harm in having both.
