import type { APIRoute } from "astro";

import { brandFiles } from "../data/brand-files";
import { zip } from "../data/zip";

/** Everything on the Assets page in one zip, made when the site is built. */
export const GET: APIRoute = () =>
  new Response(zip(brandFiles()), { headers: { "Content-Type": "application/zip" } });
