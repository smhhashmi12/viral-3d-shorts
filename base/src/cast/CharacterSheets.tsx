import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Hero3D} from '../rig/stickman3d';
import {BrainBuddy} from './BrainBuddy';
import {PaintedLighting} from '../world/sets';

const X=[-4.25,-1.42,1.42,4.25];
function Headers({title,labels}:{title:string;labels:string[]}) {
  return <AbsoluteFill style={{pointerEvents:'none'}}>
    <div style={{position:'absolute',top:34,width:'100%',textAlign:'center',font:'800 42px Inter,Arial',color:'#352532'}}>{title}</div>
    <div style={{position:'absolute',top:128,left:'5%',right:'5%',display:'flex',justifyContent:'space-around',color:'#352532',font:'800 23px Inter,Arial'}}>{labels.map((x)=><span key={x} style={{background:'rgba(255,248,232,.78)',padding:'8px 14px',borderRadius:20}}>{x}</span>)}</div>
    <div style={{position:'absolute',bottom:70,width:'100%',textAlign:'center',font:'700 28px Inter,Arial',color:'#352532'}}>1080 × 1920 · house cast reference</div>
  </AbsoluteFill>;
}
export function MiloTurnaroundSheet(){return <AbsoluteFill style={{background:'#f1dfbf'}}>
  <ThreeCanvas width={1080} height={1920} dpr={1} camera={{position:[0,5.5,34],fov:38,near:0.1,far:80}} gl={{antialias:false}}>
    <Sequence from={0} layout="none">
      <PaintedLighting />
      {X.map((x,i)=><Hero3D key={i} frame={0} x={x} y={-1.9} name="Milo" rotationY={[0,Math.PI/4,Math.PI/2,Math.PI][i]} mood="neutral"/>)}
    </Sequence>
  </ThreeCanvas>
  <Headers title="MILO · TURNAROUND" labels={['FRONT','3/4','PROFILE','BACK']}/>
</AbsoluteFill>;}
export function MiloExpressionSheet(){return <AbsoluteFill style={{background:'#f1dfbf'}}>
  <ThreeCanvas width={1080} height={1920} dpr={1} camera={{position:[0,5.5,34],fov:38,near:0.1,far:80}} gl={{antialias:false}}>
    <Sequence from={0} layout="none">
      <PaintedLighting />
      {(['neutral','sleepy','worried','shocked'] as const).map((mood,i)=><Hero3D key={mood} frame={0} x={X[i]} y={-1.9} name="Milo" mood={mood}/ >)}
    </Sequence>
  </ThreeCanvas>
  <Headers title="MILO · EXPRESSIONS" labels={['NEUTRAL','SLEEPY','WORRIED','STARTLED']}/>
</AbsoluteFill>;}
export function BrainTurnaroundSheet(){return <AbsoluteFill style={{background:'#f1dfbf'}}>
  <ThreeCanvas width={1080} height={1920} dpr={1} camera={{position:[0,5.4,30],fov:38,near:0.1,far:80}} gl={{antialias:false}}>
    <Sequence from={0} layout="none">
      <PaintedLighting />
      {X.map((x,i)=><BrainBuddy key={i} x={x} y={4.5} z={-1} scale={0.9} rotationY={[0,Math.PI/4,Math.PI/2,Math.PI][i]}/>)}
    </Sequence>
  </ThreeCanvas>
  <Headers title="BRAINBUDDY · TURNAROUND" labels={['FRONT','3/4','PROFILE','BACK']}/>
</AbsoluteFill>;}
export function BrainExpressionSheet(){return <AbsoluteFill style={{background:'#f1dfbf'}}>
  <ThreeCanvas width={1080} height={1920} dpr={1} camera={{position:[0,5.4,30],fov:38,near:0.1,far:80}} gl={{antialias:false}}>
    <Sequence from={0} layout="none">
      <PaintedLighting />
      {(['neutral','sleepy','worried','bright'] as const).map((mood,i)=><BrainBuddy key={mood} x={X[i]} y={4.5} z={-1} scale={0.9} mood={mood}/>)}
    </Sequence>
  </ThreeCanvas>
  <Headers title="BRAINBUDDY · EXPRESSIONS" labels={['NEUTRAL','SLEEPY','WORRIED','BRIGHT']}/>
</AbsoluteFill>;}
