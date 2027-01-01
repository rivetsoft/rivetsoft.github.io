---
title: Rivet Shell on other compositors
description: Install Rivet Shell on another compositor, with what to turn off, keys to bind and portals.
---

Checked with Rivet Shell 0.15.0, in a test run of each compositor, in January 2027.

## What's been checked

- Each compositor ran headless (niri and Hyprland nested inside a headless compositor), with an empty home folder and its own session bus, and no system bus.
- The shell was started by the start line shown, and the key binds were pressed with a virtual keyboard.
- Checked, with a screenshot of each: start, the launcher, quick settings, notifications, the calendar, the power menu, the overview, the HUD, the clipboard, the lock screen and `grim` screenshots. Each opened both from its `msg` command and from its key, except the calendar, which was checked through `msg` only.
- Not checked yet: a real login from a display manager, unlocking with a password, suspend, log out, restart, shut down, volume, brightness, media, Wi-Fi and Bluetooth, an actual screen share or file dialog, and installing the distro packages.

## Install (all compositors)

**rivetctl** (installs Shell 0.15.0 into `~/.local/bin`, with its portal files in `~/.local/share`). Download the rivetctl AppImage from the [releases page](/releases/?app=rivetctl), then:

```sh
chmod +x rivetctl-*-x86_64.AppImage
./rivetctl-*-x86_64.AppImage install rivetctl
~/.local/bin/rivetctl install shell
```

If `~/.local/bin` isn't on your session's `PATH`, use the full path (`~/.local/bin/rivet-shell`) in the lines below.

**Arch and CachyOS:**

```sh
curl -fsSL https://rivetsoft.org/rivet.asc | sudo pacman-key --add - \
  && sudo pacman-key --lsign-key 9D6850C37B9F5792F8B95E9FE72BA066C6912598 \
  && printf '\n[rivet]\nSigLevel = Required DatabaseRequired\nServer = https://github.com/rivetsoft/apps/releases/download/arch\n' | sudo tee -a /etc/pacman.conf \
  && sudo pacman -Syu rivet-shell
```

**Fedora:**

```sh
sudo dnf copr enable ulinaaron/rivetsoft
sudo dnf install rivet-shell
```

**Debian 13, Ubuntu and openSUSE Tumbleweed:** Add the repository as in [docs/obs.md](https://github.com/rivetsoft/apps/blob/main/docs/obs.md), then `sudo apt install rivet-shell` or `sudo zypper install rivet-shell`.

Optional: `matugen` (colors from your wallpaper), `wl-clipboard`, `grim` and `slurp` (screenshots).

## What to turn off (all compositors)

| The shell does | So stop | If you don't |
| --- | --- | --- |
| Panel and dock | Waybar, swaybar, Noctalia, wf-panel | Both draw |
| Notifications | mako, dunst, swaync | The shell leaves notifications to them |
| Wallpaper | swaybg, hyprpaper, wf-background | Both try to draw the wallpaper |
| Dim after 4 minutes, lock after 5, screens off after 10 | hypridle, swayidle | Both act. Settings warns about it. Or turn off the shell's idle handling in Settings |
| Lock screen | nothing to stop, but remove keys that start swaylock or hyprlock | |
| Password prompts (polkit) | nothing | The shell stays out if another agent runs |

## Commands to bind

`rivet-shell msg launcher | control-center | notifications | overview | power | clipboard | lock | hud | calendar`. The full list is on [Rivet Shell's page](/docs/shell/#commands).

Volume and brightness keys, if you want them through the shell (not checked yet): `msg volume up|down|mute`, `msg mic mute`, `msg brightness up|down`, `msg media play-pause|next|previous`.

There is **no** `msg screenshot`. Bind `grim -g "$(slurp)" - | wl-copy`, or [Rivet Snip](/docs/snip/)'s `rivet-snip capture`. (`grim` was checked on all seven.)

The keys below are a suggestion: Super+Space launcher, Super+A quick settings, Super+N notifications, Super+Tab overview, Super+Esc power, Super+V clipboard, Super+Alt+L lock, Super+H HUD.

## Portals (screen sharing and file pickers)

Rivet Shell installs a portal backend, but your compositor's portal settings don't name it, so nothing changes until you set it. Defaults as shipped on Arch:

| Compositor | Install | Default file picker / screen sharing |
| --- | --- | --- |
| Sway, mango | xdg-desktop-portal, -gtk, -wlr | gtk / wlr |
| niri | -gtk, -gnome | gnome / gnome |
| Hyprland | -gtk, -hyprland | gtk / hyprland |
| labwc, Wayfire | -gtk, -wlr | the shipped file says `wlr;*`, so a GNOME or KDE backend can be picked up if installed |
| river | -gtk, -wlr | no shipped file: set `XDG_CURRENT_DESKTOP=river` and add one |

Optional: Rivet Files as the file picker and Rivet Shell's "Open with" window. Copy your compositor's file from `/usr/share/xdg-desktop-portal/` to `~/.config/xdg-desktop-portal/` (same name; yours replaces the whole file) and add:

```ini
org.freedesktop.impl.portal.FileChooser=rivet
org.freedesktop.impl.portal.AppChooser=rivet-shell
```

For river, the whole file, `~/.config/xdg-desktop-portal/river-portals.conf`:

```ini
[preferred]
default=gtk
org.freedesktop.impl.portal.ScreenCast=wlr
org.freedesktop.impl.portal.Screenshot=wlr
org.freedesktop.impl.portal.Inhibit=none
```

`rivet` needs Rivet Files: its package registers it; after a rivetctl install, turn it on in Rivet Files' Preferences, on the File picker page.
Checked: `xdg-desktop-portal -v` picks these backends on Sway and river. Not checked yet: opening a dialog or sharing a screen through them.

## niri

Checked with niri 26.04.

`~/.config/niri/config.kdl`. In niri's default config, **change** `spawn-at-startup "waybar"` to the first line, and **replace** its own Mod+H, Mod+V, Mod+Escape and Super+Alt+L binds: niri rejects a key bound twice. Add the binds inside the existing `binds { }`.

```kdl
spawn-at-startup "rivet-shell"

binds {
    Mod+Space { spawn "rivet-shell" "msg" "launcher"; }
    Mod+A { spawn "rivet-shell" "msg" "control-center"; }
    Mod+N { spawn "rivet-shell" "msg" "notifications"; }
    Mod+Tab { spawn "rivet-shell" "msg" "overview"; }
    Mod+Escape { spawn "rivet-shell" "msg" "power"; }
    Mod+V { spawn "rivet-shell" "msg" "clipboard"; }
    Super+Alt+L { spawn "rivet-shell" "msg" "lock"; }
    Mod+H { spawn "rivet-shell" "msg" "hud"; }
}
```

`niri-session` sets up the environment for portals. With it, `rivet-shell --install-service` can replace the start line (not checked yet).
Works: workspaces, window title, dock dots. Limits: no zoom. Night Light hasn't been checked on niri yet.
Moving off the defaults drops niri's focus-column-left on Mod+H (the arrow keys still do it), toggle floating (Mod+V) and shortcut inhibit (Mod+Escape): rebind any you use.

## Hyprland

Checked with Hyprland 0.57.2.

`~/.config/hypr/hyprland.lua`. **Hyprland 0.57 reads `hyprland.lua`, not `hyprland.conf`.** With only `hyprland.conf`, it writes a fresh default `hyprland.lua`, and the shell doesn't start.
In the default file, remove the `mainMod .. " + V"` float bind, or rebind it.

```lua
hl.on("hyprland.start", function()
  hl.exec_cmd("rivet-shell")
end)
hl.bind("SUPER + SPACE", hl.dsp.exec_cmd("rivet-shell msg launcher"))
hl.bind("SUPER + A", hl.dsp.exec_cmd("rivet-shell msg control-center"))
hl.bind("SUPER + N", hl.dsp.exec_cmd("rivet-shell msg notifications"))
hl.bind("SUPER + TAB", hl.dsp.exec_cmd("rivet-shell msg overview"))
hl.bind("SUPER + ESCAPE", hl.dsp.exec_cmd("rivet-shell msg power"))
hl.bind("SUPER + V", hl.dsp.exec_cmd("rivet-shell msg clipboard"))
hl.bind("SUPER + ALT + L", hl.dsp.exec_cmd("rivet-shell msg lock"))
hl.bind("SUPER + H", hl.dsp.exec_cmd("rivet-shell msg hud"))
```

For portals and systemd services, start Hyprland through uwsm or add `hl.exec_cmd("dbus-update-activation-environment --systemd WAYLAND_DISPLAY XDG_CURRENT_DESKTOP HYPRLAND_INSTANCE_SIGNATURE")` before the shell's line.
Older Hyprland, with `hyprland.conf` (not checked yet): `exec-once = rivet-shell` and `bind = SUPER, SPACE, exec, rivet-shell msg launcher`.
Works: workspaces, window title, dock dots.

## Sway

Checked with Sway 1.12.

`~/.config/sway/config`. In the default config, delete the `bar { }` block. These binds replace Sway's own Super+Space (focus tiling/floating), Super+A (focus parent), Super+V (split) and Super+H (focus left): rebind any you use.

```
include /etc/sway/config.d/*
exec rivet-shell
bindsym $mod+space exec rivet-shell msg launcher
bindsym $mod+a exec rivet-shell msg control-center
bindsym $mod+n exec rivet-shell msg notifications
bindsym $mod+Tab exec rivet-shell msg overview
bindsym $mod+Escape exec rivet-shell msg power
bindsym $mod+v exec rivet-shell msg clipboard
bindsym $mod+Alt+l exec rivet-shell msg lock
bindsym $mod+h exec rivet-shell msg hud
```

Keep the `include` line: on Arch it hands the session's environment to systemd and D-Bus, which portals need.
Works: workspaces, window title, dock dots. Limits: no zoom.

## mango

Checked with mango 0.19.6.

`~/.config/mango/config.conf`. The start line is **`exec_once`** with an underscore; `exec-once` is rejected as an unknown keyword. Remove the default `SUPER,Tab` (overview) and `SUPER,n` (switch layout) binds.

```
exec_once=dbus-update-activation-environment --systemd WAYLAND_DISPLAY XDG_CURRENT_DESKTOP
exec_once=rivet-shell
bind=SUPER,space,spawn,rivet-shell msg launcher
bind=SUPER,a,spawn,rivet-shell msg control-center
bind=SUPER,n,spawn,rivet-shell msg notifications
bind=SUPER,Tab,spawn,rivet-shell msg overview
bind=SUPER,Escape,spawn,rivet-shell msg power
bind=SUPER,v,spawn,rivet-shell msg clipboard
bind=SUPER+ALT,l,spawn,rivet-shell msg lock
bind=SUPER,h,spawn,rivet-shell msg hud
```

Works: mango's tags as workspace buttons, window title, dock dots. Limits: no zoom.

## labwc

Checked with labwc 0.20.3.

`~/.config/labwc/autostart` (yours replaces the system one, so leave out its waybar, mako, swaybg and swayidle lines):

```sh
dbus-update-activation-environment --systemd WAYLAND_DISPLAY XDG_CURRENT_DESKTOP
rivet-shell &
```

`~/.config/labwc/rc.xml`, inside `<keyboard>` (keep `<default />`; Super+A replaces maximize):

```xml
<default />
<keybind key="W-space"><action name="Execute" command="rivet-shell msg launcher" /></keybind>
<keybind key="W-a"><action name="Execute" command="rivet-shell msg control-center" /></keybind>
<keybind key="W-n"><action name="Execute" command="rivet-shell msg notifications" /></keybind>
<keybind key="W-Tab"><action name="Execute" command="rivet-shell msg overview" /></keybind>
<keybind key="W-Escape"><action name="Execute" command="rivet-shell msg power" /></keybind>
<keybind key="W-v"><action name="Execute" command="rivet-shell msg clipboard" /></keybind>
<keybind key="W-A-l"><action name="Execute" command="rivet-shell msg lock" /></keybind>
<keybind key="W-h"><action name="Execute" command="rivet-shell msg hud" /></keybind>
```

Works: window title, dock dots. Limits: no workspace buttons; the shell doesn't turn the screens off when idle; no zoom; Log Out ends the login session through loginctl.

## river

### river-classic

Checked with river-classic 0.3.18.

`~/.config/river/init` (executable). Add to your existing file; these replace the example's Super+Space (float), Super+H (main ratio) and Super+Alt+L (move right).

```sh
export XDG_CURRENT_DESKTOP=river
dbus-update-activation-environment --systemd WAYLAND_DISPLAY XDG_CURRENT_DESKTOP
riverctl spawn rivet-shell
riverctl map normal Super Space spawn 'rivet-shell msg launcher'
riverctl map normal Super A spawn 'rivet-shell msg control-center'
riverctl map normal Super N spawn 'rivet-shell msg notifications'
riverctl map normal Super Tab spawn 'rivet-shell msg overview'
riverctl map normal Super Escape spawn 'rivet-shell msg power'
riverctl map normal Super V spawn 'rivet-shell msg clipboard'
riverctl map normal Super+Alt L spawn 'rivet-shell msg lock'
riverctl map normal Super H spawn 'rivet-shell msg hud'
```

(`export XDG_CURRENT_DESKTOP=river` is for portals.) Limits: as labwc.

### river 0.4 and later

Tested 0.5.2 with no window manager: the shell starts and `msg` succeeds, but the screen stays black. It needs a river window manager that supports layer-shell, and none has been checked yet.

## Wayfire

Checked with Wayfire 0.11.0.

`~/.config/wayfire.ini`, edits to the sample config:

```ini
[autostart]
autostart_wf_shell = false
rivet_env = dbus-update-activation-environment --systemd WAYLAND_DISPLAY XDG_CURRENT_DESKTOP
rivet_shell = rivet-shell
# remove or comment out: notifications = mako, idle = swayidle ..., gamma = wlsunset

[command]
# remove binding_logout = <super> KEY_ESC and its command
binding_launcher = <super> KEY_SPACE
command_launcher = rivet-shell msg launcher
binding_control_center = <super> KEY_A
command_control_center = rivet-shell msg control-center
binding_notifications = <super> KEY_N
command_notifications = rivet-shell msg notifications
binding_overview = <super> KEY_TAB
command_overview = rivet-shell msg overview
binding_power = <super> KEY_ESC
command_power = rivet-shell msg power
binding_clipboard = <super> KEY_V
command_clipboard = rivet-shell msg clipboard
binding_lock = <super> <alt> KEY_L
command_lock = rivet-shell msg lock
binding_hud = <super> KEY_H
command_hud = rivet-shell msg hud
```

Keep `session-lock`, `foreign-toplevel`, `idle`, `autostart` and `command` in `[core] plugins`. With a trimmed plugin list (no `session-lock`), Lock did nothing.
Works: window title, dock dots. Limits: as labwc.

## COSMIC

COSMIC has layer-shell, so Rivet Shell should run there, but it hasn't been checked yet.
