// Our own flat 2D cartoon hero: a bean-head stickman, drawn on a canvas in the
// VUXXE Cartoon-3D-Short style (plum ink outlines, painted crescents, deadpan faces).
// Design space 600 x 1000 units, soles at y = 975. The same drawing code renders the
// full body (room scenes) and the cutaway torso (inside the body), so the hero is
// literally visible in his own cutaway.
export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
const SHIRT = "#3f6fb5";
const PANTS = "#3b3f52";
const SHOE = "#2a201a";

type P2 = [number, number];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mul = (c: string, k: number) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255)}${ch((n >> 8) & 255)}${ch(n & 255)}`;
};
const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 24): P2[] => {
  const pts: P2[] = [];
  const c = Math.cos((rot * Math.PI) / 180), s = Math.sin((rot * Math.PI) / 180);
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    const x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * c - y * s, cy + x * s + y * c]);
  }
  return pts;
};
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);

export class Pen {
  g: CanvasRenderingContext2D;
  ol = 11;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
    if (close) g.closePath();
  }
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  /** thick round-capped stroke (limbs, vessels) */
  line(pts: P2[], color: string, w: number, ink = true) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { g.lineWidth = w + 7; g.strokeStyle = INK; g.stroke(); }
    g.lineWidth = w; g.strokeStyle = color; g.stroke();
  }
  /** soft painted crescent (form shade on the far side) */
  crescent(cx: number, cy: number, rx: number, ry: number, side: 1 | -1, color: string, alpha = 0.16) {
    const g = this.g;
    g.save();
    g.globalAlpha = alpha;
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(cx + side * rx * 0.42, cy, rx * 0.62, ry * 0.94, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  dot(x: number, y: number, r: number, fill: string) {
    this.ell(x, y, r, r, fill, 0);
  }
}

// ---------------- head ----------------
const HEAD_CY = 300, HEAD_RX = 118, HEAD_RY = 112;
const headPts = (cx: number, cy: number, rx: number, ry: number): P2[] => {
  // bean head: pointier crown, fuller jaw, slight chin taper
  const pts = ellPts(cx, cy, rx, ry, 0, 360, 0, 28);
  return pts.map(([x, y], i) => {
    const t = i / 28;
    const crown = Math.sin(t * Math.PI * 2) < 0 ? 1 + 0.06 * Math.abs(Math.sin(t * Math.PI * 2)) : 1;
    return [x, y - (y < cy ? (cy - y) * 0.05 * crown : 0)];
  });
};

export type FaceOpts = {
  eyeWide: number; // 0..1
  brow: number; // 0..1 raise
  mouth: number; // 0..1 open
  puff: number; // 0..1 cheek puff
  smile: number; // 0..1
  blink: number; // 0..1 (1 = closed)
  lookX: number; // -1..1 eye direction
};

export const drawHead = (p: Pen, cx: number, cy: number, o: FaceOpts) => {
  const rx = HEAD_RX * (1 + o.puff * 0.12), ry = HEAD_RY * (1 + o.puff * 0.08);
  // head
  p.poly(headPts(cx, cy, rx, ry), SKIN);
  p.crescent(cx, cy, rx, ry, 1, "#d98a5a", 0.14);
  // hair tuft
  p.poly([[cx - 52, cy - ry + 26], [cx - 30, cy - ry - 8], [cx - 6, cy - ry + 18], [cx + 18, cy - ry - 10], [cx + 44, cy - ry + 22], [cx + 30, cy - ry + 44], [cx - 34, cy - ry + 46]], "#5a3b2a");
  // eyes
  const eyeY = cy + 6 - o.brow * 8;
  const eyeDX = 44, eyeR = lerp(7, 13, o.eyeWide);
  for (const s of [-1, 1]) {
    const ex = cx + s * eyeDX + o.lookX * 4;
    if (o.blink > 0.5) {
      p.line([[ex - 12, eyeY], [ex + 12, eyeY]], INK, 6, false);
    } else {
      p.ell(ex, eyeY, eyeR + 4, eyeR + 6, WHITE);
      p.dot(ex + o.lookX * 3, eyeY + 1, eyeR * 0.62, INK);
    }
  }
  // brows
  for (const s of [-1, 1]) {
    const bx = cx + s * eyeDX, by = eyeY - 30 - o.brow * 6;
    p.line([[bx - 16, by + (s < 0 ? 4 : 4)], [bx + 16, by - 2]], INK, 6, false);
  }
  // nose
  p.line([[cx + 2, cy + 22], [cx - 6, cy + 40], [cx + 8, cy + 42]], INK, 5, false);
  // mouth
  const my = cy + 66;
  if (o.mouth > 0.15) {
    const mw = 26 + o.mouth * 22, mh = 10 + o.mouth * 30;
    p.ell(cx, my, mw, mh, MOUTH);
    p.ell(cx, my + mh * 0.35, mw * 0.6, mh * 0.4, TONGUE, 0);
  } else if (o.smile > 0.4) {
    p.line([[cx - 26, my - 4], [cx, my + 12], [cx + 26, my - 4]], INK, 6, false);
  } else if (o.puff > 0.4) {
    // held breath: small flat line, cheeks out
    p.line([[cx - 18, my], [cx + 18, my]], INK, 6, false);
    p.ell(cx - rx * 0.72, cy + 44, 20 + o.puff * 10, 15 + o.puff * 8, mul(SKIN, 0.94), 0);
    p.ell(cx + rx * 0.72, cy + 44, 20 + o.puff * 10, 15 + o.puff * 8, mul(SKIN, 0.94), 0);
  } else {
    p.line([[cx - 16, my + 4], [cx + 16, my + 4]], INK, 6, false);
  }
};

// ---------------- full body ----------------
export type BodyOpts = {
  chest: number; // 0..1 lung fullness (torso width)
  lean: number; // rad
  wobble: number; // rad amplitude
  wobbleHz: number;
  time: number; // seconds (for wobble phase)
  jerk: number; // diaphragm jerk 0..1 (body twitch)
  face: FaceOpts;
  sweat: number; // 0..1
  armMode: "down" | "up" | "flail";
};

export const drawBody = (p: Pen, o: BodyOpts) => {
  const wob = Math.sin(o.time * Math.PI * 2 * o.wobbleHz) * o.wobble;
  const lean = o.lean + wob;
  const jerkY = o.jerk * 6;
  const cx = 300;
  const torsoW = lerp(112, 138, o.chest); // half-width of torso (slim bean, not a balloon)
  const hipY = 700, shoY = 470;
  // legs (stick limbs)
  const legTopL: P2 = [cx - 55, hipY], legTopR: P2 = [cx + 55, hipY];
  const kneeL: P2 = [cx - 78, 830], kneeR: P2 = [cx + 78, 830];
  const footL: P2 = [cx - 70, 968], footR: P2 = [cx + 70, 968];
  p.line([legTopL, kneeL, footL], PANTS, 26);
  p.line([legTopR, kneeR, footR], PANTS, 26);
  // shoes
  p.ell(footL[0] + 8, 972, 34, 13, SHOE);
  p.ell(footR[0] + 8, 972, 34, 13, SHOE);
  // torso (rounded bean: flat-ish sides, fuller chest, tapering waist)
  const torsoC: P2 = [cx, (shoY + hipY) / 2];
  const torso: P2[] = [];
  for (let i = 0; i <= 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    // superellipse-ish: exponent < 2 flattens the sides (bean, not balloon)
    const ex = Math.sign(ca) * Math.pow(Math.abs(ca), 0.62);
    const ey = Math.sign(sa) * Math.pow(Math.abs(sa), 0.8);
    const taper = 1 - 0.2 * Math.max(0, sa);
    torso.push([torsoC[0] + torsoW * taper * ex, torsoC[1] + ((hipY - shoY) / 2) * 0.92 * ey]);
  }
  const torsoR = rotPts(torso, lean, cx, hipY);
  p.poly(torsoR, SHIRT);
  p.crescent(cx + torsoW * 0.3, (shoY + hipY) / 2, torsoW * 0.55, 120, 1, "#1d3a5f", 0.18);
  // arms
  const shoL: P2 = [cx - torsoW * 0.8, shoY + 10], shoR: P2 = [cx + torsoW * 0.8, shoY + 10];
  let handL: P2, handR: P2, elbL: P2, elbR: P2;
  if (o.armMode === "up") {
    elbL = [cx - torsoW - 30, shoY + 60]; handL = [cx - torsoW - 70, shoY - 90];
    elbR = [cx + torsoW + 30, shoY + 60]; handR = [cx + torsoW + 70, shoY - 90];
  } else if (o.armMode === "flail") {
    const fl = Math.sin(o.time * 22) * 40;
    elbL = [cx - torsoW - 26, shoY + 70]; handL = [cx - torsoW - 60, shoY - 20 + fl];
    elbR = [cx + torsoW + 26, shoY + 70]; handR = [cx + torsoW + 60, shoY - 20 - fl];
  } else {
    elbL = [cx - torsoW - 24, shoY + 110]; handL = [cx - torsoW - 30, shoY + 230];
    elbR = [cx + torsoW + 24, shoY + 110]; handR = [cx + torsoW + 30, shoY + 230];
  }
  p.line([shoL, elbL, handL], SKIN, 20);
  p.line([shoR, elbR, handR], SKIN, 20);
  p.dot(handL[0], handL[1], 13, SKIN);
  p.dot(handR[0], handR[1], 13, SKIN);
  // head (with jerk offset)
  const headCx = cx + Math.sin(lean) * 120;
  const headCy = HEAD_CY + jerkY + (1 - Math.cos(lean)) * 60;
  drawHead(p, headCx, headCy, o.face);
  // sweat drops
  if (o.sweat > 0.2) {
    const n = Math.round(o.sweat * 3);
    for (let i = 0; i < n; i++) {
      const sx = headCx + (i % 2 ? 1 : -1) * (HEAD_RX + 16 + i * 6);
      const sy = headCy - 30 + i * 26 + Math.sin(o.time * 6 + i) * 4;
      p.ell(sx, sy, 7, 11, "#7dd3fc");
    }
  }
};

// ---------------- cutaway torso ----------------
export type CutawayOpts = {
  o2: number; // 0..1
  co2: number; // 0..1
  alarm: number; // 0..1
  diaContract: number; // 0..1
  diaPulse: number; // 0..1
  lungVol: number; // 0..1
  signal: number; // 0..1
  time: number; // seconds
  face: FaceOpts;
  seed: number; // stable particle seed
};

// deterministic pseudo-random in [0,1)
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

export const drawCutaway = (p: Pen, o: CutawayOpts) => {
  const cx = 300;
  const torsoW = 205;
  const shoY = 470, hipY = 760;
  // ---- torso shell (translucent skin) ----
  const shell: P2[] = [
    [cx - torsoW * 0.8, shoY - 10], [cx + torsoW * 0.8, shoY - 10],
    [cx + torsoW, hipY - 60], [cx + torsoW * 0.88, hipY + 30],
    [cx - torsoW * 0.88, hipY + 30], [cx - torsoW, hipY - 60],
  ];
  p.g.save();
  p.g.globalAlpha = 0.32;
  p.poly(shell, "#f5c9a0", 9);
  p.g.restore();
  p.poly(shell, null, 9); // outline only on top
  // ---- trachea ----
  p.line([[cx, 250], [cx, 430]], "#d9a441", 16);
  p.line([[cx, 430], [cx - 60, 500]], "#d9a441", 12);
  p.line([[cx, 430], [cx + 60, 500]], "#d9a441", 12);
  // ---- lungs ----
  const lv = 0.55 + 0.45 * o.lungVol;
  const lungL = ellPts(cx - 105, 560, 78 * lv, 120 * lv, 0, 360, -8);
  const lungR = ellPts(cx + 105, 560, 78 * lv, 120 * lv, 0, 360, 8);
  p.poly(lungL, "#f28ba0");
  p.poly(lungR, "#f28ba0");
  p.crescent(cx - 105, 560, 78 * lv, 120 * lv, -1, "#c25a7a", 0.2);
  p.crescent(cx + 105, 560, 78 * lv, 120 * lv, 1, "#c25a7a", 0.2);
  // air in lungs (pale) shrinks slightly as CO2 builds
  const airK = 1 - o.co2 * 0.35;
  p.ell(cx - 105, 560, 52 * lv * airK, 88 * lv * airK, "#ffe8ec", 0);
  p.ell(cx + 105, 560, 52 * lv * airK, 88 * lv * airK, "#ffe8ec", 0);
  // ---- diaphragm ----
  // A resting diaphragm is a dome. Contraction flattens it and lowers its
  // centre, increasing chest volume; it does not pull upward.
  const diaY = 710 + o.diaContract * 5;
  const diaW = torsoW * 0.86;
  const diaPts: P2[] = [];
  for (let i = 0; i <= 20; i++) {
    const u = i / 20;
    const x = cx - diaW + 2 * diaW * u;
    const y = diaY - Math.sin(u * Math.PI) * (54 - o.diaContract * 42) + o.diaPulse * 4 * Math.sin(u * Math.PI * 3);
    diaPts.push([x, y]);
  }
  diaPts.push([cx + diaW, diaY + 60], [cx - diaW, diaY + 60]);
  p.poly(diaPts, "#c0392b");
  // ---- blood vessels ----
  p.line([[cx - 105, 470], [cx - 105, 640], [cx - 40, 690]], "#b03060", 9, false);
  p.line([[cx + 105, 470], [cx + 105, 640], [cx + 40, 690]], "#b03060", 9, false);
  // ---- particles: O2 (blue, consumed) and CO2 (red, accumulating) ----
  const nO2 = Math.round(10 * o.o2);
  const nCO2 = Math.round(4 + 16 * o.co2);
  for (let i = 0; i < nO2; i++) {
    const px = cx - 160 + rnd(o.seed, i * 3) * 320;
    const py = 480 + rnd(o.seed, i * 3 + 1) * 200 + Math.sin(o.time * 1.4 + i) * 6;
    p.ell(px, py, 9, 9, "#4cc9f0", 3);
    p.g.save(); p.g.globalAlpha = 0.9; p.ell(px, py, 4, 4, "#caf0f8", 0); p.g.restore();
  }
  for (let i = 0; i < nCO2; i++) {
    const px = cx - 160 + rnd(o.seed + 99, i * 3) * 320;
    const py = 480 + rnd(o.seed + 99, i * 3 + 1) * 200 + Math.cos(o.time * 1.7 + i * 2) * 6;
    const pulse = 1 + o.alarm * 0.3 * Math.sin(o.time * 5 + i);
    p.ell(px, py, 10 * pulse, 10 * pulse, "#e63946", 3);
    p.g.save(); p.g.globalAlpha = 0.85; p.ell(px, py, 4.5 * pulse, 4.5 * pulse, "#ffb3ba", 0); p.g.restore();
  }
  // CO2 label glow when alarm is high
  if (o.alarm > 0.4) {
    p.g.save();
    p.g.globalAlpha = (o.alarm - 0.4) * 0.5 * (0.6 + 0.4 * Math.sin(o.time * 5));
    p.ell(cx, 620, 190, 120, "#e63946", 0);
    p.g.restore();
  }
  // The same face stays visible. During the alarm, the top of the head becomes
  // a little cutaway window: draw the brain AFTER the head so it is not hidden.
  drawHead(p, cx, HEAD_CY, o.face);
  if (o.alarm > 0.02) {
    p.g.save();
    p.g.globalAlpha = Math.min(1, o.alarm * 2);
    const glow = 0.45 + 0.18 * Math.sin(o.time * 6);
    const brainColor = mix("#f5a8b9", "#ff6d79", glow);
    const brain: P2[] = [
      [cx - 84, 233], [cx - 81, 216], [cx - 68, 203], [cx - 50, 201],
      [cx - 38, 190], [cx - 18, 193], [cx - 8, 201], [cx + 2, 193],
      [cx + 22, 191], [cx + 37, 202], [cx + 55, 200], [cx + 72, 211],
      [cx + 83, 227], [cx + 81, 245], [cx + 65, 257], [cx - 64, 257],
      [cx - 80, 247],
    ];
    p.poly(brain, brainColor, 7);
    p.line([[cx - 52, 213], [cx - 35, 221], [cx - 47, 237], [cx - 27, 244]], "#a63855", 4, false);
    p.line([[cx - 6, 205], [cx - 14, 219], [cx + 5, 228], [cx - 4, 245]], "#a63855", 4, false);
    p.line([[cx + 35, 211], [cx + 51, 220], [cx + 38, 234], [cx + 56, 241]], "#a63855", 4, false);
    // A small highlighted brainstem below the brain; pulses emphasize the urge.
    p.line([[cx + 11, 255], [cx + 19, 276]], "#e98686", 10);
    p.ell(cx + 19, 275, 6 + o.signal * 3, 7 + o.signal * 3, "#ffd166", 2);
    p.g.restore();
  }
};
