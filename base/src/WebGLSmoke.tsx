import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
export function WebGLSmoke(){return <AbsoluteFill><ThreeCanvas width={1080} height={1920} camera={{position:[0,0,4],fov:40,near:0.1,far:20}} gl={{antialias:false}}><Sequence from={0} layout="none"><mesh><boxGeometry args={[1,1,1]}/><meshBasicMaterial color="#e05a38"/></mesh></Sequence></ThreeCanvas></AbsoluteFill>;}
