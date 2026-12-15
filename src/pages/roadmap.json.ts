import { roadmap } from "../data/roadmap";

// What the roadmap page was built from, so the next build can fall back to it when GitHub can't be read.
export function GET() {
  return new Response(`${JSON.stringify({ items: roadmap.items }, null, 2)}\n`, { headers: { "Content-Type": "application/json" } });
}
