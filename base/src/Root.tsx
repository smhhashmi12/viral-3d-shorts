import React from 'react';
import {Composition} from 'remotion';
import {PainterlySmoke, SMOKE_FRAMES} from './PainterlySmoke';
import {MotionSmoke, MOTION_SMOKE_FRAMES} from './MotionSmoke';
import {BridgeShort, BRIDGE_FRAMES} from './examples/bridge/Bridge';
import {WebGLSmoke} from './WebGLSmoke';
import {MiloTurnaroundSheet, MiloExpressionSheet, BrainTurnaroundSheet, BrainExpressionSheet} from './cast/CharacterSheets';
import {Pilot04Sleep, PILOT04_FRAMES} from './pilot4/Pilot04Sleep';

export const RemotionRoot = () => <>
  <Composition id="WebGLSmoke" component={WebGLSmoke} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="MiloTurnaroundSheet" component={MiloTurnaroundSheet} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="MiloExpressionSheet" component={MiloExpressionSheet} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="BrainTurnaroundSheet" component={BrainTurnaroundSheet} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="BrainExpressionSheet" component={BrainExpressionSheet} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="PainterlySmoke" component={PainterlySmoke} durationInFrames={SMOKE_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="MotionSmoke" component={MotionSmoke} durationInFrames={MOTION_SMOKE_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="BridgeSkillExample" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Pilot04Sleep" component={Pilot04Sleep} durationInFrames={PILOT04_FRAMES} fps={30} width={1080} height={1920} />
</>;
