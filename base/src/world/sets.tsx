import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {handPaintedTexture, inflateAlongNormals, outlineMaterial, painterlyMaterial} from '../engine/shaders';

export type SetName = 'room' | 'outdoors' | 'town';

function InkSolid({geometry, color, seed, position, scale = [1, 1, 1], textureColor}: {
  geometry: THREE.BufferGeometry; color: string; seed: number; position: [number, number, number];
  scale?: [number, number, number]; textureColor?: string;
}) {
  const map = useMemo(() => handPaintedTexture(seed, '#fff5df'), [seed]);
  const material = useMemo(() => painterlyMaterial(color, map), [color, map]);
  const shellGeometry = useMemo(() => {
    geometry.computeVertexNormals();
    const clone = geometry.clone();
    const pos = clone.getAttribute('position'); const nor = clone.getAttribute('normal');
    const p = new THREE.Vector3(), n = new THREE.Vector3();
    const inflate = Math.max(0.002, Math.min(0.08, clone.boundingSphere?.radius ? clone.boundingSphere.radius * 0.012 : 0.01));
    for (let i = 0; i < pos.count; i++) { p.fromBufferAttribute(pos, i); n.fromBufferAttribute(nor, i).normalize(); p.addScaledVector(n, inflate); pos.setXYZ(i, p.x, p.y, p.z); }
    pos.needsUpdate = true; clone.computeBoundingSphere(); return clone;
  }, [geometry]);
  const ink = useMemo(() => outlineMaterial('#352532'), []);
  return <group position={position} scale={scale}>
    <mesh geometry={geometry} material={material} castShadow receiveShadow />
    <mesh geometry={shellGeometry} material={ink} renderOrder={2} />
  </group>;
}

function Box({size, color, seed, position, textureColor}: {size: [number, number, number]; color: string; seed: number; position: [number, number, number]; textureColor?: string}) {
  const geometry = useMemo(() => new THREE.BoxGeometry(...size), [size[0], size[1], size[2]]);
  return <InkSolid geometry={geometry} color={color} seed={seed} position={position} textureColor={textureColor} />;
}

function Round({radius, color, seed, position, scale = [1, 1, 1]}: {radius: number; color: string; seed: number; position: [number, number, number]; scale?: [number, number, number]}) {
  const geometry = useMemo(() => new THREE.SphereGeometry(radius, 16, 12), [radius]);
  return <InkSolid geometry={geometry} color={color} seed={seed} position={position} scale={scale} />;
}

function Ground({color = '#b8a27c'}: {color?: string}) {
  const map = useMemo(() => handPaintedTexture(201, color, 512), [color]);
  const material = useMemo(() => painterlyMaterial('#fff6dc', map), [map]);
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]} receiveShadow>
    <planeGeometry args={[160, 160, 1, 1]} /><primitive object={material} attach="material" />
  </mesh>;
}

function SoftContact({x, z, width = 2.1}: {x: number; z: number; width?: number}) {
  const map = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const ctx = c.getContext('2d')!; const g = ctx.createRadialGradient(64,64,4,64,64,62);
    g.addColorStop(0,'rgba(57,39,57,0.24)'); g.addColorStop(0.55,'rgba(57,39,57,0.13)'); g.addColorStop(1,'rgba(57,39,57,0)');
    ctx.fillStyle=g;ctx.fillRect(0,0,128,128); const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
  }, []);
  return <mesh rotation={[-Math.PI/2,0,0]} position={[x,0.005,z]} scale={[width,0.8,1]}>
    <planeGeometry args={[1,1]} /><meshBasicMaterial map={map} transparent depthWrite={false} toneMapped={false} />
  </mesh>;
}

function RoomSet() {
  return <group>
    <Ground color="#c3aa83" />
    <Box size={[36,20,0.5]} color="#e4c69a" seed={12} position={[0,10,-7]} />
    <Box size={[36,0.5,20]} color="#9d7358" seed={13} position={[0,0,-1]} />
    <Box size={[0.85,9,0.3]} color="#8b5547" seed={15} position={[-2.4,8,-6.4]} />
    <Box size={[3.2,3.8,0.28]} color="#8ec5cf" seed={17} position={[-2.4,9.4,-6.1]} />
    <Box size={[0.28,4.6,0.4]} color="#986549" seed={18} position={[-2.4,9.5,-5.85]} />
    <Box size={[3.35,0.28,0.4]} color="#986549" seed={19} position={[-2.4,9.5,-5.85]} />
    <Box size={[6.4,0.7,3.4]} color="#8b5547" seed={21} position={[0,0.55,-3.9]} />
    <Box size={[6.0,0.7,3.0]} color="#eee2c5" seed={22} position={[0,1.05,-3.6]} />
    <Box size={[6.6,2.4,0.45]} color="#8b5547" seed={23} position={[0,1.9,-5.45]} />
    <Box size={[1.0,2.2,1.0]} color="#b4754c" seed={24} position={[3.1,5.15,-2.8]} />
    <Round radius={0.42} color="#f4b45e" seed={26} position={[3.1,6.55,-2.8]} scale={[0.75,1,0.75]} />
    <mesh position={[3.1,6.55,-2.8]}><sphereGeometry args={[0.33,12,10]} /><meshStandardMaterial color="#ffd483" emissive="#ff9e42" emissiveIntensity={1.2} roughness={0.7} /></mesh>
    <Box size={[0.7,0.16,0.7]} color="#84533f" seed={27} position={[3.1,7.3,-2.8]} />
    {/* Readable bedroom dressing kept close to the camera-safe center; every prop uses InkSolid. */}
    <Box size={[1.9,2.6,0.18]} color="#ba765d" seed={28} position={[3.0,8.6,-6.25]} />
    <Box size={[1.55,2.15,0.12]} color="#f0d8ad" seed={29} position={[3.0,8.6,-6.08]} />
    <Box size={[1.0,0.13,0.06]} color="#7a98a0" seed={42} position={[3.0,9.15,-5.98]} />
    <Box size={[0.14,0.95,0.06]} color="#d18b64" seed={43} position={[2.62,8.55,-5.98]} />
    <Box size={[0.14,0.72,0.06]} color="#75906a" seed={44} position={[3.38,8.43,-5.98]} />
    <Round radius={0.65} color="#382630" seed={45} position={[1.05,8.6,-6.1]} />
    <Round radius={0.54} color="#f4dfb6" seed={46} position={[1.05,8.6,-5.98]} />
    <Box size={[0.06,0.34,0.05]} color="#382630" seed={47} position={[1.05,8.71,-5.84]} />
    <Box size={[0.26,0.06,0.05]} color="#382630" seed={48} position={[1.15,8.6,-5.84]} />
    <Round radius={0.06} color="#e08b5e" seed={49} position={[1.05,8.6,-5.80]} />
    <Box size={[1.0,1.2,1.0]} color="#997052" seed={30} position={[3.0,3.45,-1.8]} />
    <Box size={[1.05,0.18,1.05]} color="#815642" seed={31} position={[3.0,4.05,-1.8]} />
    <Box size={[0.72,0.13,0.54]} color="#e9d6af" seed={32} position={[2.6,4.21,-1.7]} />
    <Box size={[0.78,0.10,0.56]} color="#9f5e4d" seed={36} position={[2.6,4.33,-1.7]} />
    <Box size={[0.34,0.08,0.62]} color="#312b3b" seed={37} position={[3.4,4.21,-1.7]} />
    <Box size={[5.4,0.10,3.8]} color="#bb7d63" seed={38} position={[0,0.04,0.9]} />
    <Box size={[0.9,0.08,0.7]} color="#77906b" seed={39} position={[-2.5,0.06,-1.3]} />
    <Round radius={0.5} color="#5f8a65" seed={40} position={[-2.5,0.72,-1.3]} scale={[0.72,1.1,0.72]} />
    <Box size={[0.18,1.9,0.18]} color="#7c503d" seed={41} position={[-2.6,1.5,-1.2]} />
    <SoftContact x={0} z={-3.0} width={4.8} />
  </group>;
}

function Tree({x, z, height = 7, seed = 40, scale = [1,1,1]}: {x: number; z: number; height?: number; seed?: number; scale?: [number,number,number]}) {
  return <group position={[x,0,z]} scale={scale}>
    <Box size={[0.65,height*0.55,0.65]} color="#8b573c" seed={seed} position={[0,height*0.28,0]} />
    <Round radius={height*0.34} color="#54865a" seed={seed+1} position={[0,height*0.68,0]} scale={[1.15,0.82,0.85]} />
    <Round radius={height*0.27} color="#6c9a5b" seed={seed+2} position={[-0.8,height*0.57,0.1]} scale={[1,0.83,0.9]} />
    <Round radius={height*0.25} color="#b1a45f" seed={seed+3} position={[0.8,height*0.53,-0.1]} scale={[0.95,0.8,0.85]} />
  </group>;
}

function SkyBackdrop() {
  const texture=useMemo(()=>{
    const canvas=document.createElement('canvas');canvas.width=16;canvas.height=256;
    const ctx=canvas.getContext('2d')!;const g=ctx.createLinearGradient(0,0,0,256);
    g.addColorStop(0,'#7895bb');g.addColorStop(0.42,'#a8b7bb');g.addColorStop(0.76,'#e8bd8e');g.addColorStop(1,'#f4d7a8');
    ctx.fillStyle=g;ctx.fillRect(0,0,16,256);
    const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;return map;
  },[]);
  return <mesh position={[0,14,-30]} renderOrder={-2}>
    <planeGeometry args={[110,58]} /><meshBasicMaterial map={texture} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
  </mesh>;
}

function OutdoorsSet() {
  return <group>
    <SkyBackdrop />
    <Ground color="#75915c" />
    <Box size={[42,0.25,18]} color="#bd9a6c" seed={33} position={[0,0.02,-1]} />
    <Round radius={1.35} color="#83a36a" seed={34} position={[-2.05,1.2,-5]} scale={[1.2,0.72,0.8]} />
    <Round radius={1.35} color="#718e60" seed={35} position={[2.05,1.35,-7]} scale={[1.2,0.72,0.8]} />
    <Tree x={-2.3} z={-8} height={6.5} seed={51} scale={[0.45,0.78,0.75]} />
    <Tree x={2.3} z={-8} height={6.5} seed={61} scale={[0.45,0.78,0.75]} />
    <Round radius={2.0} color="#e8bd63" seed={80} position={[-4.4,12,-22]} scale={[1,1,0.2]} />
    <Round radius={0.85} color="#fff0d0" seed={81} position={[-2.4,12.9,-23]} scale={[1.4,0.45,0.35]} />
    <Round radius={0.76} color="#fff0d0" seed={84} position={[-1.3,12.85,-23]} scale={[1.2,0.55,0.35]} />
    <Round radius={0.88} color="#fff0d0" seed={85} position={[3.3,11.8,-24]} scale={[1.5,0.48,0.35]} />
    <Round radius={0.72} color="#fff0d0" seed={86} position={[4.4,11.85,-24]} scale={[1.1,0.55,0.35]} />
    <Box size={[0.28,4.2,0.28]} color="#6a5963" seed={82} position={[3.55,2.1,-1]} />
    <Round radius={0.55} color="#f2bd59" seed={83} position={[3.55,4.35,-1]} scale={[0.5,1.1,0.5]} />
  </group>;
}

function House({x, z, color, seed}: {x: number; z: number; color: string; seed: number}) {
  const roofGeometry = useMemo(() => new THREE.ConeGeometry(3.9, 2.3, 4), []);
  return <group position={[x,0,z]}>
    <Box size={[5.2,8,4]} color={color} seed={seed} position={[0,4,-2]} />
    <InkSolid geometry={roofGeometry} color="#854b43" seed={seed+30} position={[0,8.3,-2]} />
    {[-1.5,0,1.5].map((wx,i)=><group key={i}>
      <Box size={[0.85,1.35,0.16]} color="#83b9c1" seed={seed+i+1} position={[wx,5.5,0.12]} />
      <Box size={[0.11,1.55,0.23]} color="#986950" seed={seed+i+4} position={[wx,5.5,0.27]} />
      <Box size={[1.03,0.12,0.23]} color="#986950" seed={seed+i+8} position={[wx,5.5,0.27]} />
    </group>)}
    <Box size={[1.15,2.4,0.18]} color="#795043" seed={seed+15} position={[0,1.2,0.12]} />
  </group>;
}

function TownSet() {
  return <group>
    <Ground color="#aa906a" />
    <Box size={[9,0.22,45]} color="#b29372" seed={91} position={[0,0,-1]} />
    <House x={-8.2} z={-2} color="#d79c70" seed={100} />
    <House x={8.2} z={-6} color="#d9c094" seed={120} />
    <House x={-8.2} z={-12} color="#cf876b" seed={140} />
    <House x={8.2} z={-17} color="#d9b66e" seed={160} />
    <Tree x={-12.4} z={2} height={5.7} seed={190} />
    <Tree x={12.5} z={-4} height={6.6} seed={205} />
    <Box size={[0.24,4.7,0.24]} color="#665566" seed={215} position={[3.7,2.35,-8]} />
    <Round radius={0.53} color="#f0b45d" seed={216} position={[3.7,4.9,-8]} scale={[0.55,1,0.55]} />
  </group>;
}

export function RedressableSet({set}: {set: SetName}) {
  return <group>
    {set === 'room' ? <RoomSet /> : set === 'outdoors' ? <OutdoorsSet /> : <TownSet />}
  </group>;
}

export function PaintedLighting() {
  const {scene}=useThree();
  const warmEnvironment=useMemo(()=>{
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
    const ctx=canvas.getContext('2d')!;const g=ctx.createLinearGradient(0,0,0,256);
    g.addColorStop(0,'#675d83');g.addColorStop(0.36,'#e7a673');g.addColorStop(0.62,'#ffd298');g.addColorStop(1,'#6085a2');
    ctx.fillStyle=g;ctx.fillRect(0,0,512,256);
    const tex=new THREE.CanvasTexture(canvas);tex.mapping=THREE.EquirectangularReflectionMapping;tex.colorSpace=THREE.SRGBColorSpace;tex.needsUpdate=true;return tex;
  },[]);
  useEffect(()=>{scene.environment=warmEnvironment;scene.environmentIntensity=0.24;return()=>{if(scene.environment===warmEnvironment)scene.environment=null;};},[scene,warmEnvironment]);
  return <>
    <color attach="background" args={['#f0c89b']} />
    <fog attach="fog" args={['#e4c7a5', 34, 82]} />
    <hemisphereLight args={['#87aef2', '#6b78aa', 1.48]} />
    <directionalLight position={[-12, 18, 13]} color="#ff8954" intensity={2.75} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
  </>;
}
