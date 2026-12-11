import type { ImageMetadata } from "astro";

// Pictures for the Burrow Bubble microsite and the Riveting page: the apps' check runs in
// src/assets/cloud and src/assets/screenshots, and the web app's own, from the Burrow Bubble post,
// in src/assets/blog.
const files = import.meta.glob<{ default: ImageMetadata }>("../assets/{cloud,blog,screenshots}/*.{png,jpg}", { eager: true });
const byPath = new Map(Object.entries(files).map(([path, mod]) => [path.replace("../assets/", ""), mod.default]));

/** A picture by its path inside src/assets, such as "cloud/notes-cloud.png". */
export function cloudShot(path: string): ImageMetadata {
  const image = byPath.get(path);
  if (!image) throw new Error(`Missing picture ${path}`);
  return image;
}
