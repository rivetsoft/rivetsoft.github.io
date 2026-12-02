/** What each Rivet app gains with Rivet Cloud, read from the apps' READMEs and changelogs. The
 *  overview's cards and the Works with page both read this list; `soon` marks what isn't on main yet. */
export interface CloudWork {
  id: string;
  name: string;
  /** An icon in public/. */
  icon: string;
  /** One line for the overview's card. */
  line: string;
  soon?: boolean;
}

export const cloudWorks: CloudWork[] = [
  { id: "notes", name: "Rivet Notes", icon: "rivet-notes.svg", line: "The vaults you pick, synced and merged line by line." },
  { id: "calendar", name: "Rivet Calendar", icon: "rivet-calendar.svg", line: "Calendars and contacts, for every app that speaks CalDAV." },
  { id: "bookmarks", name: "Rivet Bookmarks", icon: "cloud/icons/bookmarks.svg", line: "Your bookmarks on every computer, and a start page." },
  { id: "settings", name: "Rivet Edit and Terminal", icon: "rivet-edit.svg", line: "Your look, fonts and keys on every computer." },
  { id: "riveting", name: "Riveting", icon: "riveting.svg", line: "Your Rivets keep working while your laptop sleeps." },
  { id: "web", name: "Web and phone", icon: "cloud/icons/phone.svg", line: "Rivets, notes, calendar and bookmarks in a browser." },
  { id: "agents", name: "AI agents", icon: "cloud/icons/agents.svg", line: "Let Claude, ChatGPT and others into your notes, one by one." },
  { id: "integrations", name: "Integrations", icon: "cloud/icons/integrations.svg", line: "Services your Rivets can reach, from one library.", soon: true },
];
