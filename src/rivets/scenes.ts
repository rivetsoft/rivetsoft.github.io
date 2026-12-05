// Scenes for the Riveting page: what each feature is for, drawn in the Rivets' own soft-with-ink
// style, with the Rivets inside them (handing over a card, pointing at the board, typing into a
// chat) and the site's 90s Memphis shapes as flair. They show the idea of a feature, not the
// app's current layout, so they stay true as the interface changes.
import { rivetSvg, type RivetColor, type RivetPose } from "./art.ts";

export const sceneNames = ["app", "chat", "room", "board", "routines", "memory", "computer", "providers", "phone"] as const;
export type SceneName = (typeof sceneNames)[number];

const K = "var(--rv-ink, #24121b)";
const H = "var(--sc-hard, #24121b)";
const c = { pink: "#ec8fbb", deep: "#d53f8c", yellow: "#fff270", green: "#3ecf9a", blue: "#6fb3de", paper: "#fffafc", grey: "#e9dee5", mute: "#b09aa2", ink: "#24121b" };
const tint = { pink: "#f9d3e5", yellow: "#fff7b0", green: "#bff0dd", blue: "#cfe7f6" };

type Attrs = Record<string, string | number | undefined>;
function el(tag: string, attrs: Attrs, inner = ""): string {
  const list = Object.entries(attrs)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => k + '="' + v + '"')
    .join(" ");
  return "<" + tag + " " + list + (inner ? ">" + inner + "</" + tag + ">" : "/>");
}

function box(x: number, y: number, w: number, h: number, fill: string, r = 14, sh = 6, extra: Attrs = {}): string {
  return el("rect", { x: x + sh, y: y + sh, width: w, height: h, rx: r, fill: H, ...extra }) + el("rect", { x, y, width: w, height: h, rx: r, fill, stroke: K, "stroke-width": 4, ...extra });
}

function lines(x: number, y: number, widths: number[], gap = 14, color = c.mute, weight = 6): string {
  return el("path", { d: widths.map((w, i) => "M" + x + " " + (y + i * gap) + "h" + w).join(""), stroke: color, "stroke-width": weight, "stroke-linecap": "round", fill: "none" });
}

function text(x: number, y: number, s: string, size = 18, attrs: Attrs = {}): string {
  return el("text", { x, y, "font-size": size, "font-weight": 700, fill: c.ink, ...attrs }, s);
}

function rivet(pose: RivetPose, color: RivetColor, x: number, y: number, w: number): string {
  return rivetSvg({ pose, color, place: { x, y, w } });
}

function stroked(d: string, color: string, width = 5): string {
  const common = { d, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" };
  return el("path", { ...common, stroke: H, "stroke-width": width + 4, transform: "translate(3 3)" }) + el("path", { ...common, stroke: K, "stroke-width": width + 4 }) + el("path", { ...common, stroke: color, "stroke-width": width });
}

const memphis = {
  tri: (x: number, y: number, s: number, rot: number, fill: string) => {
    const pts = [0, 120, 240].map((a) => [x + s * Math.cos(((a + rot) * Math.PI) / 180), y + s * Math.sin(((a + rot) * Math.PI) / 180)].map((n) => n.toFixed(1)).join(",")).join(" ");
    return el("polygon", { points: pts, fill: H, transform: "translate(4 4)" }) + el("polygon", { points: pts, fill, stroke: K, "stroke-width": 3.5, "stroke-linejoin": "round" });
  },
  squiggle: (x: number, y: number, n: number, color: string) => stroked("M" + x + " " + y + Array.from({ length: n }, (_, i) => "q9 " + (i % 2 ? 12 : -12) + " 18 0").join(""), color),
  zigzag: (x: number, y: number, n: number, color: string) => stroked("M" + x + " " + y + Array.from({ length: n }, (_, i) => "l10 " + (i % 2 ? 12 : -12)).join(""), color),
  ring: (x: number, y: number, r: number, color: string) => el("circle", { cx: x + 3, cy: y + 3, r, fill: "none", stroke: H, "stroke-width": 10 }) + el("circle", { cx: x, cy: y, r, fill: "none", stroke: K, "stroke-width": 10 }) + el("circle", { cx: x, cy: y, r, fill: "none", stroke: color, "stroke-width": 5 }),
  dot: (x: number, y: number, r: number, fill: string) => el("circle", { cx: x + 2.5, cy: y + 2.5, r, fill: H }) + el("circle", { cx: x, cy: y, r, fill, stroke: K, "stroke-width": 3 }),
  cross: (x: number, y: number, s: number, color: string) => stroked("M" + (x - s) + " " + (y - s) + "L" + (x + s) + " " + (y + s) + "M" + (x + s) + " " + (y - s) + "L" + (x - s) + " " + (y + s), color),
  bar: (x: number, y: number, w: number, rot: number, color: string) => el("g", { transform: "rotate(" + rot + " " + x + " " + y + ")" }, stroked("M" + x + " " + y + "h" + w, color, 7)),
};

function blob(cx: number, cy: number, rx: number, ry: number, fill: string): string {
  return el("ellipse", { cx, cy, rx, ry, fill, class: "sc-blob" });
}

function bubble(x: number, y: number, w: number, h: number, fill: string, tail: "l" | "r", inner: string): string {
  const tx = tail === "l" ? x + 18 : x + w - 18;
  const t = "M" + (tx - 9) + " " + (y + h - 2) + "L" + (tail === "l" ? tx - 16 : tx + 16) + " " + (y + h + 14) + "L" + (tx + 9) + " " + (y + h - 2) + "Z";
  return el("path", { d: t, fill: H, transform: "translate(5 5)" }) + box(x, y, w, h, fill, 16, 5) + el("path", { d: t, fill, stroke: K, "stroke-width": 4, "stroke-linejoin": "round" }) + el("rect", { x: tx - 12, y: y + h - 6, width: 24, height: 5, fill }) + inner;
}

function check(x: number, y: number, s = 1, color = c.green): string {
  return el("rect", { x, y, width: 20 * s, height: 20 * s, rx: 5, fill: c.paper, stroke: K, "stroke-width": 3 }) + (color ? el("path", { d: "M" + (x + 4 * s) + " " + (y + 10 * s) + "l5 5 9 -11", fill: "none", stroke: color === c.green ? "#1f9e70" : color, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" }) : "");
}

const scenes: Record<SceneName, () => string> = {
  // The hero: the app as a friendly sketch. Rivets down the side, a chat with one Needs you card,
  // a Rivet's details, with one Rivet waving from the window's corner and another at its laptop.
  app: () =>
    memphis.tri(770, 40, 20, 20, c.yellow) +
    memphis.squiggle(560, 22, 5, c.deep) +
    memphis.dot(40, 470, 9, c.blue) +
    memphis.cross(760, 300, 9, c.pink) +
    el(
      "g",
      { transform: "rotate(1.2 410 280)" },
      box(80, 70, 660, 410, c.paper, 18, 10) +
        el("path", { d: "M84 116H736M240 116V476M580 116V476", stroke: K, "stroke-width": 4, fill: "none" }) +
        [c.deep, c.yellow, c.green].map((fill, i) => el("circle", { cx: 702 - i * 22, cy: 93, r: 7, fill, stroke: K, "stroke-width": 3 })).join("") +
        el("rect", { x: 96, y: 132, width: 130, height: 58, rx: 10, fill: tint.pink, stroke: K, "stroke-width": 3 }) +
        (["pink", "yellow", "blue", "green"] as RivetColor[]).map((color, i) => rivet("face", color, 102, 136 + i * 66, 48) + lines(158, 156 + i * 66, [52, 34], 14, i === 0 ? c.ink : c.mute, 6)).join("") +
        rivet("face", "pink", 256, 126, 38) +
        text(302, 152, "Nova", 20) +
        bubble(258, 182, 200, 52, c.grey, "l", lines(276, 202, [160, 110], 14)) +
        bubble(372, 256, 188, 44, c.pink, "r", lines(390, 278, [140], 14, c.paper)) +
        box(258, 330, 300, 66, c.yellow, 12, 5) +
        text(276, 358, "Needs you", 17) +
        lines(276, 380, [130], 14, c.ink, 5) +
        box(470, 346, 72, 34, c.paper, 10, 3) +
        lines(486, 363, [40], 14, c.ink, 5) +
        el("rect", { x: 258, y: 420, width: 300, height: 40, rx: 12, fill: c.paper, stroke: K, "stroke-width": 3 }) +
        el("circle", { cx: 538, cy: 440, r: 11, fill: c.deep, stroke: K, "stroke-width": 3 }) +
        rivet("face", "pink", 614, 132, 92) +
        lines(620, 248, [92, 66], 16, c.ink, 6) +
        [0, 1].map((i) => el("rect", { x: 600, y: 286 + i * 54, width: 120, height: 34, rx: 8, fill: c.paper, stroke: K, "stroke-width": 3 }) + lines(612, 303 + i * 54, [i ? 70 : 54], 14, c.mute, 5)).join(""),
    ) +
    rivet("wave", "pink", -4, -18, 150) +
    rivet("typing", "green", 640, 380, 170),

  // A chat with one Rivet: Nova waves from beside the window, and the soul you wrote for it is pinned on.
  chat: () =>
    blob(340, 230, 270, 190, tint.blue) +
    memphis.tri(70, 70, 26, -20, c.deep) +
    memphis.squiggle(520, 40, 5, c.yellow) +
    memphis.dot(600, 380, 9, c.pink) +
    memphis.ring(610, 120, 13, c.blue) +
    memphis.cross(40, 300, 9, c.yellow) +
    box(170, 50, 370, 320, c.paper, 18) +
    el("path", { d: "M174 108H536", stroke: K, "stroke-width": 4 }) +
    rivet("face", "pink", 184, 58, 44) +
    text(236, 88, "Nova", 22) +
    text(298, 88, "Travel", 16, { fill: "#8a6f7c", "font-weight": 600 }) +
    bubble(320, 128, 196, 52, c.pink, "r", lines(338, 148, [150, 110], 14, c.paper)) +
    bubble(196, 206, 230, 66, c.grey, "l", lines(214, 226, [190, 160, 90], 14)) +
    bubble(352, 296, 164, 44, c.pink, "r", lines(370, 318, [120], 14, c.paper)) +
    el("g", { transform: "rotate(7 580 300)" }, box(520, 230, 118, 120, c.yellow, 6, 5) + text(536, 262, "Soul", 18) + lines(536, 284, [84, 70, 80], 15, c.ink, 4)) +
    rivet("wave", "pink", -6, 168, 236),

  // A room: the lead hands parts of a job to the others, and each part goes on as a card.
  room: () =>
    blob(320, 250, 300, 180, tint.yellow) +
    memphis.zigzag(40, 60, 6, c.deep) +
    memphis.tri(600, 60, 22, 10, c.blue) +
    memphis.dot(560, 400, 8, c.green) +
    memphis.bar(30, 400, 40, -25, c.yellow) +
    box(110, 26, 420, 150, c.paper, 18) +
    text(134, 62, "Room", 20) +
    rivet("face", "yellow", 200, 34, 34) +
    rivet("face", "blue", 228, 34, 34) +
    rivet("face", "green", 256, 34, 34) +
    bubble(134, 82, 252, 40, c.green, "l", text(150, 109, "@Ada, the invites", 17)) +
    bubble(260, 132, 250, 32, c.blue, "r", text(278, 155, "@Milo, the page", 17)) +
    el("path", { d: "M236 236C206 212 176 214 156 236M404 236C434 212 464 214 484 236", fill: "none", stroke: K, "stroke-width": 4, "stroke-dasharray": "2 10", "stroke-linecap": "round" }) +
    el("path", { d: "M150 222l4 16 14 -6M490 222l-4 16 -14 -6", fill: "none", stroke: K, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" }) +
    rivet("todo", "yellow", 30, 232, 186) +
    rivet("wave", "green", 222, 196, 196) +
    rivet("typing", "blue", 428, 236, 180),

  // The board: cards move from To do to Done, one in a Rivet's hand on the way.
  board: () =>
    blob(330, 230, 300, 200, tint.green) +
    memphis.ring(46, 60, 14, c.deep) +
    memphis.squiggle(470, 22, 5, c.blue) +
    memphis.tri(610, 390, 22, 40, c.yellow) +
    memphis.cross(30, 380, 9, c.pink) +
    [
      { x: 100, label: "To do", cards: [c.pink, c.yellow, c.blue] },
      { x: 270, label: "Working", cards: [c.green] },
      { x: 440, label: "Done", cards: [c.pink, c.blue] },
    ]
      .map((col) =>
        box(col.x, 60, 150, 280, c.paper, 14) +
        text(col.x + 16, 92, col.label, 18) +
        col.cards
          .map((fill, i) => {
            const y = 110 + i * 70;
            return box(col.x + 12, y, 126, 56, c.paper, 8, 4) + el("rect", { x: col.x + 14, y: y + 2, width: 12, height: 52, rx: 5, fill }) + lines(col.x + 36, y + 20, [80, 56], 14) + (col.label === "Done" ? check(col.x + 108, y + 18, 0.9) : "");
          })
          .join(""),
      )
      .join("") +
    stroked("M236 300q20 -24 44 -8", c.paper, 3) +
    rivet("todo", "green", 190, 244, 190) +
    rivet("wave", "pink", 480, 258, 170),

  // A routine: every weekday at 9:00, ticked off on the calendar as it runs.
  routines: () =>
    blob(320, 230, 290, 190, tint.blue) +
    memphis.tri(590, 60, 24, 0, c.pink) +
    memphis.zigzag(30, 400, 6, c.yellow) +
    memphis.dot(60, 70, 10, c.green) +
    memphis.squiggle(470, 404, 5, c.deep) +
    el("circle", { cx: 196, cy: 176, r: 108, fill: H, transform: "translate(6 6)" }) +
    el("circle", { cx: 196, cy: 176, r: 108, fill: c.paper, stroke: K, "stroke-width": 5 }) +
    Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      const r1 = i % 3 ? 90 : 82;
      return el("path", { d: "M" + (196 + r1 * Math.sin(a)).toFixed(1) + " " + (176 - r1 * Math.cos(a)).toFixed(1) + "L" + (196 + 98 * Math.sin(a)).toFixed(1) + " " + (176 - 98 * Math.cos(a)).toFixed(1), stroke: K, "stroke-width": i % 3 ? 3 : 6, "stroke-linecap": "round" });
    }).join("") +
    el("path", { d: "M196 176L196 112M196 176L146 176", stroke: K, "stroke-width": 8, "stroke-linecap": "round" }) +
    el("circle", { cx: 196, cy: 176, r: 9, fill: c.deep, stroke: K, "stroke-width": 3 }) +
    text(160, 240, "9:00", 26, { fill: c.deep }) +
    box(346, 60, 230, 220, c.paper, 12) +
    el("path", { d: "M346 108H576V72Q576 60 564 60H358Q346 60 346 72Z", fill: c.pink, stroke: K, "stroke-width": 4 }) +
    text(364, 94, "Weekdays", 20) +
    ["M", "T", "W", "T", "F", "S", "S"].map((d, i) => text(360 + i * 30, 132, d, 15, { fill: i > 4 ? c.mute : c.ink })).join("") +
    [0, 1, 2].map((row) => [0, 1, 2, 3, 4, 5, 6].map((col) => (col < 5 ? check(356 + col * 30, 146 + row * 38, 1, row < 2 || col < 2 ? c.green : "") : el("rect", { x: 356 + col * 30, y: 146 + row * 38, width: 20, height: 20, rx: 5, fill: c.grey }))).join("")).join("") +
    rivet("todo", "blue", 404, 236, 196) +
    rivet("hello", "yellow", 26, 254, 150),

  // A memory: a page you can read, with the lines that matter pinned, and a Rivet reading it.
  memory: () =>
    blob(320, 230, 300, 190, tint.pink) +
    memphis.squiggle(40, 50, 5, c.blue) +
    memphis.ring(600, 70, 13, c.yellow) +
    memphis.tri(590, 380, 24, 20, c.green) +
    memphis.cross(56, 380, 9, c.deep) +
    el("g", { transform: "rotate(-5 400 200)" }, box(300, 52, 250, 290, c.grey, 10)) +
    el("g", { transform: "rotate(3 360 200)" }, box(230, 40, 270, 310, c.paper, 10) + text(256, 82, "# Memory", 22, { "font-family": "Space Mono, monospace" }) + [0, 1, 2, 3, 4].map((i) => {
      const y = 112 + i * 44;
      const pinned = i < 2;
      return (pinned ? el("circle", { cx: 262, cy: y + 4, r: 8, fill: c.deep, stroke: K, "stroke-width": 3 }) : el("circle", { cx: 262, cy: y + 4, r: 4, fill: c.mute })) + lines(282, y + 4, [[170, 120, 190, 150, 110][i]], 14, pinned ? c.ink : c.mute, 6);
    }).join("")) +
    rivet("reading", "green", 40, 210, 220) +
    rivet("face", "yellow", 500, 290, 70),

  // A computer of its own: the Rivet works on its own screen, and you can watch or take over.
  computer: () =>
    blob(320, 230, 300, 190, tint.yellow) +
    memphis.tri(50, 60, 22, 30, c.blue) +
    memphis.zigzag(500, 30, 6, c.pink) +
    memphis.dot(610, 400, 9, c.deep) +
    memphis.bar(20, 390, 40, 20, c.green) +
    box(150, 40, 330, 230, "#5a3d4b", 14) +
    el("rect", { x: 166, y: 56, width: 298, height: 182, rx: 6, fill: c.blue, stroke: K, "stroke-width": 3 }) +
    box(180, 70, 130, 110, c.paper, 6, 4) +
    el("rect", { x: 182, y: 72, width: 126, height: 16, fill: c.pink }) +
    lines(192, 104, [90, 70, 100, 60], 16) +
    box(326, 96, 124, 118, c.paper, 6, 4) +
    el("rect", { x: 328, y: 98, width: 120, height: 16, fill: c.green }) +
    lines(338, 130, [86, 96, 60], 16) +
    el("path", { d: "M410 180l20 16 -10 2 6 12 -7 3 -6 -12 -8 7Z", fill: c.paper, stroke: K, "stroke-width": 3, "stroke-linejoin": "round" }) +
    el("path", { d: "M315 270v24M262 300h106", stroke: K, "stroke-width": 8, "stroke-linecap": "round" }) +
    el("g", { transform: "rotate(-4 560 120)" }, box(500, 96, 118, 44, c.deep, 22, 4) + text(518, 125, "Take Over", 16, { fill: c.paper })) +
    rivet("typing", "yellow", 214, 238, 200) +
    rivet("wave", "blue", 470, 236, 170),

  // Providers: the sign-ins you already have, on one ring, in a Rivet's hand.
  providers: () =>
    blob(320, 230, 300, 190, tint.yellow) +
    memphis.squiggle(40, 60, 5, c.deep) +
    memphis.tri(600, 70, 22, 60, c.green) +
    memphis.ring(600, 380, 12, c.blue) +
    memphis.cross(40, 380, 9, c.yellow) +
    [
      { label: "Claude", fill: c.pink, x: 128, top: 110, rot: -12 },
      { label: "Codex", fill: c.blue, x: 226, top: 82, rot: -4 },
      { label: "Grok", fill: c.yellow, x: 322, top: 82, rot: 4 },
      { label: "OpenCode", fill: c.green, x: 420, top: 110, rot: 12 },
    ]
      .map((tag) => el("g", { transform: "rotate(" + tag.rot + " " + (tag.x + 50) + " " + (tag.top + 60) + ")" }, box(tag.x, tag.top, 100, 120, tag.fill, 12, 5) + text(tag.x + 50, tag.top + 64, tag.label, tag.label.length > 6 ? 15 : 18, { "text-anchor": "middle" }) + lines(tag.x + 26, tag.top + 92, [48], 12, c.ink, 4)))
      .join("") +
    rivet("cheer", "pink", 10, 230, 190) +
    rivet("thinking", "blue", 444, 250, 180),

  // Your phone reaching your Rivets on your own server.
  phone: () =>
    blob(320, 230, 290, 190, tint.blue) +
    memphis.tri(60, 60, 24, 10, c.yellow) +
    memphis.zigzag(500, 400, 6, c.deep) +
    memphis.dot(600, 60, 10, c.green) +
    memphis.squiggle(30, 380, 4, c.pink) +
    el("path", { d: "M430 110a40 40 0 0 1 78 -10a32 32 0 0 1 52 30a26 26 0 0 1 -10 50H444a36 36 0 0 1 -14 -70Z", fill: H, transform: "translate(6 6)" }) +
    el("path", { d: "M430 110a40 40 0 0 1 78 -10a32 32 0 0 1 52 30a26 26 0 0 1 -10 50H444a36 36 0 0 1 -14 -70Z", fill: c.paper, stroke: K, "stroke-width": 4, "stroke-linejoin": "round" }) +
    box(470, 132, 60, 32, "#5a3d4b", 6, 3) + el("circle", { cx: 484, cy: 148, r: 4, fill: c.green }) +
    stroked("M470 188C450 230 420 240 392 236", c.paper, 3) +
    box(210, 30, 180, 360, c.paper, 30) +
    el("rect", { x: 274, y: 44, width: 52, height: 8, rx: 4, fill: c.grey }) +
    [
      { color: "pink" as RivetColor, w: [90, 60] },
      { color: "yellow" as RivetColor, w: [70, 84] },
      { color: "green" as RivetColor, w: [96, 50] },
      { color: "blue" as RivetColor, w: [60, 76] },
    ]
      .map((row, i) => rivet("face", row.color, 226, 70 + i * 74, 52) + lines(290, 92 + i * 74, row.w, 16, i === 0 ? c.ink : c.mute, 6))
      .join("") +
    rivet("cheer", "pink", 30, 200, 190),
};

const labels: Record<SceneName, string> = {
  app: "A drawing of Riveting: your Rivets down the side, a chat with Nova with a Needs you card, and Nova's details, with one Rivet waving from the corner and another typing at its laptop",
  chat: "A drawing of a chat with a Rivet named Nova, who waves from beside it, with its soul pinned on a note",
  room: "A drawing of a room where the lead Rivet hands parts of a job to two other Rivets",
  board: "A drawing of a board with To do, Working and Done, and a Rivet carrying a card across",
  routines: "A drawing of a clock at 9:00 and a calendar of weekdays ticked off, with a Rivet holding the list",
  memory: "A drawing of a Rivet reading a memory page with its most important lines pinned",
  computer: "A drawing of a Rivet working on its own computer's screen, with a Take Over button",
  providers: "A drawing of tags for Claude, Codex, Grok and OpenCode, with two Rivets",
  phone: "A drawing of a phone listing your Rivets, reaching them on your own server",
};

/** The hero's scene is wider, the shape of the app's window; every other scene is 640 by 440. */
const viewBoxes: Partial<Record<SceneName, string>> = { app: "0 0 820 560" };

/** One scene as an SVG string, with the Rivets inside it. */
export function sceneSvg(name: SceneName): string {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (viewBoxes[name] ?? "0 0 640 440") + '" class="rv-scene rv-scene-' + name + '" role="img" aria-label="' + labels[name] + '">' + scenes[name]() + "</svg>";
}
