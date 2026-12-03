import { Easing, interpolate } from 'remotion';

export const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

export const range = (
  value: number,
  start: number,
  end: number,
  from = 0,
  to = 1,
) =>
  interpolate(value, [start, end], [from, to], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

export const easeOut = (value: number) =>
  Easing.bezier(0.16, 1, 0.3, 1)(clamp(value));

export const easeInOut = (value: number) =>
  Easing.bezier(0.65, 0, 0.35, 1)(clamp(value));

export const pulseAt = (time: number, center: number, width: number) =>
  Math.exp(-Math.pow((time - center) / width, 2));

export const seeded = (index: number, salt = 0) => {
  const x = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

export const stageWindow = (
  time: number,
  start: number,
  end: number,
  fade = 0.18,
) => range(time, start, start + fade) * (1 - range(time, end - fade, end));
