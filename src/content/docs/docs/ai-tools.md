---
title: Connect an AI app
description: Let an AI app use Rivetsoft's apps over MCP, choose which tools it can use and when it has to ask you first.
---

You can let an AI app use Rivetsoft's apps for you, such as to find something in a PDF or turn on Night Light. It's optional, and nothing uses these tools until you connect an AI app. They work over the Model Context Protocol (MCP), so any AI app that speaks it can use them, such as Claude Code or Codex.

These have AI tools: [Files](/docs/files/#ai-tools), [Notes](/docs/notes/#ai-tools), [Edit](/docs/edit/#ai-tools), [Calendar](/docs/calendar/#ai-tools), [Terminal](/docs/terminal/#ai-tools), [FTP](/docs/ftp/#ai-tools), [Reader](/docs/reader/#ai-tools), [Long Shot](/docs/longshot/#ai-tools), [Color](/docs/color/#ai-tools), [Vice](/docs/vice/#ai-tools), [Cinema](/docs/cinema/#ai-tools), [Snip](/docs/snip/#ai-tools), [Rivet Shell](/docs/shell/#ai-tools) and [Rivet Manager](/docs/manager/#ai-tools).

## Set it up

1. Open the app's Preferences (Settings, in Rivet Shell and Rivet Manager) and go to AI Tools.
2. Under Connect an AI app, choose Copy MCP setup, then This App or Rivetsoft's Apps.
3. Paste what it copied into your AI app's MCP settings.

The copied lines hold the command that works for your copy of the app, an AppImage included. The lines are JSON, which many AI apps accept. Codex uses a different format, so add the app there by hand.

To add Rivet Notes by hand in Claude Code:

```sh
claude mcp add notes -- rivet-notes mcp
```

`codex mcp add notes -- rivet-notes mcp` does the same in Codex. Both need the app's command on your `PATH`. For an AppImage, give the file's full path in place of `rivet-notes`.

## One app, or all of them

`PROGRAM mcp` offers one app's tools. `PROGRAM mcp --all` also offers the tools of your other Rivetsoft apps that have them, so one line covers them:

```sh
claude mcp add rivetsoft -- rivet-notes mcp --all
```

An AppImage has to have been started once to be found. Each app still follows its own switches.

[Rivet Manager TUI](/docs/tui/#for-ai-assistants) has a server of its own, `rivet-tui mcp`, which also installs and updates apps.

## When it asks you first

Ask first is a switch in each app's AI Tools page, on by default.

| What a tool does | Ask first on | Ask first off |
| --- | --- | --- |
| Reads | Runs | Runs |
| Reads something private, such as what a terminal shows or your notifications | Asks you | Runs |
| Changes something | Asks you | Runs |
| Some tools, such as the ones that delete something, run a command or upload files | Asks you | Asks you |

The question comes through your AI app. If your AI app can't ask, the tool doesn't run. For a change or a private read, you can turn Ask first off. For something that always asks, use the app yourself instead. Rivet Manager TUI's own tools work a little differently, and [its page](/docs/tui/#for-ai-assistants) explains how.

## Turn tools off

The AI Tools page also has a switch for the whole app and one for each tool. A tool that's off isn't offered to your AI app.
