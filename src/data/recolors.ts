import type { ImageMetadata } from "astro";
import manifestFile from "../assets/recolors/manifest.json" with { type: "json" };

/**
 * The home page's Colors slideshow: Rivet apps recolored, one app in one color each. The pictures
 * and src/assets/recolors/manifest.json (file, app, color, look) come from the apps' own
 * screenshot scripts (SOURCE.txt beside them).
 */
interface ManifestEntry {
  file: string;
  app: string;
  color: string;
  look?: string;
}

export interface Recolor {
  app: string;
  color: string;
  look: string;
  img: ImageMetadata;
}

const pictures = import.meta.glob<{ default: ImageMetadata }>("../assets/recolors/*.{png,jpg,webp}", { eager: true });
const byName = new Map(Object.entries(pictures).map(([path, mod]) => [path.slice(path.lastIndexOf("/") + 1), mod.default]));
const manifest = manifestFile as ManifestEntry[];

export const recolors: Recolor[] = manifest.map((entry) => {
  const img = byName.get(entry.file);
  if (!img) throw new Error(`Missing recolored picture ${entry.file}`);
  return { app: entry.app, color: entry.color, look: entry.look ?? "Modern", img };
});

/** "Rivet Notes in Orange, Retro style". A color from a wallpaper comes in the manifest as "Dusk's colors". */
export function recolorCaption(slide: Recolor): string {
  return `${slide.app} in ${slide.color}, ${slide.look} style`;
}

/**
 * Keyframes that show one of `count` stacked items at a time, each for an equal share of the cycle,
 * with a short fade in and out. Each item runs them with its own delay.
 */
export function fadeKeyframes(name: string, count: number): string {
  const slot = 100 / count;
  const fade = Math.min(slot * 0.18, 4);
  const pct = (n: number) => `${Math.max(0, Math.min(100, n)).toFixed(3)}%`;
  return `@keyframes ${name}{0%{opacity:1}${pct(slot - fade)}{opacity:1}${pct(slot)}{opacity:0}${pct(100 - fade)}{opacity:0}100%{opacity:1}}`;
}
