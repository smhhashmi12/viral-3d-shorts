import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {CAMERA_PRESETS, cameraAt, type CameraKey} from './camera';
import {PainterlyPost} from './post';
import {Hero3D, type Hero3DProps} from '../rig/stickman3d';
import {PaintedLighting, RedressableSet, type SetName} from '../world/sets';

function CameraRig({set, keys = []}: {set: SetName; keys?: CameraKey[]}) {
  const frame = useCurrentFrame();
  const {camera} = useThree();
  const preset = CAMERA_PRESETS[set];
  const pose = cameraAt(frame, keys, preset);
  camera.position.set(...pose.position);
  camera.lookAt(...pose.target);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = pose.fov;
    camera.near = 0.1;
    camera.far = 90;
    camera.updateProjectionMatrix();
  }
  return null;
}

export type StageProps = {set: SetName; hero?: Omit<Hero3DProps, 'frame'>; cameraKeys?: CameraKey[]; post?: boolean; children?: React.ReactNode};
function Stage3D({set, hero, cameraKeys, post = true, children}: StageProps) {
  const frame = useCurrentFrame();
  return <>
    <CameraRig set={set} keys={cameraKeys} />
    <PaintedLighting />
    <RedressableSet set={set} />
    {hero && <Hero3D {...hero} frame={frame} />}
    {children}
    {post && <PainterlyPost />}
  </>;
}

export function PaintedStage({set, hero, cameraKeys, post = true, children}: StageProps) {
  return <AbsoluteFill style={{background:'#ead2ae'}}>
    <ThreeCanvas width={1080} height={1920} dpr={1} shadows camera={{position:[0,7.2,28],fov:36,near:0.1,far:90}} gl={{antialias:false,stencil:false,powerPreference:'high-performance',toneMapping:THREE.ACESFilmicToneMapping}}>
      <Sequence from={0} layout="none">
        <Stage3D set={set} hero={hero} cameraKeys={cameraKeys} post={post}>{children}</Stage3D>
      </Sequence>
    </ThreeCanvas>
  </AbsoluteFill>;
}
