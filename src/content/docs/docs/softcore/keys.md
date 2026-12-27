---
title: Keys and chords
description: Softcore's bindings, the default keys, chords, the pointer and touchpad gestures.
---

A binding is a line in the [settings file](/docs/softcore/settings/): keys, then an action.

```
bind.Mod+T=spawn rivet-terminal
bind.Mod+E=
bind.Mod+Shift+P=title="" spawn some-script
```

- `Mod` is Super on displays of its own and Alt in a window. `mod=super` or `mod=alt` says otherwise (`auto` is the default).
- An action is named as niri names it: `focus-column-left`, `move-column-to-workspace 3`, `set-column-width +10%`, `set-window-height 60%`. [Actions](#actions) lists them all.
- An empty binding takes a default away. `default_binds=false` takes them all away.
- `allow-when-locked` before the action lets the keys work on the lock screen.
- `title="…"` before the action is what the keys panel shows for it. `title=""` leaves it out of the panel.

`Mod+Shift+/` shows every binding.

## The default keys

| Keys | What |
| --- | --- |
| `Mod+Return` | Rivet Terminal |
| `Mod+Space` | Rivet Shell's launcher |
| `Mod+E` | Rivet Files |
| `Mod+Q` | Close the window |
| `Mod+Left`, `Right`, `Up`, `Down` (or `H`, `L`, `K`, `J`) | Move the focus |
| `Mod+Home`, `Mod+End` | The first or last column |
| `Mod+Shift+Left`, `Right` (or `H`, `L`) | Move the column |
| `Mod+Shift+Up`, `Down` (or `K`, `J`) | Move the window in its column |
| `Mod+[`, `Mod+]` | Into or out of the column on that side |
| `Mod+R` | The next column width |
| `Mod+Minus`, `Mod+Equal` | A narrower or wider column |
| `Mod+Shift+Minus`, `Mod+Shift+Equal` | A shorter or taller window |
| `Mod+Ctrl+R` | The window as tall as there is room |
| `Mod+F` | A column as wide as the screen |
| `Mod+C` | Center the column |
| `Mod+W` | The column's windows as tabs, or all showing |
| `Mod+Shift+W` | This workspace scrolls the other way |
| `Mod+Shift+F` | Full screen |
| `Mod+Ctrl+Shift+F` | Full screen as the program sees it, in its place |
| `Mod+V` | Float the window, or put it back |
| `Mod+Shift+V` | Between floating windows and columns |
| `Mod+Ctrl+V` | This workspace floats its windows, or puts them back in columns |
| `` Mod+` `` | Show the scratchpad, or put it away |
| `` Mod+Shift+` `` | Put the window away in the scratchpad |
| `Mod+O` | The overview |
| `Super+Tab`, `Super+Shift+Tab` | [Switch windows](/docs/softcore/layout/#the-window-switcher) on this workspace |
| `` Alt+` ``, `` Alt+Shift+` `` | Switch windows of the app in front |
| `Mod+Page Down`, `Mod+Page Up` (or `U`, `I`) | The workspace below or above |
| `Mod+Ctrl+Page Down`, `Page Up` | Move the column to that workspace |
| `Mod+1` to `Mod+9` | A workspace by number |
| `Mod+Ctrl+1` to `9` | Move the column to a workspace by number |
| `Mod+Ctrl+Left`, `Right` | The previous or next display |
| `Mod+Shift+Ctrl+Left`, `Right` | Move the column to that display |
| `Print`, `Mod+S` | [Take a screenshot](/docs/softcore/layout/#screenshots) |
| `Ctrl+Print`, `Alt+Print` | A picture of the display, or of the window, at once |
| `Mod+Alt+8` | [Zoom](/docs/softcore/layout/#zoom) on or off |
| `Mod+Alt+Equal`, `Mod+Alt+Minus` | Zoom in or out |
| `Mod+Alt+K` | Rivet Shell's on-screen keyboard |
| `Mod+Shift+/` | Show these keys |
| `Mod+Shift+Escape` | Give this window every key, or take them back |
| `Mod+Escape` | Lock the screen |
| Volume, mute, microphone, brightness and media keys | Through Rivet Shell, on the lock screen too |
| `Mod+Shift+E` | Leave Softcore |
| `Ctrl+Alt+F1` to `F12` | Another TTY |

The switcher and screenshot keys are Super, Ctrl and Alt, not Mod.

## Actions

Any of these can follow the keys. Anything else is an error, which the panel on screen names.

| Action | What it does |
| --- | --- |
| `spawn COMMAND`, `spawn-sh COMMAND` | Runs a command |
| `close-window` | Closes the window |
| `quit` | Leaves Softcore, after asking; `quit --skip-confirmation` or `quit now` leaves at once |
| `focus-column-left`, `focus-column-right`, `focus-window-up`, `focus-window-down` | Moves the focus |
| `focus-column-first`, `focus-column-last` | The first or last column |
| `move-column-left`, `move-column-right`, `move-window-up`, `move-window-down` | Moves the column, or the window in its column |
| `consume-or-expel-window-left`, `consume-or-expel-window-right` | Into or out of the column on that side |
| `switch-preset-column-width` | The next column width |
| `set-column-width W`, `set-window-height H` | `60%`, `+10%`, `-10%` or pixels |
| `reset-window-height` | The window as tall as there is room |
| `maximize-column`, `center-column` | A column as wide as the screen, or centered |
| `toggle-column-tabbed-display` | Tabs, or all showing |
| `toggle-workspace-scroll`, `set-workspace-scroll horizontal\|vertical\|auto\|default` | Which way the workspace scrolls |
| `toggle-workspace-floating`, `set-workspace-layout scrolling\|floating\|default` | Whether the workspace floats its windows |
| `fullscreen-window`, `toggle-windowed-fullscreen` | Full screen, or full screen in its place |
| `toggle-window-floating`, `switch-focus-between-floating-and-tiling` | Floating windows |
| `toggle-scratchpad [NAME]`, `move-window-to-scratchpad [NAME]` | The scratchpad, or a [named one](/docs/softcore/rules/) |
| `focus-workspace N\|NAME`, `focus-workspace-down`, `focus-workspace-up` | Another workspace |
| `move-column-to-workspace N\|NAME`, `move-window-to-workspace N\|NAME` | Moves the column or only the window there |
| `move-column-to-workspace-down`, `-up`, `move-window-to-workspace-down`, `-up` | The same, a workspace down or up |
| `focus-monitor-left`, `-right` (or `-previous`, `-next`) | Another display |
| `move-column-to-monitor-left`, `-right` (or `-previous`, `-next`) | Moves the column to another display |
| `toggle-overview`, `open-overview`, `close-overview` | The overview |
| `switch-windows`, `switch-windows-previous`, `switch-app-windows`, `switch-app-windows-previous` | The window switcher |
| `screenshot`, `screenshot-screen [FILE]`, `screenshot-window [FILE]` | Screenshots; with a file, saved there and nothing else |
| `toggle-zoom`, `zoom-in`, `zoom-out`, `zoom-off`, `set-zoom N` | [Zoom](/docs/softcore/layout/#zoom); `N` is a level from 1 up |
| `show-hotkey-overlay` | Shows the keys |
| `toggle-keyboard-shortcuts-inhibit` | Gives this window every key, or takes them back |
| `power-off-monitors`, `power-on-monitors` | Turns the screens off or on |
| `reload-config` | Reads the settings file again |
| `change-vt N` | Another TTY |
| `app-shortcut APP ID` | Gives the keys to an app's [global shortcut](/docs/softcore/msg/) |

## Chords

A binding can be several keys pressed one after another, with commas between them.

```
bind.Mod+G,T=spawn rivet-terminal
bind.Mod+G,W,F=title="Browser" spawn firefox
bind.Mod+G,W,M=spawn thunderbird
chord.Mod+G=Go to
chord.Mod+G,W=Internet
```

The first keys open the chord, and a panel shows what can come next: each key with what it does, and a `›` on those that lead on to more keys.

- Press the next key, or go up and down the list with the arrow keys and press Enter.
- Backspace goes back a step. Escape leaves, and so does any key that isn't part of the chord.
- Mod can stay held for the keys after the first.
- `chord.KEYS=Name` names the list those keys open. Without one it shows the keys.
- `chord_panel=false` shows nothing. The keys work the same, and the arrow keys are no longer taken.
- `chord_vim=true` adds J and K for down and up, L to take and H to go back. A step of the chord on one of those letters still wins.
- Keys that begin a chord are no longer a binding of their own: `bind.Mod+W,F=…` takes `Mod+W` away from what it did.

## Sticky, slow and bounce keys

For hands that find some keys hard. Each is off until you turn it on in the [settings file](/docs/softcore/settings/), and a change applies at once.

- `sticky_keys=true`: Shift, Ctrl, Alt or Super pressed and let go on its own stays down for the next key, so Ctrl, then C copies. Several can be down at once. Press one twice and it stays down until you press it a third time. Softcore's own bindings see them too, so Mod, then Q closes a window.
- `slow_keys=true`: a key counts only once it has been held for `slow_keys_delay` milliseconds (300). Let go sooner and nothing is typed.
- `bounce_keys=true`: a key pressed again within `bounce_keys_delay` milliseconds (300) of being let go is ignored.

They apply to real keyboards, not to an on-screen keyboard. `Mod+Alt+K` shows and hides [Rivet Shell's on-screen keyboard](/docs/shell/).

## The pointer

- Mod and the left button picks a window up out of its column. A window's own title bar does too. A mark in the accent color shows where it would go: a bar between two columns for a column of its own, or the upper or lower half of a window for a place in that window's column.
- On a floating window, Mod and the left button moves it, and Mod and the right button resizes it from the nearest corner.
- On a window in a column, Mod and the right button makes the column wider or narrower; the edge nearer the pointer is the one that moves.
- Mod and the wheel goes through the workspaces, and with Shift along the strip.
- Let go where it started and nothing moves.

## Touchpads, touchscreens and pens

These are written and wait for a run on a real machine. See [what isn't built yet](/docs/softcore/status/).

- **Three fingers on a touchpad** move what is in view: along the strip the windows scroll, and across it the workspaces do. **Four fingers** up open the overview, and down close it.
- **A touchscreen** works as the program expects. A finger put down gives the keyboard to what it lands on.
- **A drawing tablet's pen** moves the pointer and reaches the program as a pen, with pressure, tilt and buttons.
- **A program may lock the pointer** in place and read how the mouse moves, or keep it inside its window. This one is checked.
- **Input methods** (fcitx5, ibus) can take what is typed and give text back.
