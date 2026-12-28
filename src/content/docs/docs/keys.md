---
title: Keyboard shortcuts
description: The keys Rivetsoft's apps share, the few that differ, and how to change any of them.
---

Rivetsoft's apps read their keys from one list, so Ctrl+P, F9 or Alt+Left does the same thing in Files as in Notes or Mail. The menus, Quick Actions and the Keyboard page all show the same keys.

## Change a key

Press F1 (or Ctrl+?) in a Rivetsoft app to open the Keyboard page in its Preferences. Click a row's Change and press the keys you want, or Esc to leave it as it was. If those keys already do something else, the page names it, and Replace moves them over. Right-click a row to give it a second key or take its keys away. Reset puts one row back, and Reset All puts them all back.

Keys your desktop or Softcore already uses can't be picked.

Your changes are kept in the app's settings file as `keys.ID=` lines, so they travel with the rest of your settings.

## The shared keys

| Keys | What |
| --- | --- |
| Ctrl+P | Quick Open. Reader prints with it. |
| Ctrl+Shift+P | Quick Actions: every command, with its keys. |
| Ctrl+, | Preferences. |
| F1, Ctrl+? | Keyboard Shortcuts, the Keyboard page. |
| Ctrl+M | Show or hide the menu bar. |
| F10 | Open the menus on the panel, while Rivet Shell's App Menu is there. |
| Shift+F10, Menu | The right-click menu. |
| Ctrl+F | Find. F3 and Shift+F3 go to the next and previous match. |
| Ctrl+H | Replace. Files and FTP show hidden files with it. |
| Ctrl+T, Ctrl+W | New tab, close the tab. Ctrl+Shift+T opens the last closed tab again. |
| Ctrl+Page Down, Ctrl+Page Up | Next, previous tab. Ctrl+Tab and Ctrl+Shift+Tab do this too. |
| Ctrl+Shift+Page Down, Ctrl+Shift+Page Up | Move the tab right, left. |
| Alt+1 to Alt+9 | Go to a tab. |
| F6, Shift+F6 | Next, previous pane. |
| F9 | Show or hide the sidebar. |
| F11 | Full screen. Files and Notes use it for Peek. |
| F12 | Zen mode. Edit uses it to go to a definition. |
| Ctrl+=, Ctrl+-, Ctrl+0 | Zoom in, zoom out, usual size. |
| F5 | Reload. |
| Ctrl+N | New: a note, a message, an event, whatever the app makes. |
| Ctrl+Shift+N | New window, or a new folder. |
| Ctrl+O, Ctrl+Shift+O | Open, open a folder. |
| Ctrl+S, Ctrl+Shift+S, Ctrl+Alt+S | Save, save as, save all. |
| Ctrl+Z, Ctrl+Shift+Z | Undo, redo. Ctrl+Y redoes too. |
| Ctrl+A | Select all. |
| F2 | Rename. |
| Delete, Shift+Delete | Move to the trash, delete for good. |
| Alt+Enter | Properties. Ctrl+I too, where it isn't italic. |
| Alt+Left, Alt+Right, Alt+Up | Back, forward, up to the parent folder. |
| Ctrl+Q | Quit. |

A plain letter, like J in Mail or Space in Cinema, works only while you aren't typing in a field.

## Where an app differs

- **Rivet Files**: Ctrl+N is New Window and Ctrl+Shift+N is New Folder, as in other file managers. Backspace goes back. Ctrl+Q closes the window.
- **Rivet FTP**: Ctrl+N is New Window and Ctrl+Shift+N is New Folder. Backspace goes up a folder. Ctrl+Q closes the window.
- **Rivet Terminal**: every key gets Shift too (Ctrl+Shift+T, Ctrl+Shift+F, Ctrl+Shift+?), so Ctrl keys reach the programs running in it. Ctrl+Shift+W closes the pane, then the tab, and Ctrl+Shift+Q closes the window.
- **Rivet Edit**: Ctrl+O opens a folder.
- **Rivet Notes**: Ctrl+[ and Ctrl+] go back and forward. Shift+F9 switches between folders and tags. Ctrl+Q closes the window.
- **Rivet Cinema and Long Shot**: F goes full screen too.

Softcore's keys are its own; see [Keys and chords](/docs/softcore/keys/). It leaves Ctrl+Tab to the apps.
