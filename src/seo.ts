import type { AppEntry } from "./data/apps";
import type { AppRelease } from "./data/release-model";

export const siteRoot = "https://rivetsoft.org/";
export const person = {
  "@type": "Person",
  name: "ulinaaron",
  url: "https://github.com/ulinaaron",
};

/** The picture link previews show when a page has none of its own: Rivet Shell as it looks today. */
export const shareImage = {
  url: `${siteRoot}og-desktop.jpg`,
  width: 1200,
  height: 630,
  alt: "Rivet Shell's panel, clock, system widget and dock over a pink and yellow sunset wallpaper",
};

export function breadcrumb(items: { name: string; url: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/** Rivetsoft itself, with the accounts that are its own. */
export const organization = {
  "@type": "Organization",
  "@id": `${siteRoot}#organization`,
  name: "Rivetsoft",
  url: siteRoot,
  logo: `${siteRoot}rivet-mark.svg`,
  sameAs: [
    "https://github.com/rivetsoft",
    "https://mastodon.social/@rivetsoft",
    "https://bsky.app/profile/rivetsoft.org",
    "https://www.youtube.com/@rivetsoft",
    "https://x.com/rivetsoft",
  ],
};

export function websiteAndPerson(description: string) {
  return [
    {
      "@type": "WebSite",
      "@id": `${siteRoot}#website`,
      name: "Rivetsoft",
      url: siteRoot,
      description,
      inLanguage: "en",
      publisher: person,
    },
    person,
    organization,
  ];
}

export function softwareApplication(app: AppEntry, release: AppRelease | undefined, pageUrl: string) {
  const node: Record<string, unknown> = {
    "@type": "SoftwareApplication",
    name: app.name,
    url: pageUrl,
    operatingSystem: "Linux",
    applicationCategory: app.applicationCategory,
    description: app.summary,
    license: "MIT OR Apache-2.0",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    author: person,
  };
  if (release) {
    node.softwareVersion = release.version;
    node.downloadUrl = release.assets[0]?.url || release.htmlUrl;
  }
  return node;
}
