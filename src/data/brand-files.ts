// Everything the Assets page's zip holds, read from disk when the site is built, so a replaced logo
// or a new icon is in the next build's zip with no other change.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { pageApps } from "./apps";
import { brandIcons, burrowBubbleFiles, fonts, links, logos, mascot, masterFiles, palette, pngFor, rivetMixtapeFiles, usage } from "./brand";

const root = process.cwd();
const read = (path: string) => new Uint8Array(readFileSync(join(root, path)));

/** The house-style screenshots: each released app's card picture. Paths inside src/assets. */
export const screenshotList = [
  ...pageApps.filter((app) => app.cardShot).map((app) => ({ file: `screenshots/${app.cardShot}`, alt: app.cardAlt ?? app.homeShots?.find((shot) => shot.file.endsWith(`/${app.cardShot}`))?.alt ?? app.name })),
];

const readme = `Rivetsoft assets
================

From https://rivetsoft.org/assets/

logo/          The logo (light and dark), the mark and the site mark, as SVG and PNG.
masters/       Every logo master: the mark in six versions (svg/, png/ at 16 to 512 px, and
               the 16 and 24 px pixel masters), the logo in four (lockup/), and web files (web/).
burrow-bubble/ Burrow Bubble's mark (mark/) and its logo with the name (lockup/), each in six
               versions, as SVG and PNG, with the 16, 24 and 32 px pixel masters.
rivet-mixtape/ Rivet Mixtape's mark (mark/) and its logo with the name (lockup/), each in six
               versions, as SVG and PNG, with the 64 and 32 px masters for small sizes.
mascot/        Rivet the mascot, as he appears on the site, as SVG and PNG.
icons/         Every app's icon, as SVG and 512 px PNG.
screenshots/   Screenshots of the desktop and the apps.

Colors
${palette.map((color) => `  ${color.hex}  ${color.name}: ${color.use}`).join("\n")}

Fonts (SIL Open Font License)
${fonts.map((font) => `  ${font.name}: ${font.use}. ${font.url}`).join("\n")}

Using them
${usage.map((line) => `  ${line}`).join("\n")}

Links
${links.map((link) => `  ${link.name}: ${link.url.startsWith("/") ? `https://rivetsoft.org${link.url}` : link.url}`).join("\n")}
`;

export function brandFiles(): { name: string; data: Uint8Array }[] {
  return [
    { name: "README.txt", data: new TextEncoder().encode(readme) },
    ...logos.flatMap((logo) => [
      { name: `logo/${logo.id}.svg`, data: read(`public/${logo.svg}`) },
      { name: `logo/${logo.id}.png`, data: read(`public/${pngFor("logo", logo.svg)}`) },
    ]),
    ...[...masterFiles, ...burrowBubbleFiles, ...rivetMixtapeFiles].map((file) => ({ name: file.replace(/^brand\//, ""), data: read(`public/${file}`) })),
    ...mascot.flatMap((art) => [
      { name: `mascot/${art.file}`, data: read(`src/assets/mascot/${art.file}`) },
      { name: `mascot/${art.file.replace(/\.svg$/, ".png")}`, data: read(`public/${pngFor("mascot", art.file)}`) },
    ]),
    ...brandIcons.flatMap((icon) => [
      { name: `icons/${icon.svg.split("/").pop()}`, data: read(`public/${icon.svg}`) },
      { name: `icons/${icon.svg.split("/").pop()!.replace(/\.svg$/, ".png")}`, data: read(`public/${icon.png ?? pngFor("icon", icon.svg)}`) },
    ]),
    ...screenshotList.map((shot) => ({ name: `screenshots/${shot.file.split("/").pop()}`, data: read(`src/assets/${shot.file}`) })),
  ];
}
