import React, {useMemo} from 'react';
import * as THREE from 'three';
import {POSE, solveStick, type SPose} from '../stickkit/stick';
import {blink} from '../core/motion';
import {handPaintedTexture, inflateAlongNormals, outlineMaterial, painterlyMaterial} from '../engine/shaders';

type Pt = {x: number; y: number};
const SCALE = 0.01;
const H = 10; // 1,000 design px: head diameter is 20% of the figure height.
const INK = '#352532';
const BLUE = '#397f9b';
const SKIN = '#f4d7b2';
const HAT = '#bd593d';

function localPoint(p: Pt, originX: number, z = 0.08): [number, number, number] {
  return [(p.x - originX) * SCALE, -p.y * SCALE, z];
}

function OutlinedMesh({geometry, material, position, scale, castShadow = true}: {
  geometry: THREE.BufferGeometry; material: THREE.Material; position: [number, number, number];
  scale?: [number, number, number]; castShadow?: boolean;
}) {
  const shell = useMemo(() => inflateAlongNormals(geometry, 0.035), [geometry]);
  const ink = useMemo(() => outlineMaterial(INK), []);
  return <group position={position} scale={scale}>
    <mesh geometry={geometry} material={material} castShadow={castShadow} receiveShadow />
    <mesh geometry={shell} material={ink} renderOrder={1} castShadow={false} />
  </group>;
}

function Bone({a, b, width, color, z = 0.08}: {a: Pt; b: Pt; width: number; color: string; z?: number}) {
  const start = new THREE.Vector3(...localPoint(a, 0, z));
  const end = new THREE.Vector3(...localPoint(b, 0, z));
  const delta = end.clone().sub(start);
  const length = Math.max(0.001, delta.length());
  const position: [number, number, number] = [start.x + delta.x / 2, start.y + delta.y / 2, start.z];
  const rotation = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
  const geometry = useMemo(() => new THREE.CapsuleGeometry(width, Math.max(0.001, length - width * 2), 3, 8), [width, length]);
  const material = useMemo(() => {
    const m=painterlyMaterial(color,handPaintedTexture(15,'#fff5df'));
    if(color===BLUE){m.emissive=new THREE.Color('#1d4c72');m.emissiveIntensity=0.42;}
    return m;
  }, [color]);
  return <group position={position} quaternion={rotation}>
    <OutlinedMesh geometry={geometry} material={material} position={[0, 0, 0]} />
  </group>;
}

function Face({radius, mood, mouthOpen = 0, frame}: {radius: number; mood: string; mouthOpen?: number; frame:number}) {
  const eyeMat = useMemo(() => new THREE.MeshBasicMaterial({color: '#211822'}), []);
  const skinZ = radius * 1.045;
  const eyes: [number, number][] = [[-radius * 0.28, radius * 0.08], [radius * 0.28, radius * 0.08]];
  const browRaise = mood === 'shocked' ? radius * 0.17 : mood === 'worried' ? radius * 0.08 : 0;
  const lid=blink(frame,14,84);
  return <group>
    {eyes.map(([x, y], i) => <group key={i} position={[x, y, skinZ + 0.006]}>
      <mesh material={eyeMat} scale={[radius * 0.105, radius * (mood === 'sleepy' ? 0.035 : 0.14) * (1-lid*0.92), 0.018]}><sphereGeometry args={[1, 12, 10]} /></mesh>
      <mesh position={[0, radius * 0.24 + browRaise, 0]} rotation={[0, 0, i === 0 ? -0.12 : 0.12]}>
        <capsuleGeometry args={[radius * 0.025, radius * 0.13, 3, 6]} /><primitive object={eyeMat} attach="material" />
      </mesh>
    </group>)}
    <mesh position={[0, -radius * 0.34, skinZ + 0.012]} scale={[radius * 0.12, radius * Math.max(0.025, 0.045 + mouthOpen * 0.12), 0.018]} material={eyeMat}>
      <sphereGeometry args={[1, 12, 8]} />
    </mesh>
  </group>;
}

function Hat({radius}: {radius: number}) {
  const hat = useMemo(() => painterlyMaterial(HAT, handPaintedTexture(23, '#fff5df')), []);
  const edge = useMemo(() => painterlyMaterial('#7f3b36', handPaintedTexture(29, '#fff5df')), []);
  return <group position={[0, radius * 0.78, radius * 0.54]}>
    <mesh position={[0, radius * 0.25, 0]} scale={[1.1, 0.55, 0.72]} material={hat} castShadow><sphereGeometry args={[radius * 0.72, 16, 12]} /></mesh>
    <mesh position={[0, radius * 0.02, radius * 0.18]} material={edge} rotation={[0.1, 0, 0]} castShadow><cylinderGeometry args={[radius * 0.83, radius * 0.83, radius * 0.12, 16]} /></mesh>
  </group>;
}

export type Hero3DProps = {frame: number; x?: number; y?: number; scale?: number; mood?: SPose['mood']; pose?: SPose; strideDistance?: number; name?: string; rotationY?: number};
function BakedContactAO() {
  const texture=useMemo(()=>{
    const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;const ctx=canvas.getContext('2d')!;
    const g=ctx.createRadialGradient(64,64,5,64,64,62);g.addColorStop(0,'rgba(55,39,67,0.34)');g.addColorStop(0.45,'rgba(80,59,92,0.22)');g.addColorStop(1,'rgba(80,59,92,0)');
    ctx.fillStyle=g;ctx.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;return t;
  },[]);
  return <mesh position={[0,0.012,0]} rotation={[-Math.PI/2,0,0]} scale={[1.45,0.65,1]}>
    <planeGeometry args={[1,1]} /><meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
  </mesh>;
}
/** Three-dimensional billboard stick hero. Rig joints are solved by the upstream Stickman Shorts Kit's pure frame math. */
export function Hero3D({frame, x = 0, y = 0, scale = 1, mood = 'neutral', pose, strideDistance = 0, name = 'Milo', rotationY = 0}: Hero3DProps) {
  const resolvedPose: SPose = {...POSE.stand, ...pose, mood};
  const s = solveStick({x: 0, groundY: 0, h: H / SCALE, facing: 1, dist: strideDistance / SCALE, gait: strideDistance ? 1 : 0, pose: resolvedPose, frame, seed: 14});
  const headRadius = s.L.head * SCALE;
  const headGeometry = useMemo(() => new THREE.SphereGeometry(1, 24, 18), []);
  const headMaterial = useMemo(() => painterlyMaterial(SKIN, handPaintedTexture(31, '#fff5df')), []);
  const torsoGeometry = useMemo(() => new THREE.CapsuleGeometry(0.52, 2.28, 6, 14), []);
  const torsoMaterial = useMemo(() => {
    const m=painterlyMaterial(BLUE,handPaintedTexture(45,'#fff5df'));
    m.emissive=new THREE.Color('#1d4c72');m.emissiveIntensity=0.42;return m;
  }, []);
  const adjustedHead = {x: s.head.x, y: s.neck.y - s.L.head * 1.08};
  const headPosition = localPoint(adjustedHead, 0, 0.18);
  const neck = localPoint(s.neck, 0, 0.08);
  const hip = localPoint(s.hip, 0, 0.08);
  const torsoMid: [number, number, number] = [(neck[0] + hip[0]) / 2, (neck[1] + hip[1]) / 2, 0.1];
  const torsoAxis = new THREE.Vector3(neck[0] - hip[0], neck[1] - hip[1], 0).normalize();
  const torsoQ = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), torsoAxis);
  const limbW = 0.012 * (H / SCALE) * SCALE; // 6% of the 0.2H head diameter.
  const handR = limbW * 0.72;
  const handMaterial = useMemo(() => painterlyMaterial(SKIN, handPaintedTexture(38, '#fff5df')), []);
  const footMaterial = useMemo(() => painterlyMaterial('#473747', handPaintedTexture(39, '#fff5df')), []);
  return <group position={[x, y, 0.15]} scale={scale} rotation={[0, rotationY, 0]} name={name}>
    <BakedContactAO />
    <Bone a={s.hip} b={s.legB.joint} width={limbW * 0.55} color="#397f9b" />
    <Bone a={s.legB.joint} b={s.legB.end} width={limbW * 0.55} color="#397f9b" />
    <Bone a={s.sh} b={s.armB.joint} width={limbW * 0.52} color={BLUE} />
    <Bone a={s.armB.joint} b={s.armB.end} width={limbW * 0.52} color={BLUE} />
    <group position={torsoMid} quaternion={torsoQ}>
      <OutlinedMesh geometry={torsoGeometry} material={torsoMaterial} position={[0, 0, 0]} />
    </group>
    <Bone a={s.hip} b={s.legF.joint} width={limbW * 0.58} color="#397f9b" />
    <Bone a={s.legF.joint} b={s.legF.end} width={limbW * 0.58} color="#397f9b" />
    <Bone a={s.sh} b={s.armF.joint} width={limbW * 0.52} color={BLUE} />
    <Bone a={s.armF.joint} b={s.armF.end} width={limbW * 0.52} color={BLUE} />
    {[s.armF.end, s.armB.end].map((p, i) => <mesh key={i} position={localPoint(p, s.head.x, 0.1)} castShadow>
      <sphereGeometry args={[handR, 12, 10]} /><primitive object={handMaterial} attach="material" />
    </mesh>)}
    {[[s.legF.end, 'front'], [s.legB.end, 'back']].map(([p, key]) => <mesh key={String(key)} position={localPoint(p as Pt, s.head.x, 0.1)} rotation={[0, 0, -0.12]} castShadow>
      <capsuleGeometry args={[limbW * 0.5, limbW * 1.6, 2, 6]} /><primitive object={footMaterial} attach="material" />
    </mesh>)}
    <OutlinedMesh geometry={headGeometry} material={headMaterial} position={headPosition} scale={[headRadius, headRadius, headRadius * 0.34]} />
    <group position={headPosition} scale={[headRadius, headRadius, headRadius * 0.34]}>
      <Face radius={1} mood={mood} mouthOpen={resolvedPose.talk ?? 0} frame={frame} />
      <Hat radius={1} />
      {/* signature warm-brown curl remains visible under the cap */}
      <mesh position={[-0.56, 0.72, 0.95]} scale={[0.15, 0.10, 0.09]}>
        <sphereGeometry args={[1, 10, 8]} /><meshToonMaterial color="#67402e" />
      </mesh>
    </group>
  </group>;
}
