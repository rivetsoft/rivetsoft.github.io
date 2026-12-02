/** What each Rivet app gains with Rivet Cloud, read from the apps' READMEs and changelogs. The
 *  overview's cards and the Works with page both read this list; `soon` marks what isn't on main yet. */
export interface CloudWork {
  id: string;
  name: string;
  /** An icon in public/. */
  icon: string;
  /** The name under its icon in the Works with page's grid. */
  short: string;
  /** One line for the overview's card. */
  line: string;
  soon?: boolean;
  /** Only on the Works with page, not among the overview's cards. */
  worksWithOnly?: boolean;
}

export const cloudWorks: CloudWork[] = [
  { id: "notes", name: "Rivet Notes", short: "Notes", icon: "rivet-notes.svg", line: "The vaults you pick, synced and merged line by line." },
  { id: "calendar", name: "Rivet Calendar", short: "Calendar", icon: "rivet-calendar.svg", line: "Calendars and contacts, for every app that speaks CalDAV." },
  { id: "bookmarks", name: "Rivet Bookmarks", short: "Bookmarks", icon: "cloud/icons/bookmarks.svg", line: "Your bookmarks on every computer, and a start page." },
  { id: "settings", name: "Rivet Edit and Terminal", short: "Edit and Terminal", icon: "rivet-edit.svg", line: "Your look, fonts and keys on every computer." },
  { id: "riveting", name: "Riveting", short: "Riveting", icon: "riveting.svg", line: "Your Rivets keep working while your laptop sleeps." },
  { id: "web", name: "Web and phone", short: "Web and phone", icon: "cloud/icons/phone.svg", line: "Rivets, notes, calendar and bookmarks in a browser." },
  { id: "agents", name: "AI agents", short: "AI agents", icon: "cloud/icons/agents.svg", line: "Let Claude, ChatGPT and others into your notes, one by one." },
  { id: "people", name: "People", short: "People", icon: "cloud/icons/people.svg", line: "Teammates on your server, each with a Rivet Cloud of their own.", worksWithOnly: true },
  { id: "integrations", name: "Integrations", short: "Integrations", icon: "cloud/icons/integrations.svg", line: "Services your Rivets can reach, from one library.", soon: true },
];
