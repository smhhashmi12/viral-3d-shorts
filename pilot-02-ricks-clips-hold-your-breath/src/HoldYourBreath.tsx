// "Hold Your Breath" — Pilot 02, Rick's Clips style rebuild.
// One three.js world (world.ts) posed per frame from story.ts: a painterly 3D room
// (hand-painted Canvas2D textures + two-tone shading, VUXXE Cartoon-3D-Short skill)
// with a 2D stickman hero and his body cutaway as lit billboards. The camera pushes
// into the chest to enter the cutaway and pulls back out to the room — one world.
//
// Note: @react-three/postprocessing's EffectComposer renders black on the first
// frame in this headless SwiftShader environment (verified with an empty composer),
// so the painterly look is carried by the textures, two-tone shading and lighting
// instead of a post chain. Ink outlines live on the character cards (canvas-drawn).
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { World } from "./lib/world";
import { TOTAL } from "./lib/story";
import { Captions } from "./components/Captions";
import { Hud } from "./components/Hud";

export const HOLD_YOUR_BREATH_FRAMES = TOTAL;

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new World(), []);
  const cam = camera as THREE.PerspectiveCamera;
  world.update(f, cam, scene);
  return <primitive object={world.root} dispose={null} />;
};

export const HoldYourBreath: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#2a0e14", overflow: "hidden" }}>
      <ThreeCanvas width={1080} height={1920} shadows={{ enabled: true, type: THREE.PCFShadowMap }}
        gl={{ antialias: true, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
        camera={{ fov: 42, near: 0.1, far: 60 }}>
        <Inner />
      </ThreeCanvas>
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <Hud />
        <Captions />
      </AbsoluteFill>
      <Audio src={staticFile("audio/mix.wav")} />
    </AbsoluteFill>
  );
};
