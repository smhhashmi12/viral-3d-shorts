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
    const inflate = Math.max(0.002, Math.min(0.04, clone.boundingSphere?.radius ? clone.boundingSphere.radius * 0.006 : 0.01));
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
    <Box size={[1.2,9,0.3]} color="#8b5547" seed={15} position={[-10,8,-6.4]} />
    <Box size={[5.4,4.4,0.28]} color="#8ec5cf" seed={17} position={[-10,9.4,-6.1]} />
    <Box size={[0.28,4.6,0.4]} color="#986549" seed={18} position={[-10,9.5,-5.85]} />
    <Box size={[5.6,0.28,0.4]} color="#986549" seed={19} position={[-10,9.5,-5.85]} />
    <Box size={[6.4,0.7,3.4]} color="#8b5547" seed={21} position={[0,0.55,-3.9]} />
    <Box size={[6.0,0.7,3.0]} color="#eee2c5" seed={22} position={[0,1.05,-3.6]} />
    <Box size={[6.6,2.4,0.45]} color="#8b5547" seed={23} position={[0,1.9,-5.45]} />
    <Box size={[1.0,2.2,1.0]} color="#b4754c" seed={24} position={[5.2,1.1,-2.8]} />
    <Round radius={0.42} color="#f4b45e" seed={26} position={[5.2,2.5,-2.8]} scale={[0.75,1,0.75]} />
    <mesh position={[5.2,2.5,-2.8]}><sphereGeometry args={[0.33,12,10]} /><meshStandardMaterial color="#ffd483" emissive="#ff9e42" emissiveIntensity={1.2} roughness={0.7} /></mesh>
    <Box size={[0.7,0.16,0.7]} color="#84533f" seed={27} position={[5.2,3.25,-2.8]} />
    <SoftContact x={0} z={-3.0} width={4.8} />
  </group>;
}

function Tree({x, z, height = 7, seed = 40}: {x: number; z: number; height?: number; seed?: number}) {
  return <group position={[x,0,z]}>
    <Box size={[0.65,height*0.55,0.65]} color="#8b573c" seed={seed} position={[0,height*0.28,0]} />
    <Round radius={height*0.34} color="#54865a" seed={seed+1} position={[0,height*0.68,0]} scale={[1.15,0.82,0.85]} />
    <Round radius={height*0.27} color="#6c9a5b" seed={seed+2} position={[-0.8,height*0.57,0.1]} scale={[1,0.83,0.9]} />
    <Round radius={height*0.25} color="#b1a45f" seed={seed+3} position={[0.8,height*0.53,-0.1]} scale={[0.95,0.8,0.85]} />
  </group>;
}

function OutdoorsSet() {
  return <group>
    <Ground color="#75915c" />
    <Box size={[42,0.25,18]} color="#bd9a6c" seed={33} position={[0,0.02,-1]} />
    <Round radius={5.6} color="#83a36a" seed={34} position={[-13,1.2,-5]} scale={[1.45,0.7,1]} />
    <Round radius={6.4} color="#718e60" seed={35} position={[14,1.4,-7]} scale={[1.7,0.7,1]} />
    <Tree x={-7.5} z={-3.4} height={8.6} seed={51} />
    <Tree x={8} z={-5} height={9.5} seed={61} />
    <Tree x={12} z={2} height={6.2} seed={71} />
    <Box size={[0.28,4.2,0.28]} color="#6a5963" seed={82} position={[3,2.1,-1]} />
    <Round radius={0.55} color="#f2bd59" seed={83} position={[3,4.35,-1]} scale={[0.5,1.1,0.5]} />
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
