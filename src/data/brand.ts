// What the Assets page (/assets/) offers, and what scripts/brand-png.mjs draws PNG copies of. Paths
// under public/ are served as they are; mascot art and screenshots are in src/assets. To swap the
// logo, replace the SVGs in public/brand/ (same names) and run npm run brand:png.
import { allApps } from "./apps.ts";

/** The logo files, each shown on the background it's made for. */
export const logos = [
  { id: "rivetsoft-logo", name: "Logo", note: "The rivet in its ring beside the name, for light backgrounds.", svg: "brand/rivetsoft-logo.svg", on: "light" },
  { id: "rivetsoft-logo-dark", name: "Logo, dark", note: "The same, for dark backgrounds.", svg: "brand/rivetsoft-logo-dark.svg", on: "dark" },
  { id: "rivetsoft-mark", name: "Mark", note: "The mark in the Retro look on paper, for avatars. Works on light and dark.", svg: "brand/rivetsoft-mark.svg", on: "both" },
  { id: "rivet-mark", name: "Site mark", note: "The mark alone, as in the site's tab icon. Its ring turns light on a dark screen.", svg: "rivet-mark.svg", on: "light" },
] as const;

/** Rivet the mascot, as he appears on the site. File names in src/assets/mascot. */
export const mascot = [
  { file: "files.svg", name: "Files", alt: "Rivet popping up out of an open folder, among its papers" },
  { file: "edit.svg", name: "Edit", alt: "Rivet studying the code in an editor window" },
  { file: "notes.svg", name: "Notes", alt: "Rivet leaning on a page of notes, pencil at the ready" },
  { file: "terminal.svg", name: "Terminal", alt: "Rivet at the prompt" },
  { file: "ftp.svg", name: "FTP", alt: "Rivet watching a file on its way to a server" },
  { file: "shell.svg", name: "Shell", alt: "Rivet beside a desktop with its panel and dock" },
  { file: "softcore.svg", name: "Softcore", alt: "Rivet beside a strip of columns that runs off both sides" },
  { file: "welcome.svg", name: "Manager", alt: "Rivet popping out of a parcel" },
  { file: "island.svg", name: "Island", alt: "Rivet on a small island with a coconut" },
  { file: "named.svg", name: "Named", alt: "Rivet coming up out of his folder" },
  { file: "not-found.svg", name: "Not found", alt: "Rivet saying he can't help, next to a mushroom" },
  { file: "vibes.svg", name: "Vibes", alt: "Rivet beside the computers that made the apps" },
  { file: "rivet-pixel.svg", name: "Pixel", alt: "Rivet in pixels" },
] as const;

/** The colors, as on the site and in the apps' Retro style. */
export const palette = [
  { name: "Pink", hex: "#d53f8c", use: "The accent: links, buttons, the rivet." },
  { name: "Soft pink", hex: "#e07aab", use: "Pink on dark backgrounds." },
  { name: "Yellow", hex: "#fff270", use: "Stickers and badges, behind ink." },
  { name: "Green", hex: "#3ecf9a", use: "Download and install buttons." },
  { name: "Blue", hex: "#0084b8", use: "Selected items and chips." },
  { name: "Light blue", hex: "#40a3ca", use: "Blue on dark backgrounds, grid lines." },
  { name: "Paper", hex: "#e9dee5", use: "The light background." },
  { name: "Ink", hex: "#24121b", use: "Outlines, hard shadows, the dark background." },
] as const;

/** The site's fonts. Both are under the SIL Open Font License. */
export const fonts = [
  { name: "Space Grotesk", use: "Headings and text", family: '"Space Grotesk", sans-serif', url: "https://fonts.google.com/specimen/Space+Grotesk" },
  { name: "Space Mono", use: "Labels, versions and code", family: '"Space Mono", monospace', url: "https://fonts.google.com/specimen/Space+Mono" },
] as const;

/** Where to find Rivetsoft. */
export const links = [
  { name: "Mastodon", url: "https://mastodon.social/@rivetsoft", label: "@rivetsoft@mastodon.social" },
  { name: "GitHub", url: "https://github.com/rivetsoft", label: "github.com/rivetsoft" },
  { name: "YouTube", url: "https://www.youtube.com/@rivetsoft", label: "youtube.com/@rivetsoft" },
  { name: "Blog", url: "/blog/", label: "rivetsoft.github.io/blog" },
  { name: "RSS", url: "/rss.xml", label: "rivetsoft.github.io/rss.xml" },
] as const;

/** Every app's icon, by name, held apps too, with Rivet Cloud's. SVGs in public/. */
export const brandIcons = [
  ...allApps.flatMap((app) => {
    const svg = app.icon ?? app.homeIcon;
    return svg ? [{ name: app.name, svg }] : [];
  }),
  { name: "Rivet Cloud", svg: "rivet-cloud.svg" },
].sort((a, b) => a.name.localeCompare(b.name));

/** The PNG copy of a logo, mascot picture or icon, written by npm run brand:png. */
export function pngFor(kind: "logo" | "mascot" | "icon", svg: string): string {
  const name = svg.split("/").pop()!.replace(/\.svg$/, ".png");
  return kind === "logo" ? `brand/png/${name}` : `brand/png/${kind}/${name}`;
}
