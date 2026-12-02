import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {PaintedStage} from './engine/stage';
import type {SPose} from './stickkit/stick';

export const SMOKE_FRAMES = 90;
export function PainterlySmoke() {
  const f = useCurrentFrame();
  const mood: SPose['mood'] = f < 24 ? 'neutral' : f < 54 ? 'shocked' : 'happy';
  const x = f < 24 ? -0.6 : f < 54 ? -0.6 + ((f - 24) / 30) * 0.6 : 0;
  return <AbsoluteFill>
    <PaintedStage set="room" hero={{x, mood, pose:{talk:f < 24 ? 0.25 : 0}, name:'Milo'}} />
  </AbsoluteFill>;
}
