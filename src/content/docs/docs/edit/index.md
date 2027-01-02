---
title: Rivet Edit
description: How to open folders and files, find things, use Git, and the keys in Rivet Edit.
---

Rivet Edit is a lightweight editor for folders and files. The current downloads are on the [Edit page](/edit/).

![Rivet Edit with a Rust project open](../../../../assets/screenshots/edit-editor-wide.png)

## Open a folder or a file

Open a folder and its files sit in a tree. The tree leaves out `.git`, `node_modules`, `target`, and a few other tool and build folders. Single files open too, each in its own tab.

One click in the tree, or Go to File, opens a preview: the tab title is in italics, and the next preview takes its place. To keep the tab, double-click the file, Ctrl+click it, double-click the tab, or change the text.

## Find a file, a command, or a line

- **Go to File:** Ctrl+P, then a few letters of the name or the path.
- **Quick Actions:** Shift+Ctrl+P lists every command.
- **Go to Line:** Ctrl+G.
- **Go to Definition:** F12.

![Go to File](../../../../assets/screenshots/edit-go-to-file-wide.png)

![Quick Actions in Rivet Edit](../../../../assets/screenshots/edit-commands-wide.png)

Find and replace work in the open file, and search can cover the whole folder.

## Colors

By default the editor follows the app, which follows your desktop. Preferences can turn that off. Color Theme, in Quick Actions, switches the code to one of 40 themes; moving through the list previews each one.

![Preferences](../../../../assets/screenshots/edit-preferences-wide.png)

![Rivet Edit in the light theme](../../../../assets/screenshots/edit-light-wide.png)

## Git

The sidebar's Git tab shows the branch, a commit message, conflicts, staged changes, and changes not staged yet. Changed files are colored in the tree, and the gutter marks what changed since you staged. It runs your own git, so your config, hooks, and sign-in apply.

## Vim keys

Off until you turn them on in Preferences, Editor.

## Keys

| Keys | What |
| --- | --- |
| Ctrl+N | New file. |
| Ctrl+S, Ctrl+Shift+S, Ctrl+Alt+S | Save, Save As, Save All. |
| Ctrl+P | Go to File. |
| Shift+Ctrl+P | Quick Actions. |
| Ctrl+O | Open a folder. |
| Ctrl+G | Go to Line. |
| F12 | Go to Definition. |
| Alt+1 to Alt+9 | Go to a tab. |
| F1 | Keyboard Shortcuts, where you can change any key. |

The full key table is in the [Edit README](https://github.com/rivetsoft/apps/blob/main/apps/rivet-edit/README.md).

## AI tools

`rivet-edit mcp` is a tool server for AI assistants (MCP, over standard input and output). It opens no window.

| Tool | What |
| --- | --- |
| `edit_open_file` | A text file, or some of its lines |
| `edit_apply_edit` | Replaces a piece of text in a file |
| `edit_save` | Writes a file whole |

With Ask first on, which is the default, your AI app asks you before a change or a private read. Writing a file whole, which can replace one, always asks. The AI Tools page in Preferences has a switch for each tool and for Ask first, and it copies the lines your AI app's settings need.

`rivet-edit mcp --all` also offers the tools of your other Rivetsoft apps that have them. [Connect an AI app](/docs/ai-tools/) has the setup.

## Build from source

To build it from source, run this from the top of a checkout of the [Rivetsoft Apps repository](https://github.com/rivetsoft/apps). It builds a release, puts the program in `~/.local/bin` and adds it to the app launcher:

```sh
utilities/rivet-dev install edit
```
