---
title: Rivet Lockbox
description: Rivetsoft's keyring, which keeps the passwords apps save, encrypted on disk, and unlocks when you log in.
---

Rivet Lockbox is Rivetsoft's keyring. Apps keep passwords, tokens and keys in it through the freedesktop Secret Service, the way they use GNOME Keyring or KWallet, so browsers, editors, sync clients and `secret-tool` work with it unchanged. Each collection is encrypted on disk with a key made from its password.

Rivet Lockbox is an early alpha. Locking after a time unused isn't built yet, and on other desktops it has no password window of its own yet: the questions are Rivet Shell's.

![Rivet Shell asking for the keyring's password, because Rivet FTP wants to use your saved passwords](../../../../assets/screenshots/lockbox-unlock-wide.jpg)

## Get it

The [Rivetsoft desktop](/docs/desktop/install/) brings it. On Arch, `sudo pacman -S rivet-lockbox` installs it on its own. Elsewhere, its release download has an `install.sh` that installs it for everyone.

## Unlock it when you log in

Lockbox can unlock with your login password. Rivet Mixtape sets this up already, and so do the Debian and Ubuntu packages (`sudo pam-auth-update` turns it off or on again). Elsewhere you add the lines yourself, to your login screen's PAM file. For greetd on Arch, that's `/etc/pam.d/greetd`:

```
-auth      optional  pam_rivet_lockbox.so
-session   optional  pam_rivet_lockbox.so
-password  optional  pam_rivet_lockbox.so
```

Fedora keeps greetd's file in `/usr/lib/pam.d`, so copy it to `/etc/pam.d` first and add the lines to the copy:

```sh
sudo cp /usr/lib/pam.d/greetd /etc/pam.d/greetd
printf '%s\n' '-auth      optional  pam_rivet_lockbox.so' '-session   optional  pam_rivet_lockbox.so' '-password  optional  pam_rivet_lockbox.so' | sudo tee -a /etc/pam.d/greetd
```

On openSUSE, `sudo rivet-greeter --setup` offers to add them.

For a changed login password to change the keyring's too, `/etc/pam.d/passwd` needs the `-password` line.

## Moving over from another keyring

Only one keyring can answer apps at a time. If GNOME Keyring or KWallet already holds your passwords and Lockbox holds none, Lockbox lets it keep answering until you import:

```sh
rivet-lockbox import
```

Or use Import on Settings' Passwords page. Your other keyring asks for its own password. KWallet can only be imported with its Secret Service option on. Turning the other keyring off is left to you.

## The Passwords page

Rivet Shell's [Settings](/docs/desktop/settings/) has a Passwords page: search what apps saved, copy a password (it leaves the clipboard after 30 seconds), delete one, change the keyring's password, and choose when it locks.

## Locking

Lockbox locks when the screen locks and before the computer suspends, unless you turn either off. A locked collection's key isn't kept in memory.

## Commands

```sh
rivet-lockbox status   # who answers as the Secret Service, and each collection
rivet-lockbox import   # bring over the passwords of the keyring that answers now
rivet-lockbox lock     # lock every collection
```

The collections are files in `~/.local/share/rivet-lockbox/`. The design and what it protects against are in [the keyring notes](https://github.com/rivetsoft/apps/blob/main/docs/keyring.md).
