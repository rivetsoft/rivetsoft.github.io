// Rivet drawn simply, as SVG built from a few flat shapes: the cap, the stem, round glasses,
// blush, small arms and what a pose holds. Three art directions share the same geometry and poses,
// so a page swaps its whole set by changing one name. Every color is a CSS variable from
// src/styles/rivets.css, so one drawing recolors for each Rivet and for light and dark.

export const rivetColors = ["white", "pink", "yellow", "green", "blue"] as const;
export type RivetColor = (typeof rivetColors)[number];

export const rivetPoses = ["hello", "wave", "typing", "reading", "todo", "asleep", "thinking", "cheer", "watching", "face"] as const;
export type RivetPose = (typeof rivetPoses)[number];

export const rivetStyles = ["flat", "soft", "ink", "softInk"] as const;
export type RivetStyle = (typeof rivetStyles)[number];

/** The direction the site draws with. Change this one name to swap every Rivet on the site. */
export const siteRivetStyle: RivetStyle = "softInk";

const K = "var(--rv-ink)";
const F = "var(--rv-fill)";
const S = "var(--rv-shade)";
const W = "var(--rv-eye)";
const B = "var(--rv-blush)";
const P = "var(--rv-paper)";
const D = "var(--rv-prop)";
const H = "var(--rv-hard)";
const M = "var(--rv-mark)";

type Attrs = Record<string, string | number | undefined>;

function el(tag: string, attrs: Attrs, inner = ""): string {
  const list = Object.entries(attrs)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => k + '="' + v + '"')
    .join(" ");
  return "<" + tag + " " + list + (inner ? ">" + inner + "</" + tag + ">" : "/>");
}

interface Look {
  /** Ink outline width on the silhouette, 0 for none. */
  line: number;
  /** Width of the glasses' rims. */
  rim: number;
  stemRadius: number;
  cap: string;
  /** A hard ink copy of the silhouette, offset, as on the site's stickers. */
  hard: boolean;
  /** Soft shading: a darker side on the stem, the cap's underside and a ground shadow. */
  shade: boolean;
  /** A shine on the cap. */
  shine: boolean;
}

const looks: Record<RivetStyle, Look> = {
  flat: { line: 0, rim: 5, stemRadius: 7, cap: "M22 94A78 66 0 0 1 178 94Z", hard: false, shade: false, shine: false },
  soft: { line: 0, rim: 4, stemRadius: 24, cap: "M22 92C22 42 60 26 100 26C140 26 178 42 178 92C178 104 22 104 22 92Z", hard: false, shade: true, shine: true },
  ink: { line: 5, rim: 5, stemRadius: 16, cap: "M24 92C24 44 62 28 100 28C138 28 176 44 176 92Q100 106 24 92Z", hard: true, shade: false, shine: false },
  softInk: { line: 5, rim: 5, stemRadius: 24, cap: "M22 92C22 42 60 26 100 26C140 26 178 42 178 92C178 104 22 104 22 92Z", hard: true, shade: true, shine: true },
};

type Eyes = "open" | "happy" | "closed";
type Mouth = "smile" | "grin" | "o" | "flat" | "side" | "tiny";
type Brows = "calm" | "raised" | "sleepy";
interface Arm {
  to: [number, number];
  side: "l" | "r";
  front?: boolean;
  wave?: boolean;
}
interface Pose {
  eyes: Eyes;
  gaze: [number, number];
  mouth: Mouth;
  brows: Brows;
  arms: Arm[];
  tilt?: number;
  /** Drawn before the Rivet. */
  behind?: (look: Look) => string;
  /** Drawn after the Rivet, over its arms. */
  front?: (look: Look) => string;
  /** Drawn on top of everything, the hands that hold a prop. */
  hands?: Arm[];
  viewBox?: string;
}

const shoulder = { l: [74, 138] as [number, number], r: [126, 138] as [number, number] };

function outlined(look: Look, shape: string, attrs: Attrs, fill: string): string {
  return el(shape, { ...attrs, fill, stroke: look.line ? K : undefined, "stroke-width": look.line || undefined, "stroke-linejoin": "round" });
}

function hardCopy(look: Look, inner: string): string {
  return look.hard ? el("g", { transform: "translate(5 5)", fill: H, stroke: H, "stroke-width": look.line, "stroke-linejoin": "round", "stroke-linecap": "round", class: "rv-hard" }, inner) : "";
}

function armPath(arm: Arm): string {
  const [x0, y0] = shoulder[arm.side];
  const [x1, y1] = arm.to;
  const mx = (x0 + x1) / 2 + (arm.side === "l" ? -4 : 4);
  const my = (y0 + y1) / 2 + 2;
  return "M" + x0 + " " + y0 + "Q" + mx + " " + my + " " + x1 + " " + y1;
}

function drawArm(look: Look, arm: Arm): string {
  const d = armPath(arm);
  const [x1, y1] = arm.to;
  let out = "";
  if (look.line) {
    out += el("path", { d, fill: "none", stroke: K, "stroke-width": 12 + look.line * 2, "stroke-linecap": "round" });
    out += el("circle", { cx: x1, cy: y1, r: 7.5 + look.line, fill: K });
  }
  out += el("path", { d, fill: "none", stroke: F, "stroke-width": 12, "stroke-linecap": "round" });
  out += el("circle", { cx: x1, cy: y1, r: 7.5, fill: F });
  if (look.shade) out += el("circle", { cx: x1 + 1.5, cy: y1 + 2, r: 4, fill: S, opacity: 0.55 });
  if (arm.wave) {
    const [sx, sy] = shoulder[arm.side];
    out += el("path", { d: "M" + (x1 + 13) + " " + (y1 - 14) + "q7 8 2 18M" + (x1 + 21) + " " + (y1 - 20) + "q10 12 3 26", fill: "none", stroke: M, "stroke-width": 3.5, "stroke-linecap": "round", class: "rv-wave-lines" });
    return el("g", { class: "rv-wave", style: "transform-origin:" + sx + "px " + sy + "px" }, out);
  }
  return out;
}

function armShadow(look: Look, arm: Arm): string {
  const [x1, y1] = arm.to;
  return el("path", { d: armPath(arm), fill: "none", "stroke-width": 12 + look.line * 2, "stroke-linecap": "round" }) + el("circle", { cx: x1, cy: y1, r: 7.5 + look.line, stroke: "none" });
}

function stem(look: Look): string {
  const r = look.stemRadius;
  if (look.shade) {
    const outline = look.line ? el("rect", { x: 70, y: 84, width: 60, height: 92, rx: r, fill: "none", stroke: K, "stroke-width": look.line }) : "";
    return el("rect", { x: 70, y: 84, width: 60, height: 92, rx: r, fill: S }) + el("rect", { x: 70, y: 84, width: 48, height: 88, rx: r, fill: F }) + outline;
  }
  const out = outlined(look, "rect", { x: 70, y: 84, width: 60, height: 92, rx: r }, F);
  return out;
}

function cap(look: Look): string {
  let out = look.shade ? el("path", { d: look.cap, fill: F }) : outlined(look, "path", { d: look.cap }, F);
  if (look.shade) out += el("path", { d: "M30 94C60 101 140 101 170 94C168 99 32 99 30 94Z", fill: S }) + el("ellipse", { cx: 100, cy: 96, rx: 70, ry: 5, fill: S, opacity: 0.6 });
  if (look.shine) out += el("path", { d: "M44 70C48 54 62 42 80 38", fill: "none", stroke: W, "stroke-width": 7, "stroke-linecap": "round", opacity: 0.75 });
  if (look.line && !look.shade) out += el("path", { d: "M136 46C150 52 160 62 164 76", fill: "none", stroke: S, "stroke-width": 7, "stroke-linecap": "round" });
  if (look.line && look.shade) out += el("path", { d: look.cap, fill: "none", stroke: K, "stroke-width": look.line, "stroke-linejoin": "round" });
  if (!look.line && !look.shade) out += el("path", { d: "M22 94H178V100H22Z", fill: S });
  return out;
}

function brows(kind: Brows): string {
  const d =
    kind === "raised" ? "M64 72Q76 60 88 68M112 70Q124 66 136 72"
    : kind === "sleepy" ? "M66 76Q77 78 88 76M112 76Q123 78 134 76"
    : "M66 76Q76 66 88 72M112 72Q124 66 134 76";
  return el("path", { d, fill: "none", stroke: K, "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" });
}

function eyes(look: Look, kind: Eyes, gaze: [number, number]): string {
  let rims = "";
  let inner = "";
  for (const cx of [80, 120]) {
    rims += el("circle", { cx, cy: 104, r: 18, fill: W, stroke: K, "stroke-width": look.rim });
    if (kind === "open") {
      const px = cx + gaze[0];
      const py = 104 + gaze[1];
      inner += el("circle", { cx: px, cy: py, r: 7.5, fill: K }) + el("circle", { cx: px + 2.6, cy: py - 2.8, r: 2.6, fill: W });
    } else if (kind === "happy") {
      inner += el("path", { d: "M" + (cx - 9) + " 108Q" + cx + " 96 " + (cx + 9) + " 108", fill: "none", stroke: K, "stroke-width": 4.5, "stroke-linecap": "round" });
    } else {
      inner += el("path", { d: "M" + (cx - 9) + " 104Q" + cx + " 112 " + (cx + 9) + " 104", fill: "none", stroke: K, "stroke-width": 4.5, "stroke-linecap": "round" });
    }
  }
  const bridge = el("path", { d: "M97 101Q100 98 103 101", fill: "none", stroke: K, "stroke-width": look.rim, "stroke-linecap": "round" });
  return rims + bridge + el("g", { class: kind === "open" ? "rv-pupils" : undefined, style: kind === "open" ? "transform-origin:100px 104px" : undefined }, inner);
}

function face(mouth: Mouth): string {
  let out = el("ellipse", { cx: 81, cy: 131, rx: 6.5, ry: 3.8, fill: B }) + el("ellipse", { cx: 119, cy: 131, rx: 6.5, ry: 3.8, fill: B });
  const line = { fill: "none", stroke: K, "stroke-width": 4, "stroke-linecap": "round" };
  if (mouth === "smile") out += el("path", { d: "M92 136Q100 144 108 136", ...line });
  else if (mouth === "grin") out += el("path", { d: "M90 134Q100 150 110 134Z", fill: K, stroke: K, "stroke-width": 3, "stroke-linejoin": "round" }) + el("path", { d: "M95 142Q100 139 105 142Q100 146 95 142Z", fill: B });
  else if (mouth === "o") out += el("ellipse", { cx: 100, cy: 140, rx: 4, ry: 5, fill: K });
  else if (mouth === "tiny") out += el("circle", { cx: 100, cy: 139, r: 2.6, fill: K });
  else if (mouth === "side") out += el("path", { d: "M96 140Q102 138 108 135", ...line });
  else out += el("path", { d: "M94 139H106", ...line });
  return out;
}

function shapeWithLine(look: Look, shape: string, attrs: Attrs, fill: string): string {
  return el(shape, { ...attrs, fill, stroke: K, "stroke-width": look.line || 3.5, "stroke-linejoin": "round" });
}

function propShadow(look: Look, shape: string, attrs: Attrs): string {
  return look.hard ? el(shape, { ...attrs, transform: "translate(5 5)" + (attrs.transform ? " " + attrs.transform : ""), fill: H, stroke: H, "stroke-width": look.line, "stroke-linejoin": "round" }) : "";
}

const laptop = (look: Look) => {
  const lid = { x: 50, y: 148, width: 100, height: 38, rx: 6 };
  const base = { x: 40, y: 182, width: 120, height: 9, rx: 4 };
  return propShadow(look, "rect", lid) + propShadow(look, "rect", base) + shapeWithLine(look, "rect", lid, D) + shapeWithLine(look, "rect", base, "var(--rv-prop-light)");
};

const book = (look: Look) => {
  const cover = { d: "M100 150L52 140V182L100 192L148 182V140Z" };
  const pages = "M100 150L58 143V178L100 187ZM100 150L142 143V178L100 187Z";
  let lines = "";
  for (let i = 0; i < 4; i += 1) {
    const y = 154 + i * 7;
    lines += "M64 " + (y - 1) + "L92 " + (y + 5) + "M108 " + (y + 5) + "L136 " + (y - 1);
  }
  return propShadow(look, "path", cover) + shapeWithLine(look, "path", cover, "var(--rv-prop-accent)") + el("path", { d: pages, fill: P, stroke: K, "stroke-width": look.line ? 3.5 : 0, "stroke-linejoin": "round" }) + el("path", { d: lines, stroke: S, "stroke-width": 3, "stroke-linecap": "round", fill: "none" }) + el("path", { d: "M100 150V187", stroke: K, "stroke-width": 3 });
};

const todoCard = (look: Look) => {
  const card = { x: 128, y: 84, width: 56, height: 68, rx: 5, transform: "rotate(7 156 118)" };
  let rows = "";
  [0, 1, 2].forEach((i) => {
    const y = 96 + i * 18;
    rows += el("rect", { x: 136, y, width: 11, height: 11, rx: 2.5, fill: "none", stroke: K, "stroke-width": 3 });
    if (i < 2) rows += el("path", { d: "M138 " + (y + 5.5) + "l3 3 5 -7", fill: "none", stroke: "var(--rv-check)", "stroke-width": 3.5, "stroke-linecap": "round", "stroke-linejoin": "round" });
    rows += el("path", { d: "M152 " + (y + 5.5) + "H" + (i === 1 ? 168 : 176), stroke: i < 2 ? S : K, "stroke-width": 3.5, "stroke-linecap": "round" });
  });
  return propShadow(look, "rect", card) + shapeWithLine(look, "rect", card, P) + el("g", { transform: "rotate(7 156 118)" }, rows);
};

function zees(): string {
  const z = (x: number, y: number, s: number, i: number) => el("path", { d: "M" + x + " " + y + "h" + s + "l-" + s + " " + s + "h" + s, fill: "none", stroke: M, "stroke-width": 3.5 + s / 12, "stroke-linecap": "round", "stroke-linejoin": "round", class: "rv-z rv-z" + i });
  return z(146, 52, 10, 1) + z(160, 30, 14, 2) + z(178, 6, 18, 3);
}

function bubbles(look: Look): string {
  return [
    [146, 70, 4],
    [158, 52, 6.5],
    [176, 30, 10],
  ]
    .map(([cx, cy, r], i) => el("circle", { cx, cy, r, fill: P, stroke: K, "stroke-width": look.line ? 3.5 : 3, class: "rv-dot rv-dot" + (i + 1) }))
    .join("");
}

function sparkles(): string {
  const star = (x: number, y: number, s: number, i: number) => el("path", { d: "M" + x + " " + (y - s) + "Q" + x + " " + y + " " + (x + s) + " " + y + "Q" + x + " " + y + " " + x + " " + (y + s) + "Q" + x + " " + y + " " + (x - s) + " " + y + "Q" + x + " " + y + " " + x + " " + (y - s) + "Z", fill: "var(--rv-spark)", stroke: K, "stroke-width": 2.5, "stroke-linejoin": "round", class: "rv-spark rv-spark" + i, style: "transform-origin:" + x + "px " + y + "px" });
  return star(30, 40, 11, 1) + star(172, 26, 9, 2) + star(184, 70, 6, 3);
}

const screen = (look: Look) => {
  const frame = { x: 168, y: 54, width: 86, height: 64, rx: 6 };
  return propShadow(look, "rect", frame) + shapeWithLine(look, "rect", frame, D) + el("rect", { x: 175, y: 61, width: 72, height: 50, rx: 3, fill: "var(--rv-screen)" }) + el("rect", { x: 181, y: 67, width: 34, height: 24, rx: 2, fill: P }) + el("path", { d: "M186 75h22M186 82h15", stroke: "var(--rv-prop-light)", "stroke-width": 3, "stroke-linecap": "round" }) + el("path", { d: "M222 84l12 10 -6 1 3 7 -4 2 -3 -7 -5 4Z", fill: P, stroke: K, "stroke-width": 2.5, "stroke-linejoin": "round" }) + el("path", { d: "M211 118v10M196 130h30", stroke: K, "stroke-width": 5, "stroke-linecap": "round" });
};

const poses: Record<RivetPose, Pose> = {
  hello: { eyes: "open", gaze: [1, 1], mouth: "smile", brows: "calm", arms: [{ side: "l", to: [60, 160] }, { side: "r", to: [140, 160] }] },
  face: { eyes: "open", gaze: [1, 1], mouth: "smile", brows: "calm", arms: [], viewBox: "20 22 160 160" },
  wave: { eyes: "happy", gaze: [0, 0], mouth: "grin", brows: "raised", arms: [{ side: "l", to: [60, 160] }], hands: [{ side: "r", to: [162, 116], wave: true }] },
  typing: { eyes: "open", gaze: [0, 6], mouth: "smile", brows: "calm", arms: [], front: laptop, hands: [{ side: "l", to: [74, 150] }, { side: "r", to: [126, 150] }] },
  reading: { eyes: "open", gaze: [-2, 6], mouth: "o", brows: "calm", arms: [], front: book, hands: [{ side: "l", to: [56, 158] }, { side: "r", to: [144, 158] }] },
  todo: { eyes: "open", gaze: [5, 0], mouth: "smile", brows: "raised", arms: [{ side: "l", to: [60, 160] }], front: todoCard, hands: [{ side: "r", to: [142, 136] }] },
  asleep: { eyes: "closed", gaze: [0, 0], mouth: "tiny", brows: "sleepy", arms: [{ side: "l", to: [62, 162] }, { side: "r", to: [138, 162] }], tilt: -6, front: () => zees() },
  thinking: { eyes: "open", gaze: [5, -6], mouth: "side", brows: "raised", arms: [{ side: "l", to: [60, 160] }], front: bubbles, hands: [{ side: "r", to: [114, 150] }] },
  cheer: { eyes: "happy", gaze: [0, 0], mouth: "grin", brows: "raised", arms: [{ side: "l", to: [44, 106] }, { side: "r", to: [156, 106] }], behind: () => sparkles() },
  watching: { eyes: "open", gaze: [7, -4], mouth: "o", brows: "raised", arms: [{ side: "l", to: [60, 160] }], behind: screen, hands: [{ side: "r", to: [166, 112] }], viewBox: "0 0 260 200" },
};

export interface RivetOptions {
  pose?: RivetPose;
  color?: RivetColor;
  style?: RivetStyle;
  /** Spoken name for screen readers; with none the drawing is hidden from them. */
  label?: string;
  class?: string;
  /** Where to put it inside a scene (src/rivets/scenes.ts): its left, top and width there. */
  place?: { x: number; y: number; w: number };
}

/** One Rivet as an SVG string. */
export function rivetSvg(options: RivetOptions = {}): string {
  const pose = poses[options.pose ?? "hello"];
  const look = looks[options.style ?? siteRivetStyle];
  const allArms = [...pose.arms, ...(pose.hands ?? [])];
  let body = "";
  if (look.shade && !look.hard) body += el("ellipse", { cx: 100, cy: 184, rx: 42, ry: 6, fill: K, opacity: 0.14 });
  body += hardCopy(look, allArms.filter((a) => !a.wave).map((a) => armShadow(look, a)).join("") + el("rect", { x: 70, y: 84, width: 60, height: 92, rx: look.stemRadius }) + el("path", { d: look.cap }));
  body += pose.arms.filter((a) => !a.front).map((a) => drawArm(look, a)).join("");
  body += stem(look) + cap(look) + brows(pose.brows) + el("g", { class: "rv-eyes" }, eyes(look, pose.eyes, pose.gaze)) + face(pose.mouth);
  const tilt = pose.tilt ? el("g", { transform: "rotate(" + pose.tilt + " 100 170)" }, body) : body;
  const front = pose.front ? pose.front(look) : "";
  const hands = (pose.hands ?? []).map((a) => drawArm(look, a)).join("");
  const behind = pose.behind ? pose.behind(look) : "";
  const classes = ["rv", "rv-" + (options.color ?? "white"), "rv-pose-" + (options.pose ?? "hello"), "rv-style-" + (options.style ?? siteRivetStyle), options.class].filter(Boolean).join(" ");
  const a11y = options.label ? 'role="img" aria-label="' + options.label.replace(/"/g, "&quot;") + '"' : 'aria-hidden="true"';
  const viewBox = pose.viewBox ?? "0 0 200 200";
  const inner = behind + tilt + front + hands;
  if (options.place) {
    const [, , vw, vh] = viewBox.split(" ").map(Number);
    const { x, y, w } = options.place;
    return '<svg x="' + x + '" y="' + y + '" width="' + w + '" height="' + (w * vh) / vw + '" viewBox="' + viewBox + '" class="' + classes + '" overflow="visible">' + inner + "</svg>";
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + viewBox + '" class="' + classes + '" ' + a11y + ' focusable="false">' + inner + "</svg>";
}
