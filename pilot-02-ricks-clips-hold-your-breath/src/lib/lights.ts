// Interior light preset for the painterly room (VUXXE skill: lights.ts approach).
// Warm key from the window (camera-left, slightly elevated), warm bounce from the
// lamp, cool-violet shade for depth. Field names follow the skill's LIGHTS contract.
type C3 = [number, number, number];
export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3;
  blob: C3; actorShadow: boolean;
  top: string; hor: string; skyCurve: C3; fog: string; fogNear: number; fogFar: number; sunDisc: string;
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;
  bias: number; normalBias: number;
};

export const ROOM: LightPreset = {
  // sun = window light, camera-relative: az 75 = screen right-ish in the skill's convention;
  // for our room the window is camera-left, so az is negative (world.ts maps it to a real position).
  az: -65, el: 38,
  lit: [1.62, 1.5, 1.3], shade: [0.32, 0.3, 0.42], lift: [0.06, 0.05, 0.1], lambert: 0.35, sideK: 0.84, term: 0.2,
  charTint: [1.0, 0.95, 0.9], charShade: 0.87, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.92, 0.9, 0.97],
  blob: [0.6, 0.55, 0.55], actorShadow: false,
  top: "#3e7fd2", hor: "#e8c9a0", skyCurve: [0.0, 0.5, 0.6], fog: "#e8c9a0", fogNear: 18, fogFar: 120, sunDisc: "#000000",
  sunCol: "#fff3e0", sunI: 2.6, sky: "#dcecff", ground: "#b49a78", hemiI: 0.5,
  bias: -0.00025, normalBias: 0.015,
};
