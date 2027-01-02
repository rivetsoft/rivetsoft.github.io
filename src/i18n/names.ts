import { allApps } from "../data/apps.ts";

/** Product and project names, which stay as they are in every language. Longest first. */
export const names: string[] = [
  ...new Set([
    ...allApps.map((app) => app.name),
    "Rivet Build",
    "Rivet Mixtape",
    "Burrow Bubble",
    "Rivetsoft",
    "ulinaaron",
    "Rivet",
    "Softcore",
    "GitHub",
    "Buckingbar",
    "Catchcan",
    "Snapset",
    "Countersink",
    "Driftpin",
    "Bluesky",
    "YouTube",
    "CachyOS",
    "AppImage",
    "Arch",
    "Debian",
    "Ubuntu",
    "Fedora",
    "openSUSE",
    "Linux",
    "Wayland",
  ]),
].sort((a, b) => b.length - a.length);
