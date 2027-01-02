---
title: Rivet Greeter
description: A login screen in the wallpaper and colors you chose last, with Rivet Shell's lock screen as its face, and how to set it up with greetd.
---

Rivet Greeter is a login screen for greetd. It has the same clock, picture, password field and power buttons as Rivet Shell's lock screen, over the wallpaper and in the colors each person chose last.

Rivet Greeter has stable releases. Not there yet: a keyboard layout switch, sign-ins that ask for a second code after the password, and accounts that aren't on this computer's own list, such as network logins. Rivet Manager and its terminal version don't install it; see [Setting it up](#setting-it-up).

![Rivet Greeter: the time, Sam Rivers and the password field over a blurred wallpaper](../../../../assets/screenshots/rivet-greeter-wide.png)

## What it does

- **Everyone's own wallpaper.** It shows whoever changed their wallpaper last, in their colors and with their clock. `Up` or `Down` goes to the next account.
- **Pick the desktop.** With more than one installed, the end of the password field names the desktop you'll sign in to. Click it, or press `Left` or `Right`, to change it. It remembers each person's choice.
- **Works without Rivet Shell.** Rivet Shell leaves your wallpaper and look for the greeter whenever they change. On any other desktop, `rivet-greeter sync` does the same.
- **Signs in through greetd**, which starts the desktop you picked, else the one you used last, else the Rivetsoft desktop, else Softcore, else the first Wayland session installed. If you signed in to Softcore before Rivetsoft was installed, it offers Rivetsoft once. Pick Softcore after that and it stays picked.

![A wrong password: the field turns red and says so](../../../../assets/screenshots/rivet-greeter-error-wide.png)

![The Retro style: the clock as a tilted sticker over the same wallpaper](../../../../assets/screenshots/rivet-greeter-retro-wide.png)

## Setting it up

The [Rivetsoft desktop](/docs/desktop/install/) brings Rivet Greeter, with settings for greetd ready to copy. The steps below are for installing it on its own.

You need greetd, and a compositor to show the login screen in: cage, Sway or Softcore. Rivet Greeter is installed for everyone, so there's no AppImage. Download `rivet-greeter-VERSION-x86_64-linux.tar.gz` from the [Greeter page](/greeter/), then:

```sh
tar xzf rivet-greeter-*-x86_64-linux.tar.gz
cd rivet-greeter-*-x86_64-linux
./install.sh              # asks for your password
```

It puts `rivet-greeter` in `/usr/local/bin` and runs `sudo rivet-greeter --setup`. `./install.sh --uninstall` takes it away again, once greetd's settings no longer start it. To build it from the repo instead, run `apps/rivet-greeter/install.sh`, which builds it first.

`--setup` makes `/var/lib/rivet-greeter`, where each person's session leaves a copy of their wallpaper, look, name, picture and session, then prints the lines for greetd. Put one of these in `/etc/greetd/config.toml`:

```toml
[default_session]
command = "cage -s -- rivet-greeter"
# command = "softcore --greeter rivet-greeter"
user = "greeter"
```

With Sway, put `exec "rivet-greeter; swaymsg exit"` in a file and use `command = "sway --config FILE"`. Then change your wallpaper (or run `rivet-greeter sync`) so yours is there, and restart greetd.

## From Rivet Shell's Settings

With Rivet Greeter installed, Rivet Shell's Settings has a Login Screen page. There you can set Rivet Greeter up, have greetd show it, keep it in your wallpaper and colors, choose the desktop it offers you, sign in automatically and choose who it lists.

Changes to greetd's settings go through `rivet-greeter configure` as root, so you're asked for your password. You can run the same commands yourself:

```sh
sudo rivet-greeter configure --use                  # greetd shows Rivet Greeter
sudo rivet-greeter configure --auto sam /usr/bin/rivetsoft-session   # sign sam in without asking
sudo rivet-greeter configure --no-auto
sudo rivet-greeter configure --hide kim             # leave kim off the login screen
sudo rivet-greeter configure --undo                 # put back greetd's previous settings
```

The desktop given to `--auto` is the `Exec` line of a session file in `/usr/share/wayland-sessions`, as written there. Before writing, the new file is checked the way greetd reads it, and the previous one is kept as `config.toml.rivet-backup` (`greetd.conf.rivet-backup` where greetd reads that file). None of this changes which login manager the computer starts.

## Your wallpaper without Rivet Shell

```sh
rivet-greeter sync --wallpaper ~/Pictures/dusk.png
rivet-greeter sync --wallpaper ~/Pictures/dusk.png --clock "%-I:%M %p" --name "Sam Rivers"
```

`sync` takes your desktop's colors the way Rivetsoft's apps do (`~/.config/rivet/colors.css`, matugen's colors, the GTK theme's) and the picture you give it. Run it again when you change the wallpaper, or from your wallpaper program's hook. Without `--wallpaper` it updates the colors and keeps the picture left before.

## Coming from rivet-shell greeter

Rivet Shell 0.1.2 was its own greeter, and `rivet-shell greeter` still runs one: `rivet-greeter` when it's installed, and the same login screen from Rivet Shell when it isn't. The shared folder hasn't changed, so wallpapers already left there show as before. `sudo rivet-greeter --setup` tells you when greetd's settings still name `rivet-shell greeter`.

## Files and trust

| File | What |
| --- | --- |
| `/var/lib/rivet-greeter/` | A folder for each person: wallpaper, look, name, picture and session |

The shared folder works like `/tmp`: anyone can add their own folder, and nobody can change another's. The greeter reads a person's folder, and the files in it, only when that person owns them, so no one can put a wallpaper or a name on someone else's account. Nothing private is kept there: no settings beyond the look, and never a password.

## When something goes wrong

- **It says the account is locked.** After too many wrong passwords, the system locks the account for a while, and the login screen shows how long. Wait it out, or sign in as someone else and run `sudo faillock --user NAME --reset`.
- **Dusk or a plain screen instead of your wallpaper.** The login screen hasn't been given your wallpaper yet. Until it has, it shows Dusk if Rivetsoft's wallpapers are installed (the rivet-wallpapers package), and a plain screen if not. Change yours in Rivet Shell, or run `rivet-greeter sync --wallpaper PICTURE`. If `/var/lib/rivet-greeter` isn't there, run `sudo rivet-greeter --setup` first.
- **It doesn't remember the desktop you picked.** Run `sudo rivet-greeter --setup` again: it gives the folder it keeps those choices in back to greetd's account.
- **A desktop is missing from the list.** It lists the sessions in `/usr/share/wayland-sessions`, and X11 ones too when `startx` is installed. A session whose program isn't installed is left out.
- **The login screen doesn't come up at all.** Press `Ctrl+Alt+F2`, sign in there, and run `journalctl -u greetd -b` to see what greetd said. Check that the compositor in `/etc/greetd/config.toml` is installed.

More is in the [Greeter README](https://github.com/rivetsoft/apps/blob/main/apps/rivet-greeter/README.md).
