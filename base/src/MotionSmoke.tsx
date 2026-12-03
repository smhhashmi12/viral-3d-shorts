import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {PaintedStage} from './engine/stage';
import {TimedCaptions, type TimedWords} from './engine/captions';
import type {SPose} from './stickkit/stick';

export const MOTION_SMOKE_FRAMES = 300;
const TEST_CAPTIONS: TimedWords = {fps:30, words:[
  {word:'Attention',start:0,end:1.05},{word:'slips',start:1.05,end:1.65},{word:'when',start:1.65,end:2.0},{word:"you're",start:2.0,end:2.4},{word:'tired.',start:2.4,end:3.0},
  {word:'You',start:3.0,end:3.35},{word:'miss',start:3.35,end:3.75},{word:'details,',start:3.75,end:4.45},{word:'react',start:4.45,end:5.0},{word:'more',start:5.0,end:5.4},
  {word:'slowly,',start:5.4,end:6.1},{word:'and',start:6.1,end:6.4},{word:'struggle',start:6.4,end:7.0},{word:'to',start:7.0,end:7.25},{word:'learn.',start:7.25,end:8.0},
]};
const CAMERA_KEYS=[0,30,60,90,120,150,180,210,240,270,299].map((frame,i)=>({
  frame,
  position:[Math.sin(i*0.53)*1.1,7.2+Math.sin(i*0.37)*0.25,28+Math.cos(i*0.41)*1.2] as const,
  target:[Math.cos(i*0.38)*0.45,5.3+Math.sin(i*0.29)*0.18,0] as const,
  fov:35+Math.sin(i*0.31)*1.2,
  move:'orbit' as const,
}));

/** Bounded 10-second 540x960 pipeline check: procedural movement, camera rail, and timed captions. */
export function MotionSmoke() {
  const f=useCurrentFrame();
  const mood: SPose['mood']=f<75?'neutral':f<165?'worried':'sleepy';
  const x=-0.9+1.8*Math.min(1,Math.max(0,f/299));
  const y=0.05*Math.sin(f/10);
  return <AbsoluteFill>
    <PaintedStage set="room" post={false}
      cameraKeys={CAMERA_KEYS}
      hero={{x,y,mood,pose:{talk:f<150?0.2:0.05},name:'Milo'}} />
    <TimedCaptions timings={TEST_CAPTIONS}/>
  </AbsoluteFill>;
}
