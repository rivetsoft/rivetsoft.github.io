import copy from "./copy.json" with { type: "json" };

export type AppStatus = "released" | "alpha" | "unreleased" | "someday" | "soon";

/**
 * The home page's Apps section, one group per kind of app, in this order. The filter there has a
 * chip for each, and the group's heading wears its throwback picture.
 */
export const appCategories = [
  { id: "files", label: "Files and documents", icon: "floppy" },
  { id: "development", label: "Development", icon: "pager" },
  { id: "media", label: "Graphics and media", icon: "lavalamp" },
  { id: "organize", label: "Organize", icon: "checkbox" },
] as const;

export type AppCategory = (typeof appCategories)[number]["id"];

/** The releases page's category filter: the home page's groups, with the desktop and Rivet Manager as groups of their own. */
export const releaseCategories = [{ id: "desktop", label: "Desktop" }, ...appCategories, { id: "welcome", label: "Rivet Manager" }] as const;

export function releaseCategory(app: { category?: AppCategory; spotlight?: "desktop" | "welcome" }): string {
  return app.category ?? app.spotlight ?? "welcome";
}

export interface AppEntry {
  /** Route slug. The page is /{slug}/ */
  slug: string;
  name: string;
  /** The page's title before "| Rivetsoft", when the name alone doesn't say what it is. */
  pageTitle?: string;
  /**
   * GitHub release tag prefixes. The longest match wins.
   * "v" matches only a bare tag such as v0.6.0, not rivet-notes-v0.1.0.
   */
  tagPrefixes: readonly string[];
  /** The command it installs, when it is not rivet-{slug}. */
  program?: string;
  /**
   * The app's name before a rename. Its old tags still count as this app's releases, except the
   * copies a release under the new name also publishes for old installs to update from. Until the
   * first release under the new name, the newest release still installs the old command.
   */
  renamedFrom?: { name: string; tagPrefix: string; program: string };
  /** Its package in Rivet's Arch repository, when that is not rivet-{slug}. */
  archPackage?: string;
  /** Included in the header. */
  nav: boolean;
  /** Short header label. Defaults to the name. */
  navLabel?: string;
  /** Its words, when rivetsoft/apps has none for it yet. Words in src/data/copy.json win over these. */
  words?: Words;
  /** One line for the Apps menu and the cards: the app's headline, from src/data/copy.json. */
  line: string;
  /** Home index and generic page. Also the meta description. The line under the headline, from src/data/copy.json. */
  summary: string;
  /** Set when this is an idea, not an app in the repository yet. */
  laterPhrase?: string;
  /** Which long page to render. Omit for the short generic page. */
  template?: "files" | "ftp" | "notes" | "shell" | "softcore" | "edit" | "terminal" | "manager" | "color" | "longshot" | "reader" | "cinema" | "greeter" | "tui" | "calendar" | "snip";
  /** Home-card screenshot in src/assets/screenshots. */
  cardShot?: string;
  cardAlt?: string;
  cardCaption?: string;
  /** Icon in public/, used on the app page. */
  icon?: string;
  /** Icon in public/ for the home page, the docs' Apps overview and the app page, when it has no icon of its own (Fetch's packaging icon). */
  homeIcon?: string;
  /**
   * The home page card's row of screenshots, which open large. Paths are inside src/assets
   * (screenshots/, shell/ or softcore/). Three at most; the first is the one people see first.
   */
  homeShots?: readonly { file: string; alt: string }[];
  /** README path inside the rivet-apps repository. */
  readme?: string;
  /**
   * Installed for everyone by its own install.sh (it asks for a password) and listed on the login
   * screen, so the apps' install guide leaves it out and its own page says how (Softcore).
   */
  systemInstall?: boolean;
  /** Three short points for the home page, each with the throwback picture that is its bullet. */
  homePoints?: readonly { icon: string; text: string }[];
  /** Short facts for the generic page. */
  points?: readonly string[];
  /** Shell lines shown on the short page. */
  source?: string;
  /** Home page placement: the Desktop section (shell and compositor) or the Rivet Manager band. Other apps go in the Apps section. */
  spotlight?: "desktop" | "welcome";
  /** The Apps section group. Every app without a spotlight needs one. */
  category?: AppCategory;
  /**
   * Kept off the site until its first release with real screenshots: no page, card, menu entry or
   * install guide line. Only allApps has it.
   */
  held?: boolean;
  /**
   * Shown with a Coming soon badge in its group, the menus and the docs' Apps overview, but with
   * no page, download, install line or version until its first release. Delete this line to
   * release it.
   */
  comingSoon?: boolean;
  /**
   * A page of its own outside the app pages, under public paths such as riveting/ (Riveting's
   * page belongs with Burrow Bubble, and Rivet Build's is in the Developers docs). The menus and lists
   * link there. A coming soon app with one still has no download or install line.
   */
  page?: string;
  /** schema.org applicationCategory. */
  applicationCategory: string;
}

export const repoUrl = "https://github.com/rivetsoft/apps";

/** The feature request form in the apps repository, the footer's Request a Feature link. */
/** Rivetsoft on Bluesky, whose handle is the site's own domain. */
export const blueskyUrl = "https://bsky.app/profile/rivetsoft.org";
/** The invite to Rivetsoft's Discord server, which never expires. */
export const discordUrl = "https://discord.gg/MJ39vuUZ6u";
export const youtubeUrl = "https://www.youtube.com/@rivetsoft";
export const xUrl = "https://x.com/rivetsoft";

export const featureRequestUrl = `${repoUrl}/issues/new?template=feature_request.yml`;

/** The feature request form for one app. GitHub fills only text fields from a link, so the title
 *  carries the app's name; `app` names the dropdown's choice too, which GitHub ignores today. */
export function featureRequestFor(app: { name: string }): string {
  const params = new URLSearchParams({ template: "feature_request.yml", title: `${app.name}: `, app: app.name });
  return `${repoUrl}/issues/new?${params}`;
}

/**
 * Each app's public words, from rivetsoft/apps: its headline, the line under it and its short
 * summary, written there by `rivet-build copy sync` and vendored here by `npm run copy:sync`. Change them
 * in the app's Cargo.toml, never here (docs/copy.md in rivetsoft/apps).
 */
export type Words = { name?: string; headline: string; line?: string; short?: string; promo?: string; note?: string; pending?: boolean };
export const words = copy as { home: Words; cta: Words; apps: Record<string, Words> };

/** An app's words, by its slug. */
export function wordsFor(slug: string): Words {
  const found = words.apps[slug];
  if (!found) throw new Error(`No words for ${slug} in src/data/copy.json: run npm run copy:sync`);
  return found;
}

/** The apps as listed, before their words are added. */
const listed: Omit<AppEntry, "line" | "summary">[] = [
  {
    slug: "shell",
    homeShots: [
      { file: "shell/launcher.jpg", alt: "The Rivet Shell launcher open over a sunset wallpaper, with Rivetsoft's apps in a grid" },
      { file: "shell/quick-settings.jpg", alt: "Rivet Shell quick settings: volume, brightness, toggles, and what is playing" },
      { file: "shell/settings-appearance.jpg", alt: "Rivet Shell settings, Appearance page, with the color preview, the style and the cursors" },
    ],
    name: "Rivet Shell",
    pageTitle: "Rivet Shell, a Linux desktop shell",
    tagPrefixes: ["rivet-shell-v"],
    nav: true,
    navLabel: "Shell",
    spotlight: "desktop",
    template: "shell",
    applicationCategory: "DesktopApplication",
    cardShot: "shell-wide.jpg",
    cardAlt: "Rivet Shell: the panel, widgets and dock over a wallpaper",
    cardCaption: "Rivet Shell: the panel, widgets and dock over the wallpaper.",
    icon: "rivet-shell.svg",
    readme: "apps/rivet-shell/README.md",
    homePoints: [
      { icon: "lavalamp", text: "Colors the desktop from your wallpaper" },
      { icon: "globe", text: "Runs on niri, Hyprland and Sway too" },
      { icon: "cassette", text: "Plugins put apps on the panel and in the launcher" },
    ],
    points: [
      "A panel with workspaces, the focused window, clock, volume, battery, notifications and a power menu. On any edge: floating, edge to edge or as islands.",
      "A dock of pinned apps, then open ones. A dot shows when a window is open. Files, Terminal, Edit, Notes and Firefox start pinned.",
      "A launcher that searches installed apps.",
      "Wallpaper on every screen. matugen colors the desktop from that picture, and Rivetsoft's apps follow it.",
      "A settings window for wallpaper, colors, panels, dock, widgets and notifications.",
    ],
    source: `cargo build --release -p rivet-shell
./target/release/rivet-shell
./target/release/rivet-shell settings
utilities/rivet-dev install shell`,
  },
  {
    slug: "softcore",
    homeShots: [
      { file: "softcore/overview.jpg", alt: "The Softcore overview, with two workspaces drawn at half size over the wallpaper" },
      { file: "softcore/tabs.jpg", alt: "A column in Softcore shown as tabs, with a strip across its top" },
      { file: "softcore/chords.jpg", alt: "A chord in Softcore: after Mod+G, a panel lists Terminal, Files, Edit, Notes and Internet with their keys" },
    ],
    template: "softcore",
    name: "Softcore",
    pageTitle: "Softcore, a scrolling Wayland compositor",
    tagPrefixes: ["softcore-v"],
    program: "softcore",
    nav: true,
    spotlight: "desktop",
    applicationCategory: "DesktopApplication",
    cardShot: "softcore-wide.jpg",
    cardAlt: "Softcore with three columns of windows on a strip that runs off both sides of the screen, under Rivet Shell's panel",
    cardCaption: "Softcore, with windows running off both sides.",
    icon: "softcore.svg",
    readme: "apps/softcore/README.md",
    systemInstall: true,
    homePoints: [
      { icon: "squiggle", text: "Scroll side to side, or up and down" },
      { icon: "cassette", text: "Tabs, floats and scratchpads" },
      { icon: "yinyang", text: "Built in Rust with Smithay" },
    ],
  },
  {
    slug: "manager",
    template: "manager",
    name: "Rivet Manager",
    tagPrefixes: ["rivet-manager-v", "rivet-welcome-v"],
    renamedFrom: { name: "Rivet Welcome", tagPrefix: "rivet-welcome-v", program: "rivet-welcome" },
    archPackage: "rivet-manager",
    nav: true,
    navLabel: "Manager",
    spotlight: "welcome",
    applicationCategory: "UtilitiesApplication",
    cardShot: "manager-apps-wide.png",
    cardAlt: "Rivet Manager with two updates ready",
    cardCaption: "Rivet Manager, with two updates ready.",
    icon: "rivet-manager.svg",
    readme: "apps/rivet-manager/README.md",
    points: [
      "Lists Rivetsoft's apps, with Install, Update, Open or Remove. A later app with a rivet-something-v tag and a Linux archive shows up too.",
      "Downloads the archive for this computer, checks the published sha256, and runs install.sh. The program goes in ~/.local/bin. No password.",
      "An app installed by a package (pacman, a distribution, a build in /usr/local/bin) is shown and left alone.",
      "A tray icon checks at sign-in and on a schedule. It works with Rivet Shell, KDE, waybar and other StatusNotifierItem trays.",
    ],
    source: `cargo build --release -p rivet-manager
./target/release/rivet-manager
utilities/rivet-dev install manager`,
  },
  {
    slug: "tui",
    spotlight: "welcome",
    template: "tui",
    name: "Rivet Manager TUI",
    tagPrefixes: ["rivet-tui-v", "rivetctl-v"],
    renamedFrom: { name: "rivetctl", tagPrefix: "rivetctl-v", program: "rivetctl" },
    program: "rivet-tui",
    nav: false,
    applicationCategory: "UtilitiesApplication",
    icon: "rivet-tui.svg",
    readme: "apps/rivet-tui/README.md",
    homePoints: [
      { icon: "pager", text: "A full-screen list of every app, or one command at a time" },
      { icon: "bolt", text: "The same installs as Rivet Manager, so they never disagree" },
      { icon: "tamagotchi", text: "Build an app from any branch, tag or commit" },
    ],
    homeShots: [
      { file: "screenshots/rivet-tui-wide.png", alt: "Rivet Manager TUI's list of Rivetsoft's apps in Rivet Terminal, with two updates" },
      { file: "screenshots/rivet-tui-progress-wide.png", alt: "Rivet Manager TUI updating Rivet Notes and Rivet Terminal, with the download's progress" },
      { file: "screenshots/rivet-tui-build-wide.png", alt: "Rivet Manager TUI building Rivet Notes from source, 75 of 362 crates" },
    ],
    cardShot: "rivet-tui-wide.png",
    cardAlt: "Rivet Manager TUI's list of Rivetsoft's apps in Rivet Terminal, with two updates",
    cardCaption: "Rivet Manager TUI in Rivet Terminal, with two updates.",
    source: `cargo build --release -p rivet-tui
./target/release/rivet-tui
./target/release/rivet-tui mcp`,
  },
  {
    slug: "files",
    homeShots: [
      { file: "screenshots/icons-wide.png", alt: "Rivet Files in the pink scheme, icon view of Home" },
      { file: "screenshots/peek-code-wide.png", alt: "The Peek panel showing highlighted Rust code" },
      { file: "screenshots/columns-wide.png", alt: "Rivet Files in Miller columns view" },
    ],
    category: "files",
    homePoints: [
      { icon: "floppy", text: "Icons, list, compact and Miller columns" },
      { icon: "eye", text: "Peek: previews for images, video and code" },
      { icon: "pager", text: "Terminal mode: monospace, Nerd Font icons, boxed panels" },
      { icon: "alien", text: "A file picker for the whole desktop, over xdg-desktop-portal" },
    ],
    name: "Rivet Files",
    pageTitle: "Rivet Files, a file manager for Linux",
    tagPrefixes: ["rivet-files-v", "v"],
    program: "rivet-files",
    nav: true,
    navLabel: "Files",
    template: "files",
    applicationCategory: "UtilitiesApplication",
    cardShot: "icons-wide.png",
    icon: "rivet-files.svg",
    readme: "apps/rivet-files/README.md",
  },
  {
    slug: "ftp",
    homeShots: [
      { file: "screenshots/ftp-connected-wide.png", alt: "Rivet FTP in the pink scheme, connected, with this computer and the server side by side" },
      { file: "screenshots/ftp-new-connection-wide.png", alt: "The New Connection window, with SFTP selected" },
      { file: "screenshots/ftp-light-wide.png", alt: "Rivet FTP in the light theme, with both panes showing the same site" },
    ],
    category: "development",
    homePoints: [
      { icon: "cd", text: "A classic two-pane experience" },
      { icon: "eightball", text: "Bring your GUI connections into the terminal" },
    ],
    name: "Rivet FTP",
    tagPrefixes: ["rivet-ftp-v"],
    nav: true,
    navLabel: "FTP",
    template: "ftp",
    applicationCategory: "UtilitiesApplication",
    cardShot: "ftp-connected-wide.png",
    icon: "rivet-ftp.svg",
    readme: "apps/rivet-ftp/README.md",
  },
  {
    slug: "notes",
    homeShots: [
      { file: "screenshots/notes-live-wide.png", alt: "Rivet Notes in the pink scheme, live mode, with Peek open" },
      { file: "screenshots/notes-todos-board-wide.png", alt: "The Todos page as a board, with To do, In progress, and Done columns" },
      { file: "screenshots/notes-quick-open-wide.png", alt: "Quick Open matching a note from a few letters" },
    ],
    category: "organize",
    homePoints: [
      { icon: "cassette", text: "Live Markdown in plain folders" },
      { icon: "yinyang", text: "Bi-directional links between notes" },
      { icon: "tamagotchi", text: "Daily notes" },
      { icon: "checkbox", text: "Todos as a list or a kanban board" },
    ],
    name: "Rivet Notes",
    tagPrefixes: ["rivet-notes-v"],
    nav: true,
    navLabel: "Notes",
    template: "notes",
    applicationCategory: "ProductivityApplication",
    cardShot: "notes-live-wide.png",
    icon: "rivet-notes.svg",
    readme: "apps/rivet-notes/README.md",
  },
  {
    slug: "edit",
    homeShots: [
      { file: "screenshots/edit-editor-wide.png", alt: "Rivet Edit with the hello-rivet folder open, the file tree on the left, and main.rs in the editor" },
      { file: "screenshots/edit-go-to-file-wide.png", alt: "Go to File in Rivet Edit, with a short search and matching paths" },
      { file: "screenshots/edit-light-wide.png", alt: "Rivet Edit in the light theme, with a JavaScript file open" },
    ],
    category: "development",
    homePoints: [
      { icon: "bolt", text: "Tree-sitter and LSP" },
      { icon: "lavalamp", text: "Built-in color schemes" },
      { icon: "globe", text: "Full find and replace" },
      { icon: "die", text: "VS Code-like default key bindings" },
      { icon: "flame", text: "Vim key bindings, optional" },
    ],
    name: "Rivet Edit",
    tagPrefixes: ["rivet-edit-v"],
    nav: true,
    navLabel: "Edit",
    template: "edit",
    applicationCategory: "DeveloperApplication",
    cardShot: "edit-editor-wide.png",
    cardAlt: "Rivet Edit with a Rust project open",
    cardCaption: "Rivet Edit with a Rust project open.",
    icon: "rivet-edit.svg",
    readme: "apps/rivet-edit/README.md",
    source: `cargo build --release -p rivet-edit
./target/release/rivet-edit [FOLDER] [FILE...]
utilities/rivet-dev install edit`,
  },
  {
    slug: "terminal",
    homeShots: [
      { file: "screenshots/rivet-terminal-wide.png", alt: "Rivet Terminal with three panes" },
    ],
    category: "development",
    template: "terminal",
    homePoints: [
      { icon: "hourglass", text: "Alacritty, wrapped cutely in rivets" },
      { icon: "squiggle", text: "Tabs, panes, detach and re-attach" },
    ],
    name: "Rivet Terminal",
    tagPrefixes: ["rivet-terminal-v"],
    nav: true,
    navLabel: "Terminal",
    applicationCategory: "DeveloperApplication",
    cardShot: "rivet-terminal-wide.png",
    cardAlt: "Rivet Terminal with three panes",
    cardCaption: "Rivet Terminal with three panes.",
    icon: "rivet-terminal.svg",
    readme: "apps/rivet-terminal/README.md",
    source: `cargo build --release -p rivet-terminal
./target/release/rivet-terminal
./target/release/rivet-terminal -d ~/projects
utilities/rivet-dev install terminal`,
  },
  {
    slug: "color",
    homeShots: [
      { file: "screenshots/rivet-color-wide.png", alt: "Rivet Color with a picked color, its shades and harmonies" },
    ],
    category: "media",
    template: "color",
    homePoints: [
      { icon: "eye", text: "A loupe over the held-still screen" },
      { icon: "lavalamp", text: "Shades, harmonies and contrast" },
      { icon: "floppy", text: "Palettes GIMP, Inkscape and Krita open" },
    ],
    name: "Rivet Color",
    tagPrefixes: ["rivet-color-v"],
    nav: true,
    navLabel: "Color",
    applicationCategory: "DesignApplication",
    cardShot: "rivet-color-wide.png",
    cardAlt: "Rivet Color with a picked color, its shades and harmonies",
    cardCaption: "Rivet Color with a picked color.",
    icon: "rivet-color.svg",
    readme: "apps/rivet-color/README.md",
    source: `cargo build --release -p rivet-color
./target/release/rivet-color
./target/release/rivet-color pick
utilities/rivet-dev install color`,
  },
  {
    slug: "snip",
    template: "snip",
    homeShots: [
      { file: "screenshots/rivet-snip-wide.png", alt: "Rivet Snip with a screenshot marked up with an arrow, a box, numbered steps and blur" },
    ],
    homePoints: [
      { icon: "squiggle", text: "Arrows, boxes, text and numbered steps" },
      { icon: "eye", text: "Blur that can't be lifted off" },
      { icon: "cursor", text: "Takes the screenshot itself on any desktop" },
    ],
    category: "media",
    name: "Rivet Snip",
    tagPrefixes: ["rivet-snip-v"],
    nav: false,
    applicationCategory: "GraphicsApplication",
    cardShot: "rivet-snip-wide.png",
    cardAlt: "Rivet Snip with a screenshot marked up with an arrow, a box, numbered steps and blur",
    cardCaption: "Rivet Snip with a marked-up screenshot.",
    icon: "rivet-snip.svg",
    readme: "apps/rivet-snip/README.md",
    points: [
      "Crop, then draw arrows, lines, boxes, ovals and freehand, highlight, type text and place numbered steps.",
      "Blur what shouldn't be read. The saved picture has squares of averaged color there, not a cover that could be lifted off.",
      "Marks can be moved, recolored and removed after they are drawn, with Undo and Redo.",
      "A compositor can hand it the picture it took. On any other desktop it takes the picture itself.",
    ],
  },
  {
    slug: "vice",
    homeShots: [
      { file: "screenshots/rivet-vice-wide.png", alt: "Rivet Vice inside a trip archive, with its icon toolbar, folders of photos, maps and notes and a dozen files" },
    ],
    homePoints: [
      { icon: "cd", text: "Zip, tar, 7z and more" },
      { icon: "floppy", text: "Extract all of it, or only some" },
      { icon: "cassette", text: "Opens from Rivet Files' right-click menu" },
    ],
    category: "files",
    name: "Rivet Vice",
    tagPrefixes: ["rivet-vice-v"],
    nav: false,
    applicationCategory: "UtilitiesApplication",
    cardShot: "rivet-vice-wide.png",
    cardAlt: "Rivet Vice inside a trip archive, with its icon toolbar, folders of photos, maps and notes and a dozen files",
    cardCaption: "Rivet Vice, looking inside an archive.",
    icon: "rivet-vice.svg",
    readme: "apps/rivet-vice/README.md",
    points: [
      "Zip, tar of every kind, 7z and more, using the archive tools the computer already has.",
      "Extract All into a folder you choose, or Extract Selected for only some rows. Nothing already there is written over.",
      "Make a zip, tar.gz, tar.xz, tar.zst or 7z from a folder, or from files dropped on the window.",
      "Rivet Files opens an archive in it from the right-click menu.",
    ],
  },
  {
    slug: "calendar",
    homeShots: [
      { file: "screenshots/rivet-calendar-wide.png", alt: "Rivet Calendar's month view, with work, family, personal and holiday calendars" },
    ],
    homePoints: [
      { icon: "die", text: "Month, week, day or a list" },
      { icon: "globe", text: "CalDAV, Google and Microsoft accounts" },
      { icon: "tamagotchi", text: "Plain folders that khal and vdirsyncer share" },
    ],
    category: "organize",
    name: "Rivet Calendar",
    template: "calendar",
    tagPrefixes: ["rivet-calendar-v"],
    nav: false,
    applicationCategory: "ProductivityApplication",
    cardShot: "rivet-calendar-wide.png",
    cardAlt: "Rivet Calendar's month view, with work, family, personal and holiday calendars",
    cardCaption: "Rivet Calendar's month view.",
    icon: "rivet-calendar.svg",
    readme: "apps/rivet-calendar/README.md",
    points: [
      "Make, change and delete events, whole-day and repeating ones too, and change one occurrence or all of them.",
      "Plain folders that vdirsyncer and khal share.",
      "CalDAV (Nextcloud, Fastmail, iCloud, Radicale), Google and Microsoft accounts, synced both ways.",
      "Subscribe to a feed such as holidays or a webcal:// link.",
      "Reminders as notifications, even with Calendar closed, with Snooze and Dismiss.",
      "Search the calendars shown by title, place, notes and who's invited.",
      "Answer invitations with Yes, Maybe or No. Google and Microsoft tell the organizer.",
      "With Rivet Shell's Calendar plugin, the panel's calendar marks the days with events.",
    ],
  },
  {
    slug: "fetch",
    homeShots: [
      { file: "screenshots/rivet-fetch-wide.png", alt: "rivetfetch in Rivet Terminal: the mascot beside the computer's OS, kernel, CPU, memory and Rivetsoft's apps" },
    ],
    homePoints: [
      { icon: "pager", text: "OS, CPU, GPU, memory and more" },
      { icon: "smiley", text: "Choose what shows, and in what order" },
      { icon: "bolt", text: "Every module at once, in about 30 ms" },
    ],
    homeIcon: "rivet-fetch.svg",
    category: "development",
    name: "Rivet Fetch",
    tagPrefixes: ["rivet-fetch-v"],
    program: "rivetfetch",
    nav: false,
    applicationCategory: "UtilitiesApplication",
    cardShot: "rivet-fetch-wide.png",
    cardAlt: "rivetfetch in Rivet Terminal: the mascot beside the computer's OS, kernel, CPU, memory and Rivetsoft's apps",
    cardCaption: "rivetfetch in Rivet Terminal.",
    readme: "apps/rivet-fetch/README.md",
    points: [
      "Screens, theme, disk, battery and Rivetsoft's apps installed are there to add.",
      "Choose what to show and in what order, and the picture beside it: the mascot, none, or a fastfetch logo file.",
      "Every module runs at once, in about 30 ms.",
    ],
  },
  {
    slug: "build",
    homeShots: [
      { file: "screenshots/rivet-build-wide.png", alt: "rivet-build in Rivet Terminal, making a new app called Rivet Stopwatch and checking it: clean" },
    ],
    icon: "rivet-build.svg",
    category: "development",
    page: "docs/developers/rivet-command/",
    words: {
      headline: "Make, check, screenshot and release an app.",
      line: "Rivet Build makes a new Rivetsoft app, runs it, checks it, draws its pictures, bundles it and releases it.",
    },
    name: "Rivet Build",
    tagPrefixes: ["rivet-build-v", "rivet-cli-v"],
    renamedFrom: { name: "Rivet CLI", tagPrefix: "rivet-cli-v", program: "rivet" },
    nav: false,
    applicationCategory: "DeveloperApplication",
    readme: "apps/rivet-build/README.md",
  },
  {
    slug: "icons",
    homeShots: [
      { file: "shell/settings-dynamic-icons.jpg", alt: "The same icons in Rivet Shell's Appearance page: apps, folders and files on matching tiles, with a choice of shape and finish" },
      { file: "screenshots/rivet-icons-terminal-wide.png", alt: "rivet-icons in Rivet Terminal, with its install, follow and remove commands and the choices for shape, finish, tiles, apps and folders" },
    ],
    homePoints: [
      { icon: "lavalamp", text: "Tiles in your desktop's colors, drawn again when they change" },
      { icon: "floppy", text: "Folders, the trash and file types to match" },
      { icon: "die", text: "Five shapes, six finishes, apps in full color or tinted" },
    ],
    icon: "rivet-icons.svg",
    category: "media",
    name: "Rivet Icons",
    tagPrefixes: ["rivet-icons-v"],
    nav: false,
    applicationCategory: "UtilitiesApplication",
    cardShot: "rivet-icons-terminal-wide.png",
    cardAlt: "rivet-icons in Rivet Terminal, with its install, follow and remove commands and the choices for shape, finish, tiles, apps and folders",
    cardCaption: "rivet-icons in Rivet Terminal.",
    readme: "crates/rivet-icons/README.md",
    points: [
      "Writes an ordinary icon theme, Rivet Dynamic, that GTK, Qt and Rivetsoft's apps read.",
      "rivet-icons follow draws it again when your colors, your style or your apps change.",
      "Pick the tile's shape, finish and color, how apps are drawn and how folders look. Each follows your style until you choose.",
      "Rivet Shell draws the same theme itself, from its Appearance page.",
    ],
  },
  {
    slug: "cursors",
    homeShots: [
      { file: "screenshots/rivet-cursors-wide.png", alt: "rivet-cursors list in Rivet Terminal: Rivet Modern, Retro and Glass, not installed yet" },
    ],
    homePoints: [
      { icon: "cursor", text: "Rivet Modern, Retro, Glass and Beige" },
      { icon: "alien", text: "Cursor themes from plugins too" },
      { icon: "globe", text: "For GNOME, KDE Plasma, niri, Hyprland and Sway" },
    ],
    icon: "rivet-cursors.svg",
    category: "media",
    name: "Rivet Cursors",
    tagPrefixes: ["rivet-cursors-v"],
    nav: false,
    applicationCategory: "UtilitiesApplication",
    cardShot: "rivet-cursors-wide.png",
    cardAlt: "rivet-cursors list in Rivet Terminal: Rivet Modern, Retro and Glass, not installed yet",
    cardCaption: "rivet-cursors in Rivet Terminal.",
    readme: "crates/rivet-cursor/README.md",
    points: [
      "Installs Rivet Modern, Retro, Glass and Beige in your home folder, or for everyone with --system.",
      "Each is an Xcursor theme and a hyprcursor theme, for apps that load their own cursor and for other desktops.",
      "Then pick a theme in your desktop's settings. rivet-cursors remove takes them away.",
      "Alpha: not yet tried on those desktops themselves.",
    ],
  },
  {
    slug: "longshot",
    category: "media",
    template: "longshot",
    name: "Rivet Long Shot",
    icon: "rivet-longshot.svg",
    homePoints: [
      { icon: "eye", text: "Zoom with the wheel, a pinch or a double-click" },
      { icon: "cd", text: "Turn a JPEG and keep every pixel" },
      { icon: "cassette", text: "Slideshows, camera details and animations" },
    ],
    homeShots: [
      { file: "screenshots/rivet-longshot-wide.png", alt: "Rivet Long Shot with a photo of a lake and its camera details" },
      { file: "screenshots/rivet-longshot-zoom-wide.png", alt: "Rivet Long Shot zoomed to 100% on a photo of a coast at dusk" },
      { file: "screenshots/rivet-longshot-turn-wide.png", alt: "Rivet Long Shot with a picture turned, offering to save it" },
    ],
    tagPrefixes: ["rivet-longshot-v"],
    nav: false,
    applicationCategory: "MultimediaApplication",
    cardShot: "rivet-longshot-wide.png",
    cardAlt: "Rivet Long Shot with a photo of a lake and its camera details",
    cardCaption: "Rivet Long Shot with a photo and its camera details.",
    readme: "apps/rivet-longshot/README.md",
    source: `cargo build --release -p rivet-longshot
./target/release/rivet-longshot ~/Pictures
utilities/rivet-dev install longshot`,
  },
  {
    slug: "reader",
    category: "files",
    template: "reader",
    name: "Rivet Reader",
    icon: "rivet-reader.svg",
    homePoints: [
      { icon: "floppy", text: "One long scroll or a page at a time" },
      { icon: "eye", text: "Thumbnails, the outline and search" },
      { icon: "yinyang", text: "Dark pages in the desktop's colors" },
    ],
    homeShots: [
      { file: "screenshots/rivet-reader-wide.png", alt: "Rivet Reader reading a field guide, with the page thumbnails beside it" },
      { file: "screenshots/rivet-reader-comic-wide.png", alt: "Rivet Reader showing a comic a page at a time, with its pages down the side" },
      { file: "screenshots/rivet-reader-dark-wide.png", alt: "Rivet Reader with dark pages: a field guide's page on colors and wallpaper" },
    ],
    tagPrefixes: ["rivet-reader-v"],
    nav: false,
    applicationCategory: "UtilitiesApplication",
    cardShot: "rivet-reader-wide.png",
    cardAlt: "Rivet Reader reading a field guide, with the page thumbnails beside it",
    cardCaption: "Rivet Reader with a field guide open.",
    readme: "apps/rivet-reader/README.md",
    source: `cargo build --release -p rivet-reader
utilities/rivet-dev pdfium
utilities/rivet-dev install reader`,
  },
  {
    slug: "cinema",
    category: "media",
    template: "cinema",
    name: "Rivet Cinema",
    icon: "rivet-cinema.svg",
    homePoints: [
      { icon: "cd", text: "Files, folders and playlists in one queue" },
      { icon: "eye", text: "A frame from anywhere on the seek bar" },
      { icon: "hourglass", text: "Each file starts where you left it" },
    ],
    homeShots: [
      { file: "screenshots/rivet-cinema-wide.png", alt: "Rivet Cinema showing a video with its controls, the seek bar and the subtitles menu" },
      { file: "screenshots/rivet-cinema-retro-wide.png", alt: "Rivet Cinema in the Retro style, with its queue open beside the video" },
      { file: "screenshots/rivet-cinema-music-wide.png", alt: "Rivet Cinema playing music, with the cover beside the queue" },
    ],
    tagPrefixes: ["rivet-cinema-v"],
    nav: false,
    applicationCategory: "MultimediaApplication",
    cardShot: "rivet-cinema-wide.png",
    cardAlt: "Rivet Cinema showing a video with its controls, the seek bar and the subtitles menu",
    cardCaption: "Rivet Cinema with the subtitles menu open.",
    readme: "apps/rivet-cinema/README.md",
    source: `cargo build --release -p rivet-cinema
./target/release/rivet-cinema ~/Videos
utilities/rivet-dev install cinema`,
  },
  {
    slug: "riveting",
    category: "organize",
    comingSoon: true,
    page: "riveting/",
    name: "Riveting",
    icon: "riveting.svg",
    homePoints: [
      { icon: "smiley", text: "Each Rivet has a name, a title, a face and a soul you write for it" },
      { icon: "checkbox", text: "Rooms with a lead, and a board everyone shares" },
      { icon: "floppy", text: "Memory in plain Markdown files you can read" },
    ],
    homeShots: [
      { file: "screenshots/riveting-chat-wide.png", alt: "Riveting with a chat open with a Rivet named Nova: a reply, a side conversation folded into one line, a Needs you card and Nova's details" },
      { file: "screenshots/riveting-room-wide.png", alt: "A room in Riveting with several Rivets and a lead" },
      { file: "screenshots/riveting-board-wide.png", alt: "Riveting's board, with cards in To do, Working, Needs you and Done" },
    ],
    tagPrefixes: ["riveting-v"],
    program: "riveting",
    nav: false,
    applicationCategory: "CommunicationApplication",
    readme: "apps/riveting/README.md",
  },
  {
    slug: "greeter",
    spotlight: "desktop",
    template: "greeter",
    name: "Rivet Greeter",
    tagPrefixes: ["rivet-greeter-v"],
    nav: false,
    applicationCategory: "DesktopApplication",
    icon: "rivet-greeter.svg",
    readme: "apps/rivet-greeter/README.md",
    systemInstall: true,
    cardShot: "rivet-greeter-wide.png",
    cardAlt: "Rivet Greeter: the time, Sam Rivers and the password field over a blurred wallpaper",
    cardCaption: "Rivet Greeter, waiting for Sam's password.",
    homePoints: [
      { icon: "lavalamp", text: "Your wallpaper and colors before you sign in" },
      { icon: "smiley", text: "Opens on whoever changed their wallpaper last" },
      { icon: "globe", text: "Runs in cage, Sway or Softcore" },
    ],
    homeShots: [
      { file: "screenshots/rivet-greeter-wide.png", alt: "Rivet Greeter: the time, Sam Rivers and the password field over a blurred wallpaper" },
      { file: "screenshots/rivet-greeter-retro-wide.png", alt: "Rivet Greeter in the Retro style, with the clock as a tilted orange sticker" },
      { file: "screenshots/rivet-greeter-error-wide.png", alt: "Rivet Greeter after a wrong password, with the field outlined in red" },
    ],
  },
  // Coming soon, with docs but no page yet.
  {
    slug: "mail",
    comingSoon: true,
    category: "organize",
    name: "Rivet Mail",
    icon: "rivet-mail.svg",
    homePoints: [
      { icon: "cassette", text: "Mail kept on this computer, so it reads offline" },
      { icon: "eye", text: "Remote pictures held back and trackers removed" },
      { icon: "globe", text: "Google, Microsoft and any IMAP account" },
    ],
    homeShots: [{ file: "screenshots/rivet-mail-wide.png", alt: "Rivet Mail with a conversation open beside the inbox of two accounts" }],
    tagPrefixes: ["rivet-mail-v"],
    nav: false,
    applicationCategory: "CommunicationApplication",
    readme: "apps/rivet-mail/README.md",
  },
  {
    slug: "contacts",
    comingSoon: true,
    category: "organize",
    name: "Rivet Contacts",
    icon: "rivet-contacts.svg",
    homePoints: [
      { icon: "floppy", text: "Plain vCard files that khard and vdirsyncer share" },
      { icon: "smiley", text: "Rivet Mail and Rivet Calendar suggest the same people" },
      { icon: "checkbox", text: "Find duplicates and merge them" },
    ],
    homeShots: [{ file: "screenshots/rivet-contacts-wide-light.png", alt: "Rivet Contacts with a contact open beside the list of people" }],
    tagPrefixes: ["rivet-contacts-v"],
    nav: false,
    applicationCategory: "ProductivityApplication",
    readme: "apps/rivet-contacts/README.md",
  },
  {
    slug: "bookmarks",
    comingSoon: true,
    category: "organize",
    name: "Rivet Bookmarks",
    icon: "rivet-bookmarks.svg",
    homePoints: [
      { icon: "globe", text: "Your browser's home page, in your desktop's colors" },
      { icon: "floppy", text: "Groups of links in one plain file" },
      { icon: "cd", text: "Imports the bookmarks file any browser exports" },
    ],
    homeShots: [{ file: "screenshots/rivet-bookmarks-wide.png", alt: "Rivet Bookmarks with links in four groups" }],
    tagPrefixes: ["rivet-bookmarks-v"],
    nav: false,
    applicationCategory: "UtilitiesApplication",
    readme: "apps/rivet-bookmarks/README.md",
  },
  {
    slug: "recap",
    comingSoon: true,
    category: "organize",
    name: "Rivet Recap",
    icon: "rivet-recap.svg",
    homePoints: [
      { icon: "cassette", text: "Your microphone and the meeting, as two tracks" },
      { icon: "pager", text: "Notes you type while it records" },
      { icon: "hourglass", text: "Transcripts made on this computer" },
    ],
    homeShots: [{ file: "screenshots/rivet-recap-wide.png", alt: "Rivet Recap recording a meeting, with its sound levels and notes" }],
    tagPrefixes: ["rivet-recap-v"],
    nav: false,
    applicationCategory: "BusinessApplication",
    readme: "apps/rivet-recap/README.md",
  },
];

/** Every app, held ones included, with its words: the headline as its line, and the plain line under it as its summary. The site reads apps. */
export const allApps: AppEntry[] = listed.map((app) => {
  const { headline, line } = words.apps[app.slug] ?? app.words ?? wordsFor(app.slug);
  return { ...app, line: headline, summary: line ?? "" };
});

/** The apps the site shows: every app but the held ones. Coming soon ones are listed too. */
export const apps: AppEntry[] = allApps.filter((app) => !app.held);

/** The apps that are out: every listed app but the coming soon ones. */
export const outApps = apps.filter((app) => !app.comingSoon);

/** The apps with an app page, at /{slug}/: the ones that are out, but for one whose page is elsewhere. */
export const pageApps = outApps.filter((app) => !app.page);

/** Every app released from rivetsoft/apps. */
export const releaseApps = outApps.filter((app) => app.tagPrefixes.length > 0);

/** The apps the install guide lists, in its order: every released app that installs for one person. */
export const installApps = releaseApps.filter((app) => !app.systemInstall);

/** The command an app's release installs: the old one, for a renamed app whose newest release is still under the old name. */
export function programFor(app: { slug: string; program?: string; renamedFrom?: { tagPrefix: string; program: string } }, release?: { tag: string }): string {
  if (app.renamedFrom && release?.tag.startsWith(app.renamedFrom.tagPrefix)) return app.renamedFrom.program;
  return app.program ?? `rivet-${app.slug}`;
}

/** The apps in Rivet's signed pacman repository (the `arch` release of rivetsoft/apps, set up as
 *  its docs/arch.md says). Held and coming soon apps have no package, so they never show here. */
const archSlugs = ["files", "ftp", "notes", "edit", "terminal", "manager", "tui", "calendar", "color", "fetch", "build", "cursors", "snip", "vice", "shell", "reader", "longshot", "cinema"];
export const archApps = releaseApps.filter((app) => archSlugs.includes(app.slug));

/** The key that signs the repository. public/rivet.asc is the same file as packaging/arch/rivet.asc in rivetsoft/apps. */
export const archKey = {
  url: "https://rivetsoft.org/rivet.asc",
  fingerprint: "9D6850C37B9F5792F8B95E9FE72BA066C6912598",
};

/** The three steps that add the repository and install packages, as the commands to copy. */
export function archSteps(packages: string[]) {
  return [
    {
      title: "Trust the signing key",
      code: `curl -fsSLO ${archKey.url}\nsudo pacman-key --add rivet.asc\nsudo pacman-key --lsign-key ${archKey.fingerprint}`,
    },
    {
      title: "Add to the end of",
      file: "/etc/pacman.conf",
      code: "[rivet]\nSigLevel = Required DatabaseRequired\nServer = https://github.com/rivetsoft/apps/releases/download/arch",
    },
    { title: "Install", code: `sudo pacman -Syu ${packages.join(" ")}` },
  ];
}

export function archPackageFor(app: { slug: string; archPackage?: string }): string {
  return app.archPackage ?? `rivet-${app.slug}`;
}

export const navApps = pageApps.filter((app) => app.nav);

export const statusLabel: Record<AppStatus, string> = {
  released: "Released",
  alpha: "Alpha",
  unreleased: "No release yet",
  someday: "Maybe later",
  soon: "Coming soon",
};

export function appBySlug(slug: string): AppEntry {
  const app = apps.find((entry) => entry.slug === slug);
  if (!app) throw new Error(`Unknown app ${slug}`);
  return app;
}

/** Coming soon wins. Then a published release; a pre-release is alpha. An idea with no release stays "someday". */
/** How a release reads as quiet text beside a version: "pre-release" or "released". */
export function releaseWord(release: { prerelease: boolean }): string {
  return release.prerelease ? "pre-release" : "released";
}

export function statusFor(app: AppEntry, release: { prerelease: boolean } | undefined): AppStatus {
  if (app.comingSoon) return "soon";
  if (release) return release.prerelease ? "alpha" : "released";
  if (app.laterPhrase) return "someday";
  return "unreleased";
}

/** Released first, then alpha, then anything still unpublished. Original order is kept inside a state. */
const statusRank: Record<AppStatus, number> = {
  released: 0,
  alpha: 1,
  unreleased: 2,
  someday: 3,
  soon: 4,
};

export function byReleaseStatus<T extends { status: AppStatus }>(items: readonly T[]): T[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => statusRank[a.item.status] - statusRank[b.item.status] || a.index - b.index)
    .map(({ item }) => item);
}
