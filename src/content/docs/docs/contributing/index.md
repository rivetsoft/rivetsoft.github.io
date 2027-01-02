---
title: Contributing
description: Report a bug, ask for a feature, fix a translation or send a change to Rivetsoft.
---

Rivetsoft is four repositories on GitHub:

- [rivetsoft/apps](https://github.com/rivetsoft/apps): Softcore, Rivet Shell, the apps, Rivet Manager and the crates they share.
- [rivetsoft/rivetsoft.github.io](https://github.com/rivetsoft/rivetsoft.github.io): this website and these docs.
- [rivetsoft/plugins](https://github.com/rivetsoft/plugins): the lists of plugins other people make for the apps, and where you submit yours.
- [rivetsoft/rivet-mixtape](https://github.com/rivetsoft/rivet-mixtape): Rivet Mixtape, the live ISO that also installs the desktop.

Changing the code? [Working on the code](/docs/labs/contributing/) in the Labs docs covers setting up a computer, checking a change and sending it. To make an app of your own, start with [Build a Rivetsoft app](/docs/labs/build/).

## What's welcome

- **Bug reports**, with the steps that make it happen. See [Reporting a bug](#reporting-a-bug).
- **Feature requests.** Ask with the [feature request form](https://github.com/rivetsoft/apps/issues/new?template=feature_request.yml) for the apps, the shell and Softcore. Every app's page has a Request a Feature link that fills in the app's name.
- **Fixes and features** for an app, the shell or a shared crate. For anything big, open an issue first so we can agree on the shape.
- **New apps.** [Building a Rivetsoft app](/docs/labs/build/step-by-step/) is the outline.
- **Shell plugins.** A plugin is its own program in any language. Share yours by adding it to [`shell/registry.json`](https://github.com/rivetsoft/plugins/blob/main/shell/registry.json) in a pull request on [rivetsoft/plugins](https://github.com/rivetsoft/plugins); Rivet Shell's Get Plugins list and the [Plugins page](/plugins/) read it. [Writing a plugin](/docs/labs/plugins/) covers making one.
- **Docs fixes** on this site.
- **Translations.** Besides English, most of the apps come in Spanish, German, French, Brazilian Portuguese, Japanese and Simplified Chinese. Those translations are machine-drafted, so fixes from people who speak the language are welcome. Each app's words are in its `locales/` folder, and [Rivetsoft in other languages](https://github.com/rivetsoft/apps/blob/main/docs/i18n.md) has the rules for fixing or adding one.

## Reporting a bug

Bugs go in the issues of the repository they belong to: [apps](https://github.com/rivetsoft/apps/issues) for the apps, the shell and Softcore, and [the website's](https://github.com/rivetsoft/rivetsoft.github.io/issues) for this site.

- Say which app and which version (`rivet-notes --version`), your distribution, and your desktop or compositor.
- If you run the Edge channel in Rivet Manager, say so: edge builds are made every night from `main`.
- After a crash, an app offers **Report on GitHub**, which opens an issue with the report filled in. Read it before you send it, and remove anything you'd rather not share.
