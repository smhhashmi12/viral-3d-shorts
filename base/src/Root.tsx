import React from 'react';
import {Composition} from 'remotion';
import {PainterlySmoke, SMOKE_FRAMES} from './PainterlySmoke';
import {BridgeShort, BRIDGE_FRAMES} from './examples/bridge/Bridge';
import {WebGLSmoke} from './WebGLSmoke';
import {MiloTurnaroundSheet, MiloExpressionSheet, BrainTurnaroundSheet, BrainExpressionSheet} from './cast/CharacterSheets';

export const RemotionRoot = () => <>
  <Composition id="WebGLSmoke" component={WebGLSmoke} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="MiloTurnaroundSheet" component={MiloTurnaroundSheet} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="MiloExpressionSheet" component={MiloExpressionSheet} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="BrainTurnaroundSheet" component={BrainTurnaroundSheet} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="BrainExpressionSheet" component={BrainExpressionSheet} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="PainterlySmoke" component={PainterlySmoke} durationInFrames={SMOKE_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="BridgeSkillExample" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
</>;
