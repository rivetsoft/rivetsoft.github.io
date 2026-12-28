// Rivet Mixtape, the live and installable ISO from rivetsoft/rivet-mixtape. It has no page of its own
// on the site and no release in rivetsoft/apps, so the Desktop hub, the header's Desktop menu and the
// footer link to its docs section and take its words from here.
export const mixtape = {
  name: "Rivet Mixtape",
  role: "Try it all",
  headline: "Try the whole desktop. Commit to nothing.",
  points: [
    { icon: "cd", text: "Runs live from a USB stick or a virtual machine" },
    { icon: "floppy", text: "Installs as CachyOS with the Rivetsoft desktop" },
    { icon: "bolt", text: "One pacman -Syu updates all of it" },
  ],
  icon: "brand/rivet-mixtape/mark/rivet-mixtape-mark-light.svg",
  shot: "mixtape-live-desktop-wide.png",
  shotAlt: "Rivet Mixtape's live session: Rivet Shell's panel, clock and dock over the Dusk wallpaper",
  thumbs: [
    { file: "screenshots/mixtape-installer-start-wide.png", alt: "Rivet Mixtape's installer, opened from the dock of the live session" },
    { file: "screenshots/mixtape-installed-greeter-wide.png", alt: "Rivet Greeter on an installed Rivet Mixtape, in the Retro style" },
    { file: "screenshots/mixtape-installed-update-wide.png", alt: "sudo pacman -Syu in Rivet Terminal, updating CachyOS and Rivetsoft's apps together" },
  ],
  docs: "docs/mixtape/",
  live: "docs/mixtape/live/",
  install: "docs/mixtape/install/",
  download: "https://github.com/rivetsoft/rivet-mixtape/releases/latest",
} as const;
