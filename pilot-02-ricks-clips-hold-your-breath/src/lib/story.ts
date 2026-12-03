import timeline from "./timeline.json";

// "Hold Your Breath" — Rick's Clips style rebuild (Pilot 02).
// One continuous camera move through a painterly 3D room and into the stickman hero's body.
// Camera grammar (VUXXE Cartoon-3D-Short skill): no hard cuts; every move is a smootherstep glide;
// holds push in slowly; dutch rolls on emphasis beats; the cutaway is entered by pushing into the
// chest and left by pulling back out, so the room and the body feel like one world.
export const FPS = 30;
export const TOTAL = 1200; // 40 s
export const WIDTH = 1080;
export const HEIGHT = 1920;

export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

// ---------------- beats (frames) ----------------
export const BEATS = {
  hook: [0, 90],
  chemistry: [90, 300],
  brain: [300, 480],
  trigger: [480, 630],
  diaphragm: [630, 840],
  protection: [840, 1100],
  next: [1100, 1200],
} as const;

// ---------------- camera ----------------
// pos = camera position (m), look = look target, fov (deg), roll (deg).
// The stickman stands at the origin facing +z. His chest is at y ~1.15, brain at y ~1.55.
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Key = { f: number; dur?: number; s: Cam };

// Anatomy heights (world m): head/brain centre 1.22, lungs 0.75, diaphragm 0.50, soles 0.
const KEYS: Key[] = [
  { f: 0, s: { pos: [0, 1.35, 6.4], look: [0, 0.95, 0], fov: 44, roll: 0 } },
  { f: 45, dur: 45, s: { pos: [0, 1.25, 4.7], look: [0, 0.95, 0], fov: 42, roll: 0 } }, // push in as he inhales
  { f: 90, dur: 40, s: { pos: [0.35, 1.15, 3.3], look: [0, 0.9, 0], fov: 40, roll: 3 } }, // closer, slight dutch on the hold
  { f: 150, dur: 55, s: { pos: [0, 0.95, 2.1], look: [0, 0.78, 0], fov: 40, roll: 0 } }, // approach the chest
  { f: 215, dur: 60, s: { pos: [0, 0.82, 1.7], look: [0, 0.75, 0], fov: 42, roll: 0 } }, // at the chest: cutaway fades in
  { f: 300, dur: 70, s: { pos: [0, 0.8, 1.7], look: [0, 0.72, 0], fov: 44, roll: 0 } }, // inside: lungs + blood
  { f: 390, dur: 75, s: { pos: [0, 1.05, 1.7], look: [0, 1.12, 0], fov: 44, roll: 0 } }, // tilt up to the brain
  { f: 480, dur: 70, s: { pos: [0, 0.9, 1.7], look: [0, 0.75, 0], fov: 44, roll: 0 } }, // back down to the CO2
  { f: 630, dur: 70, s: { pos: [0, 0.62, 1.7], look: [0, 0.52, 0], fov: 46, roll: 0 } }, // down to the diaphragm
  { f: 840, dur: 80, s: { pos: [0, 0.8, 1.5], look: [0, 0.8, 0], fov: 44, roll: 0 } }, // begin the pull-out
  { f: 950, dur: 90, s: { pos: [0, 1.1, 3.4], look: [0, 0.9, 0], fov: 42, roll: 0 } }, // back in the room
  { f: 1040, dur: 80, s: { pos: [0, 1.25, 4.9], look: [0, 0.95, 0], fov: 42, roll: 0 } }, // settle for the gasp
  { f: 1200, dur: 60, s: { pos: [0, 1.25, 5.3], look: [0, 0.95, 0], fov: 42, roll: 0 } },
];

const mixCam = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3,
  look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k,
  roll: a.roll + (b.roll - a.roll) * k,
});

export const camAt = (f: number): Cam => {
  let cur = KEYS[0].s;
  for (let i = 1; i < KEYS.length; i++) {
    const k = KEYS[i];
    if (f < k.f) break;
    cur = mixCam(cur, k.s, glide((f - k.f) / (k.dur ?? 60)));
  }
  // every hold creeps: a slow push-in so no hold ever reads as frozen
  // A subtle continuous drift, not a cumulative zoom that eventually crops the anatomy.
  const creep = 1 + 0.018 * Math.sin(f / 90);
  return { ...cur, pos: [cur.pos[0], cur.pos[1], cur.pos[2] / creep] as V3 };
};

// ---------------- cutaway amount (0 = room, 1 = inside the body) ----------------
export const cutawayAt = (f: number) =>
  lin([[0, 0], [150, 0], [235, 1], [895, 1], [985, 0], [1200, 0]], f);

// ---------------- character state ----------------
export type Expr = "calm" | "inhale" | "hold" | "strain" | "panic" | "gasp" | "relief";
export type CharState = {
  expr: Expr;
  chest: number; // 0 = empty, 1 = full lungs
  puff: number; // cheek puff 0..1
  wobble: number; // panic wobble amplitude (rad)
  wobbleHz: number;
  jerk: number; // diaphragm jerk impulse 0..1
  lean: number; // body lean (rad)
  mouth: number; // mouth open 0..1
  eyeWide: number; // 0..1
  brow: number; // brow raise 0..1
  sweat: number; // sweat drops 0..1
};

export const charAt = (f: number): CharState => {
  const t = f / FPS;
  // breathing before the hold: gentle rise/fall, then one big inhale (f30-60), then held
  const breath = f < 30 ? 0.35 + 0.2 * Math.sin(t * Math.PI * 2 * 0.25) : 0;
  const chest = f < 60 ? Math.max(breath, 0.3 + 0.7 * smooth((f - 30) / 30)) : 1.0;
  const puff = smooth((f - 45) / 30) * (1 - smooth((f - 955) / 25));
  const strain = smooth((f - 300) / 180);
  const panic = smooth((f - 630) / 90) * (1 - smooth((f - 950) / 40));
  const gasp = smooth((f - 955) / 8) * (1 - smooth((f - 985) / 30));
  const relief = smooth((f - 990) / 30);
  // diaphragm jerks: involuntary contractions during the panic beat
  const jerkPhase = Math.max(0, Math.sin((f - 640) * 0.55)) ** 3 * panic;
  const expr: Expr =
    gasp > 0.4 ? "gasp" : relief > 0.5 ? "relief" : panic > 0.45 ? "panic" : strain > 0.5 ? "strain" : f < 60 ? "inhale" : "hold";
  return {
    expr,
    chest: gasp > 0 ? 1 : chest,
    puff: gasp > 0 ? 0 : puff,
    wobble: panic * 0.06 + strain * 0.015,
    wobbleHz: 2.2,
    jerk: jerkPhase,
    lean: panic * 0.05 * Math.sin(t * 1.3) + strain * 0.02,
    mouth: gasp,
    eyeWide: Math.max(panic, strain * 0.5, gasp * 0.6),
    brow: Math.max(panic * 0.8, strain * 0.4),
    sweat: Math.max(panic, strain * 0.4),
  };
};

// ---------------- cutaway (inside the body) state ----------------
export type BodyState = {
  o2: number; // oxygen level 0..1 (cells keep using it)
  co2: number; // carbon dioxide level 0..1 (builds up)
  alarm: number; // brainstem alarm 0..1
  diaContract: number; // diaphragm contraction 0..1 (involuntary)
  diaPulse: number; // twitch pulse 0..1
  lungVol: number; // lung volume 0..1
  signal: number; // "breathe now" signal pulse 0..1
};

export const bodyAt = (f: number): BodyState => {
  const inside = smooth((f - 235) / 60) * (1 - smooth((f - 895) / 60));
  const holdT = clamp01((f - 240) / 660); // progress of the hold while inside
  const o2 = 1 - 0.55 * holdT;
  const co2 = 0.15 + 0.85 * holdT;
  const alarm = smooth((f - 300) / 120) * (1 - smooth((f - 900) / 80));
  const dia = smooth((f - 630) / 90) * (1 - smooth((f - 950) / 40));
  const diaPulse = Math.max(0, Math.sin((f - 640) * 0.55)) ** 3 * dia;
  const signal = Math.max(0, Math.sin((f - 330) * 0.35)) ** 2 * alarm;
  return {
    o2: o2 * inside + (1 - inside) * 1,
    co2: co2 * inside + (1 - inside) * 0.15,
    alarm,
    diaContract: dia * (0.55 + 0.45 * diaPulse),
    diaPulse,
    lungVol: 1 - 0.12 * holdT,
    signal,
  };
};

// ---------------- depth of field (cInf px at 1080x1920) ----------------
export const dofAt = (f: number) => {
  const inside = cutawayAt(f);
  // room: soft background; inside the body: background (room) blurred, subject sharp
  return { cInf: 10 + 6 * inside, focus: null as null | ((f: number) => V3) };
};

// Shared by the caption renderer and the reproducible audio build.
export const VOICE = timeline.voice;
