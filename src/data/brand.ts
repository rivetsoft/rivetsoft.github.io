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

/** The colors, as in the brand guide: pink and its partners, the Retro colors, and the grounds. */
export const palette = [
  { name: "Pink", hex: "#d53f8c", use: "The accent: the rivet, fills and large type. Not for small text." },
  { name: "Press", hex: "#992f64", use: "Pink text and links on light backgrounds; the rivet's shank." },
  { name: "Soft pink", hex: "#e07aab", use: "Pink text and links on dark backgrounds." },
  { name: "Tint", hex: "#f4b7d2", use: "The rivet's shine, and its shank in Retro." },
  { name: "Yellow", hex: "#fff270", use: "Stickers and badges, behind ink." },
  { name: "Green", hex: "#3ecf9a", use: "Download and install buttons." },
  { name: "Blue", hex: "#0084b8", use: "Selected items and chips." },
  { name: "Light blue", hex: "#40a3ca", use: "Blue on dark backgrounds, grid lines." },
  { name: "Soon gray", hex: "#d0d0d0", use: "The Soon tag, under ink, in both themes." },
  { name: "Paper", hex: "#e9dee5", use: "The site's light background." },
  { name: "Paper white", hex: "#fffafc", use: "The logo's light ground, and its ring on dark." },
  { name: "Ink", hex: "#24121b", use: "Outlines, hard shadows, the dark background." },
] as const;

/** The fonts, all under the SIL Open Font License. Barlow Condensed is only ever the wordmark. */
export const fonts = [
  { name: "Barlow Condensed", use: "The wordmark only, in Medium 500", family: undefined, specimen: "brand/masters/lockup/rivetsoft-lockup-modern-light.svg", url: "https://fonts.google.com/specimen/Barlow+Condensed" },
  { name: "Space Grotesk", use: "Headings and text", family: '"Space Grotesk", sans-serif', specimen: undefined, url: "https://fonts.google.com/specimen/Space+Grotesk" },
  { name: "Space Mono", use: "Labels, versions and code", family: '"Space Mono", monospace', specimen: undefined, url: "https://fonts.google.com/specimen/Space+Mono" },
] as const;

/** How to use the files, from the brand guide. The Assets page and the zip's README both show these. */
export const usage = [
  "Leave clear space on every side of the mark and the logo: a quarter of the mark's height.",
  "Smallest sizes: the mark 16 px (Retro 32 px), the logo 20 px tall (Retro 24 px). In print: 6 mm, 10 mm and 7 mm.",
  "At 16 and 24 px, use the pixel masters as drawn. Don't scale the vector below 32 px.",
  "Don't recolor, rotate or stretch it, slant the word (Retro included), space out its letters, set it on a plate, drop the ring or add glows, gradients or effects. Never retype the name in another font.",
  "On a dark background, use the dark versions.",
  "Use Rivet the mascot as drawn, without changing his face or colors. He is never tinted.",
  "Rivet the mascot is for everything else. The Rivets, with round caps and glasses, appear only for Riveting, Burrow Bubble and AI. Never swap them.",
  "Show screenshots as they are. Cropping is fine; changing what an app shows isn't.",
] as const;

/** The full set of logo masters in public/brand/masters/: every variant with its PNG sizes, the lockups and the web files. */
const markSizes = [16, 24, 32, 48, 64, 128, 256, 512] as const;
export const masters = {
  marks: [
    { id: "modern-light", name: "Modern, light", on: "light", pixel: true },
    { id: "modern-dark", name: "Modern, dark", on: "dark", pixel: true },
    { id: "retro-light", name: "Retro, light", on: "light", pixel: false },
    { id: "retro-dark", name: "Retro, dark", on: "dark", pixel: false },
    { id: "ink", name: "One color, ink", on: "white", pixel: true },
    { id: "white", name: "One color, white", on: "pink", pixel: true },
  ].map((mark) => ({
    ...mark,
    svg: `brand/masters/svg/rivetsoft-mark-${mark.id}.svg`,
    pixelSvgs: mark.pixel ? [16, 24].map((size) => ({ size, file: `brand/masters/svg/rivetsoft-mark-${mark.id}-${size}px.svg` })) : [],
    pngs: markSizes.map((size) => ({ size, file: `brand/masters/png/rivetsoft-mark-${mark.id}-${size}.png` })),
  })),
  lockups: [
    { id: "modern-light", name: "Modern, light", on: "light" },
    { id: "modern-dark", name: "Modern, dark", on: "dark" },
    { id: "retro-light", name: "Retro, light", on: "light" },
    { id: "retro-dark", name: "Retro, dark", on: "dark" },
  ].map((lockup) => ({
    ...lockup,
    svg: `brand/masters/lockup/rivetsoft-lockup-${lockup.id}.svg`,
    pngs: [64, 128, 256].map((size) => ({ size, file: `brand/masters/lockup/rivetsoft-lockup-${lockup.id}-${size}h.png` })),
  })),
  web: [
    { name: "Avatar, 400 px", files: ["brand/masters/web/avatar-400.svg", "brand/masters/web/avatar-400.png"] },
    { name: "Banner, 1500 × 500", files: ["brand/masters/web/mastodon-header-1500x500.svg", "brand/masters/web/mastodon-header-1500x500.png"] },
    { name: "Tab icon", files: ["brand/masters/web/favicon.ico"] },
    { name: "Home screen icon, 180 px", files: ["brand/masters/web/apple-touch-icon.png"] },
  ],
};

/** Every file in public/brand/masters/, for the zip. */
export const masterFiles = [
  ...masters.marks.flatMap((mark) => [mark.svg, ...mark.pixelSvgs.map((f) => f.file), ...mark.pngs.map((f) => f.file)]),
  ...masters.lockups.flatMap((lockup) => [lockup.svg, ...lockup.pngs.map((f) => f.file)]),
  ...masters.web.flatMap((item) => item.files),
];

/** Burrow Bubble's own masters in public/brand/burrow-bubble/: the mark and the lockup, each in six versions. */
const bbDir = "brand/burrow-bubble";
const bbVersions = [
  { id: "light", name: "Light", on: "bb-light", pixel: [16, 24, 32], pngs: [16, 24, 32, 48, 64, 128, 256, 512] },
  { id: "dark", name: "Dark", on: "bb-dark", pixel: [16, 24, 32], pngs: [16, 24, 32, 48, 64, 128, 256, 512] },
  { id: "retro-light", name: "Retro, light", on: "bb-light", pixel: [], pngs: [64, 128, 256, 512] },
  { id: "retro-dark", name: "Retro, dark", on: "bb-dark", pixel: [], pngs: [64, 128, 256, 512] },
  { id: "ink", name: "One color, ink", on: "bb-light", pixel: [16, 24], pngs: [16, 24, 48, 64, 128, 256, 512] },
  { id: "white", name: "One color, white", on: "bb-dark", pixel: [16, 24], pngs: [16, 24, 48, 64, 128, 256, 512] },
] as const;
export const burrowBubbleMasters = {
  marks: bbVersions.map((version) => ({
    id: version.id,
    name: version.name,
    on: version.on,
    svg: `${bbDir}/mark/burrow-bubble-mark-${version.id}.svg`,
    pixelSvgs: version.pixel.map((size) => ({ size, file: `${bbDir}/mark/burrow-bubble-mark-${version.id}-${size}px.svg` })),
    pngs: version.pngs.map((size) => ({ size, file: `${bbDir}/mark/png/burrow-bubble-mark-${version.id}-${size}.png` })),
  })),
  lockups: bbVersions.map((version) => ({
    id: version.id,
    name: version.name,
    on: version.on,
    svg: `${bbDir}/lockup/burrow-bubble-lockup-${version.id}.svg`,
    pngs: [64, 128, 256].map((size) => ({ size, file: `${bbDir}/lockup/png/burrow-bubble-lockup-${version.id}-${size}.png` })),
  })),
};

/** Every file in public/brand/burrow-bubble/, for the zip. */
export const burrowBubbleFiles = [
  ...burrowBubbleMasters.marks.flatMap((mark) => [mark.svg, ...mark.pixelSvgs.map((f) => f.file), ...mark.pngs.map((f) => f.file)]),
  ...burrowBubbleMasters.lockups.flatMap((lockup) => [lockup.svg, ...lockup.pngs.map((f) => f.file)]),
];

/** Rivet Mixtape's masters in public/brand/rivet-mixtape/: a burned CD with the name in Aaron's
 * hand. The full SVGs draw the wear with filters and masks, so the PNGs are the copies for places
 * that skip them. The 64 px masters drop the scratches; the 32 px ones also swap the writing for a squiggle. */
const mxDir = "brand/rivet-mixtape";
const mxVersions = [
  { id: "light", name: "Light", on: "white", pixel: [32, 64], pngs: [16, 24, 32, 48, 64, 128, 256, 512] },
  { id: "dark", name: "Dark", on: "dark", pixel: [32, 64], pngs: [16, 24, 32, 48, 64, 128, 256, 512] },
  { id: "retro-light", name: "Retro, light", on: "light", pixel: [64], pngs: [64, 128, 256, 512] },
  { id: "retro-dark", name: "Retro, dark", on: "dark", pixel: [64], pngs: [64, 128, 256, 512] },
  { id: "ink", name: "One color, ink", on: "white", pixel: [32, 64], pngs: [16, 24, 48, 64, 128, 256, 512] },
  { id: "white", name: "One color, white", on: "dark", pixel: [32, 64], pngs: [16, 24, 48, 64, 128, 256, 512] },
] as const;
export const rivetMixtapeMasters = {
  marks: mxVersions.map((version) => ({
    id: version.id,
    name: version.name,
    on: version.on,
    svg: `${mxDir}/mark/rivet-mixtape-mark-${version.id}.svg`,
    pixelSvgs: version.pixel.map((size) => ({ size, file: `${mxDir}/mark/rivet-mixtape-mark-${version.id}-${size}px.svg` })),
    pngs: version.pngs.map((size) => ({ size, file: `${mxDir}/mark/png/rivet-mixtape-mark-${version.id}-${size}.png` })),
  })),
  lockups: mxVersions.map((version) => ({
    id: version.id,
    name: version.name,
    on: version.on,
    svg: `${mxDir}/lockup/rivet-mixtape-lockup-${version.id}.svg`,
    pixelSvgs: version.pixel.map((size) => ({ size, file: `${mxDir}/lockup/rivet-mixtape-lockup-${version.id}-${size}px.svg` })),
    pngs: [64, 128, 256].map((size) => ({ size, file: `${mxDir}/lockup/png/rivet-mixtape-lockup-${version.id}-${size}.png` })),
  })),
};

/** Every file in public/brand/rivet-mixtape/, for the zip. */
export const rivetMixtapeFiles = [
  ...rivetMixtapeMasters.marks.flatMap((mark) => [mark.svg, ...mark.pixelSvgs.map((f) => f.file), ...mark.pngs.map((f) => f.file)]),
  ...rivetMixtapeMasters.lockups.flatMap((lockup) => [lockup.svg, ...lockup.pixelSvgs.map((f) => f.file), ...lockup.pngs.map((f) => f.file)]),
];

/** Where to find Rivetsoft. */
export const links = [
  { name: "Mastodon", url: "https://mastodon.social/@rivetsoft", label: "@rivetsoft@mastodon.social" },
  { name: "Bluesky", url: "https://bsky.app/profile/rivetsoft.org", label: "@rivetsoft.org" },
  { name: "GitHub", url: "https://github.com/rivetsoft", label: "github.com/rivetsoft" },
  { name: "YouTube", url: "https://www.youtube.com/@rivetsoft", label: "youtube.com/@rivetsoft" },
  { name: "X", url: "https://x.com/rivetsoft", label: "x.com/rivetsoft" },
  { name: "Blog", url: "/blog/", label: "rivetsoft.org/blog" },
  { name: "RSS", url: "/rss.xml", label: "rivetsoft.org/rss.xml" },
] as const;

/** Every app's icon, by name, held apps too, with Burrow Bubble's and Rivet Mixtape's marks. SVGs in public/; a `png`
 * is a ready-made copy that npm run brand:png leaves alone. */
export const brandIcons: { name: string; svg: string; png?: string }[] = [
  ...allApps.flatMap((app) => {
    const svg = app.icon ?? app.homeIcon;
    return svg ? [{ name: app.name, svg }] : [];
  }),
  { name: "Burrow Bubble", svg: `${bbDir}/mark/burrow-bubble-mark-light.svg`, png: `${bbDir}/mark/png/burrow-bubble-mark-light-512.png` },
  { name: "Rivet Mixtape", svg: `${mxDir}/mark/rivet-mixtape-mark-light.svg`, png: `${mxDir}/mark/png/rivet-mixtape-mark-light-512.png` },
].sort((a, b) => a.name.localeCompare(b.name));

/** The PNG copy of a logo, mascot picture or icon, written by npm run brand:png. */
export function pngFor(kind: "logo" | "mascot" | "icon", svg: string): string {
  const name = svg.split("/").pop()!.replace(/\.svg$/, ".png");
  return kind === "logo" ? `brand/png/${name}` : `brand/png/${kind}/${name}`;
}
