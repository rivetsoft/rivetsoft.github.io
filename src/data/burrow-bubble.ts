/** The Burrow Bubble microsite's pages, in the order its sub nav shows them. */
export const cloudPages = [
  { path: "burrow-bubble/", label: "Overview" },
  { path: "burrow-bubble/apps/", label: "Apps" },
  { path: "burrow-bubble/riveting/", label: "Riveting" },
  { path: "burrow-bubble/self-hosting/", label: "Self-hosting" },
  { path: "burrow-bubble/privacy/", label: "Privacy" },
] as const;

export type CloudPage = (typeof cloudPages)[number]["path"];

/** Where the source and the server's own README live. */
export const cloudReadme = "https://github.com/rivetsoft/apps/tree/main/apps/burrow-bubble";
export const rivetingReadme = "https://github.com/rivetsoft/apps/tree/main/apps/riveting";
