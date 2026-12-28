---
title: The Rivetsoft ethos
description: What Rivetsoft is built on, and why each piece of it works the way it does.
---

Rivetsoft is built for fun and held together with rivets. These are the habits that hold it together. Each one is something the code already does, so a change that breaks one needs a good reason.

**Every piece works alone, and together.** Rivet Files is a file manager on GNOME, KDE or any other desktop, and Rivet Shell runs beside whatever apps you already use. Put them together and they share one look, one file picker and one set of colors. When a piece is missing, the feature that needs it is left out quietly.

**Rust and egui, no GTK or Qt.** Every app is drawn by the same toolkit, so menus, Preferences and the quick panel (`Ctrl+P`) are the same everywhere. A fix in a shared crate reaches every app at once.

**Standard ways over private ones.** Notifications, the tray, media keys, the file picker, bookmarks and default apps go through the freedesktop interfaces and the desktop's own files. Rivetsoft's apps work with other desktops' apps, and the other way around.

**A frame never waits.** Reading a folder, decoding a picture or running a program happens on a thread that reports back, so the window keeps drawing while the work goes on.

**Light on memory, and quick.** Every app sets up memory the same way and hands what it freed back to the system. Changes that claim to be faster or smaller are measured before and after, and the numbers are written down.

**General, not for one machine.** No hard-coded paths, compositors or hardware. The apps check what is there and leave out what isn't, without errors on screen.

**Zero telemetry.** The apps collect nothing about you or how you use them, and crash reports stay on your computer unless you choose to share one, and [Privacy](/docs/privacy/) lists what does go online.

**Plain, calm words.** A label says what a thing does. An error says what happened and what to do next. The apps have no exclamation marks; the homepage keeps all of them.

**Our own code.** Rivetsoft is original work, with no fork and no copied source. Libraries come in through their licenses, and Rivetsoft stays MIT or Apache-2.0: nothing under the GPL or LGPL is bundled or linked when building. When an app needs such a library, it uses the system's copy at run time or runs it as a separate program.

**Real screenshots, or none.** Every picture of an app is the app drawing itself, with tidy sample data. No mockups. If there is no picture yet, the page says so.

**Releases for everyone.** Each app is released on its own, with its own version and changelog. Rivet Manager installs and updates all of them from those releases, so nobody needs a build tool to keep up.

**Robots, under human direction.** As the homepage says, we use robots to do our bidding. AI agents write much of the code, and a human chooses what gets built, looks at the results and decides what ships. Proudly vibe-coded with sloppy love. Rivet, the mascot, did not read the code. He's a rivet.

Ready to help? [Contributing](/docs/contributing/) has the steps, and [Building a Rivetsoft app](/docs/contributing/building-an-app/) walks through a new app.
