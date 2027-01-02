---
title: Rivet FTP
description: How to connect, move and edit files, use SSH keys and saved connections from a terminal, and the keys in Rivet FTP.
---

Rivet FTP is a dual-pane SFTP, FTP and FTPS client with a transfer queue. Saved SFTP connections are also there for `ssh`.

![Rivet FTP connected, in the pink scheme](../../../../assets/screenshots/ftp-connected-wide.png)

## Connect

The quick-connect bar takes `user@server`, `sftp://user@server:port/folder`, `ftp://…` or `ftps://…`. `user@server` alone means SFTP. To keep a connection, use New Connection (Ctrl+Shift+K); it shows in the sidebar, where connections sit in groups that fold.

![The New Connection window](../../../../assets/screenshots/ftp-new-connection-wide.png)

Passwords are never written into the connections file. If you ask the window to remember a password or a key passphrase, it goes in the desktop keyring.

## Move files

Drag between the panes, double-click a file to send it across, or use Upload (Ctrl+U) and Download (Ctrl+D). Files and whole folders go into a queue. A failed transfer can be retried from its row.

When a file is already on the other side, the dates and sizes are compared first. You can keep the copy already there, replace the older files, or replace all of them. Preferences, Transfers sets that choice to ask, replace, or skip, and whether a double-click sends the file or only selects it.

![A dialog comparing two items that are already on the server](../../../../assets/screenshots/ftp-replace-wide.png)

## Edit a file on the server

Right-click a file on the server and choose Open in Editor (or press F4), or Open With to pick an app. Rivet FTP downloads it to a private folder, opens it, and sends each save back. If the server copy changed, it asks before replacing it.

The files open for editing are listed above the transfers. Stop ends it and deletes the local copy. Preferences, Transfers chooses the editor: one app, or the default for each type.

## Permissions

Properties (Ctrl+I, or the right-click menu) shows a file's size, date, owner, and permissions, and changes the permissions (chmod), for one file or for everything in a folder.

![Info for a file on the server](../../../../assets/screenshots/ftp-info-wide.png)

## FTP and FTPS

FTP and FTPS have the same two panes, queue and saved connections as SFTP.

![Rivet FTP connected to a server over FTPS](../../../../assets/screenshots/ftp-ftps-wide.png)

- **FTPS** is explicit (`AUTH TLS`, usually port 21) or implicit (TLS from the start, usually port 990). The server's certificate is checked against the ones your system trusts; for a server with its own authority, name that authority's file in `RIVET_FTP_CA`. When no authority vouches for a certificate, Rivet FTP shows its fingerprint and asks before trusting it the first time, and warns you if it changes.
- **FTP** sends your password and files unencrypted.
- **Passive** mode by default; **Active** is there for servers that need it.
- Files are copied in binary, and keep their dates when the server allows it.
- **Retry** on a file that stopped partway carries on from where it got to. Folders start over.
- A login with no user name is anonymous.

```sh
rivet-ftp add Mirror ftps://me@files.example.org/pub          # explicit
rivet-ftp add Old ftps://me@files.example.org:990             # implicit (or --implicit)
rivet-ftp add Scanner ftp://me@192.168.1.9 --active
```

## SSH keys

SFTP goes through the system's own `sftp` program, so your keys, the ssh agent, `~/.ssh/config`, and known_hosts apply. A new server is trusted on first use. A changed server key is refused.

Preferences, SSH Keys lists the keys in `~/.ssh`. From there you can:

- make a new Ed25519 or RSA 4096 key, with an optional passphrase;
- copy a public key;
- add a key to a server, which runs `ssh-copy-id` in a terminal.

Each connection's settings pick its key. With no key chosen, ssh tries the agent and its usual keys. A key with a passphrase asks for it when you connect, and can keep it in the keyring; a key already in your ssh agent (`ssh-add`) is never asked for. Private keys stay in `~/.ssh`.

![Preferences, SSH Keys](../../../../assets/screenshots/ftp-keys-wide.png)

## Saved connections in a terminal

A connection you save in the window also works from a terminal. Nothing needs exporting: the window and the `rivet-ftp` command read the same file.

```sh
rivet-ftp list
```

That prints each connection's name, type, and address. Use the name with the other commands. A name with spaces can be quoted, or written in its short form: small letters with dashes, so "Work site" is `work-site`.

```sh
rivet-ftp ssh work-site               # log in, starting in the saved remote folder
rivet-ftp ssh work-site git status    # run one command there
rivet-ftp sftp work-site              # the sftp command line, in that folder
rivet-ftp show work-site              # everything saved about it
rivet-ftp url work-site               # its address, for other programs
rivet-ftp open work-site              # open the window, connected
```

`ssh` and `sftp` use the key chosen for the connection. Add `--print` to see the command instead of running it. These two need an SFTP connection.

Passwords are not in the connections file. A connection that logs in with a password asks for it in the terminal. A key with a passphrase asks for it in the terminal, unless it's in your ssh agent (`ssh-add`).

### Plain ssh, scp, rsync and git

Rivet FTP also writes your SFTP connections as an ssh config, at `~/.config/rivet-ftp/ssh_config`, each time you save one. Add this line near the top of `~/.ssh/config`:

```
Include ~/.config/rivet-ftp/ssh_config
```

After that, the short names work in any program that uses ssh:

```sh
ssh work-site
scp notes.txt work-site:/var/www/
rsync -av ./site/ work-site:/var/www/
git clone work-site:repos/project.git
```

`rivet-ftp ssh-config` prints the Include line with the right path for your computer. The same line is in the window, under Preferences, Connections.

### Saving one from a terminal

```sh
rivet-ftp add "Work site" sftp://me@example.com:2222/var/www --key id_ed25519 --local ~/Sites/work
rivet-ftp add Pi pi@192.168.1.4       # user@server alone means SFTP
rivet-ftp add Pi pi@192.168.1.4 --category Home --note "Under the TV" --replace
rivet-ftp keys                        # your SSH keys, and which connections use them
rivet-ftp remove Pi
```

`--category` puts it in a group in the sidebar, `--note` keeps a note with it, and `--replace` writes over a connection with the same name. A connection added this way shows in the window the next time it opens. `rivet-ftp --help` lists every command.

## The connections file

Connections are stored in `~/.config/rivet-ftp/connections.conf`: plain text, readable only by you. You can edit it by hand.

```ini
[Work site]
protocol=sftp
host=example.com
port=2222
user=me
key=~/.ssh/id_ed25519
remote=/var/www
local=~/Sites/work
category=Clients
note=Staging, not production
```

## Keys

These are also in the menus. Help, Keyboard Shortcuts (F1) lists them all and lets you change any of them; the keys Rivetsoft's apps share are in [Keyboard shortcuts](/docs/keys/).

| Keys | What |
| --- | --- |
| Tab | Switch between the panes. |
| Enter | Open a folder, or send a file to the other side. |
| Backspace, Alt+Up | Up a folder. Alt+Home is this computer's home folder; the server's is Server Home in the Go menu. |
| Up, Down | Move through the list. Shift extends the selection. |
| Ctrl+A | Select everything. |
| F4 | Open a server file in an editor. |
| Ctrl+U, Ctrl+D | Upload or download the selection. |
| F2 | Rename. |
| Delete | Delete on the server, after a confirmation. |
| Space | Preview a file. |
| Ctrl+I, Alt+Enter | Properties. |
| Ctrl+N | New window. |
| Ctrl+Shift+N | New folder. |
| Ctrl+L | Type a path. |
| Ctrl+Shift+K, Ctrl+K | New connection, quick connect. |
| Ctrl+Shift+D | Disconnect. |
| Ctrl+H | Show hidden files. |
| Ctrl+M, F9, F8 | Show or hide the menu bar, connections, transfers. |
| F5 | Refresh. |
| Ctrl+T, Ctrl+W | New tab, close the tab. |
| Ctrl+Tab, Ctrl+Shift+Tab | Next, previous tab. Ctrl+Page Down and Ctrl+Page Up do this too. |
| Ctrl+, | Preferences. |
| Ctrl+Q | Close the window. |

## AI tools

AI assistants can use Rivet FTP to list your saved connections and the folders on them, download, upload, and open a connection for you. The command is `rivet-ftp mcp`, a tool server that speaks MCP over standard input and output. Downloads and uploads never write over a file. With Ask first on, which is the default, your AI app asks you before a download or before a connection opens. An upload always asks.

`rivet-ftp mcp --all` also offers the tools of your other Rivetsoft apps that have them. The AI Tools page in Preferences has a switch for each tool and for Ask first, and it copies the lines your AI app's settings need. [Connect an AI app](/docs/ai-tools/) has the setup.

## More

- A filter field above each pane's list narrows it as you type, and files dropped on the window are uploaded.
- The transfer list has Retry Failed and Clear Finished.
- With Rivet Shell's App Menu item, the menus sit on the panel.
- Rivet Shell's FTP plugin puts the saved connections on the panel and under `@ftp` in the launcher; turn it on in Settings, Plugins. [Plugins and hooks](/docs/shell/plugins/) has more.

The current downloads are on the [FTP page](/ftp/). More is in the [FTP README](https://github.com/rivetsoft/apps/blob/main/apps/rivet-ftp/README.md).

## Installing

The [install guide](/docs/apps/install/) has the usual ways. Unpacking the archive and running `install.sh` puts `rivet-ftp` in `~/.local/bin` and adds Rivet FTP to the app launcher.

The program is a portable x86_64 build, linked against glibc 2.31. The window needs [the same libraries as Rivet Files](/docs/files/#installing).

### From source

It needs Rust 1.88 or newer. From the top of a checkout of the [Rivetsoft Apps repository](https://github.com/rivetsoft/apps), this builds a release, puts the program in `~/.local/bin` and adds it to the app launcher:

```sh
utilities/rivet-dev install ftp
```

To try a build without installing it:

```sh
cargo build --release -p rivet-ftp
./target/release/rivet-ftp
./target/release/rivet-ftp open work-site
./target/release/rivet-ftp --help
```

A build run from the `target` folder doesn't add a launcher entry.

### What is next

Pause and resume, more than one transfer at a time, folder sync, reconnecting after a drop, and Rivetsoft's icon and compact views inside the panes. The checklist is [docs/rivet-ftp-parity.md](https://github.com/rivetsoft/apps/blob/main/docs/rivet-ftp-parity.md).
