/** The header's Resources menu, the footer's Resources column and the Resources page, in this order. */
export const resources = [
  { id: "docs", label: "Docs", path: "docs/", line: "How to install and use each app." },
  { id: "labs", label: "Labs docs", path: "docs/labs/", line: "Build a Rivetsoft app, write a plugin or use our Rust libraries." },
  { id: "releases", label: "Releases", path: "releases/", line: "Every app's versions and downloads." },
  { id: "roadmap", label: "Roadmap", path: "roadmap/", line: "What's being built, and where to suggest ideas." },
  { id: "assets", label: "Assets", path: "assets/", line: "Logos, icons, colors and screenshots." },
] as const;
