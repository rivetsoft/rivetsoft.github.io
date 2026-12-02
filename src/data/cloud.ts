/** The Rivet Cloud microsite's pages, in the order its sub nav shows them. */
export const cloudPages = [
  { path: "cloud/", label: "Overview" },
  { path: "cloud/works-with/", label: "Works with" },
  { path: "cloud/riveting/", label: "Riveting" },
  { path: "cloud/self-hosting/", label: "Self-hosting" },
  { path: "cloud/privacy/", label: "Privacy" },
] as const;

export type CloudPage = (typeof cloudPages)[number]["path"];

/** Where the source and the server's own README live. */
export const cloudReadme = "https://github.com/rivetsoft/apps/tree/main/apps/rivet-cloud";
export const rivetingReadme = "https://github.com/rivetsoft/apps/tree/main/apps/riveting";
