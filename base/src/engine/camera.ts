export type V3 = readonly [number, number, number];
export type CameraPose = {position: V3; target: V3; fov: number};
export type CameraKey = {frame: number; position: V3; target: V3; fov?: number; move?: 'push'|'orbit'|'whip'|'settle'};

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Frame-pure camera rail: quick 7–10 frame arrivals, then a quiet settle with tiny constant push. */
export function cameraAt(frame: number, keys: CameraKey[], fallback: CameraPose): CameraPose {
  if (keys.length === 0) return fallback;
  let left = keys[0], right = keys[keys.length - 1];
  for (let i = 1; i < keys.length; i++) {
    if (frame <= keys[i].frame) { left = keys[i - 1]; right = keys[i]; break; }
  }
  const span = Math.max(1, right.frame - left.frame);
  // Traverse each keyed segment for its full duration; the old 10-frame ease
  // snapped immediately to each target and left long scenes effectively frozen.
  const q = clamp((frame - left.frame) / span, 0, 1);
  const t = easeOut(q);
  const basePos = lerp3(left.position, right.position, t);
  const baseTarget = lerp3(left.target, right.target, t);
  // A small continuous forward drift adds a second-scale push through every hold.
  const creep = q * 0.08;
  const position: V3 = [basePos[0], basePos[1], basePos[2] - creep];
  // Guardrails keep the camera outside all room/town solids; no near-plane clipping.
  const safePosition: V3 = [clamp(position[0], -11, 11), clamp(position[1], 2.5, 17), clamp(position[2], 18, 52)];
  const fov = clamp((left.fov ?? fallback.fov) + ((right.fov ?? fallback.fov) - (left.fov ?? fallback.fov)) * t, 25, 58);
  return {position: safePosition, target: [clamp(baseTarget[0], -8, 8), clamp(baseTarget[1], 1.5, 13), baseTarget[2]], fov};
}

export const CAMERA_PRESETS: Record<string, CameraPose> = {
  room: {position: [0, 7.2, 28], target: [0, 5.3, 0], fov: 36},
  street: {position: [-2, 8.2, 31], target: [0, 6, -2], fov: 36},
  outdoors: {position: [0, 8.4, 34], target: [0, 5.8, -2], fov: 34},
};
