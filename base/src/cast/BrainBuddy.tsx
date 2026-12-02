import React, {useMemo} from 'react';
import * as THREE from 'three';
import {handPaintedTexture, inflateAlongNormals, outlineMaterial, painterlyMaterial} from '../engine/shaders';

export type BrainBuddyProps = {x?: number; y?: number; z?: number; scale?: number; mood?: 'neutral'|'sleepy'|'worried'|'bright'; rotationY?: number};
function BrainLobe({position, scale, seed}: {position:[number,number,number];scale:[number,number,number];seed:number}) {
  const geometry=useMemo(()=>new THREE.SphereGeometry(1,20,16),[]);
  const shell=useMemo(()=>inflateAlongNormals(geometry,0.035),[geometry]);
  const mat=useMemo(()=>painterlyMaterial('#cf7895',handPaintedTexture(seed,'#fff5df')),[seed]);
  const ink=useMemo(()=>outlineMaterial('#352532'),[]);
  return <group position={position} scale={scale}>
    <mesh geometry={geometry} material={mat} castShadow receiveShadow />
    <mesh geometry={shell} material={ink} renderOrder={2} />
  </group>;
}

export function BrainBuddy({x=0,y=4,z=-2,scale=1,mood='neutral',rotationY=0}:BrainBuddyProps) {
  const dark=useMemo(()=>new THREE.MeshBasicMaterial({color:'#352532'}),[]);
  const groove=useMemo(()=>painterlyMaterial('#a95779',handPaintedTexture(304,'#fff5df')) ,[]);
  const mouthScale: [number,number,number]=mood==='sleepy'?[0.10,0.025,0.02]:mood==='worried'?[0.14,0.055,0.02]:[0.12,0.035,0.02];
  return <group position={[x,y,z]} scale={scale} rotation={[0,rotationY,0]}>
    <BrainLobe position={[-0.58,0,0]} scale={[0.78,0.88,0.48]} seed={300}/>
    <BrainLobe position={[0.58,0,0]} scale={[0.78,0.88,0.48]} seed={301}/>
    <BrainLobe position={[0,0.46,-0.04]} scale={[0.56,0.48,0.43]} seed={302}/>
    <mesh position={[0,-1.0,-0.08]} rotation={[0.1,0,0]} material={groove} castShadow><capsuleGeometry args={[0.20,0.58,4,10]}/></mesh>
    {/* Simplified painted sulci; fixed geometry, not a texture copied from a medical illustration. */}
    {[-0.72,-0.3,0.32,0.72].map((px,i)=><mesh key={i} position={[px,0.18,0.47]} rotation={[0,0,(i-1.5)*0.12]} material={groove}>
      <capsuleGeometry args={[0.025,0.34,2,6]}/>
    </mesh>)}
    {[-0.30,0.30].map((eye,i)=><mesh key={i} position={[eye,-0.15,0.51]} material={dark} scale={[0.075,mood==='sleepy'?0.018:0.11,0.025]}><sphereGeometry args={[1,10,8]}/></mesh>)}
    <mesh position={[0,-0.55,0.53]} material={dark} scale={mouthScale}><sphereGeometry args={[1,10,8]}/></mesh>
    {mood==='bright'&&<mesh position={[0,0.75,0.15]}><sphereGeometry args={[0.18,12,8]}/><meshBasicMaterial color="#f4d77a"/></mesh>}
  </group>;
}
