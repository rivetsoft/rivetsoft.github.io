/** The docs folders of what isn't released, which stay off every translated page. */
export const heldDocs = (apps: { slug: string; held?: boolean; comingSoon?: boolean }[]): string[] => [...apps.filter((app) => app.held || app.comingSoon).map((app) => app.slug), "burrow-bubble", "calc"];
