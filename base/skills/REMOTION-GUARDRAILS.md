# Remotion and Three.js guardrails

Official Remotion agent skills: <https://www.remotion.dev/docs/ai/skills> and <https://github.com/remotion-dev/skills>. This project pins its dependency set and uses the official guidance for composition sizing, timing, sequencing, rendering and captions.

Hard rules for this base:

1. All authored animation is a pure function of `useCurrentFrame()` and immutable input data. No `requestAnimationFrame`, delta-time, or authored `useFrame` callbacks.
2. Use `ThreeCanvas` from `@remotion/three` for 3D. Place each scene/shot in `<Sequence layout="none">` inside that canvas; keep DOM captions and labels in explicit 9:16 safe areas.
3. Keep browser and audio tools local/reproducible: pinned `@sparticuz/chromium` (SwiftShader `swangle`) and pinned `imageio-ffmpeg`; no external fonts/assets at render time.
4. Keep the complete dependency graph in `package-lock.json`; use `npm ci` for replay. `@react-three/postprocessing` must remain exactly **3.0.4** because later builds in this project family can blank Remotion frames.
5. Before full render: typecheck, render stills for every shot, visually inspect them, run half-scale draft/contact sheet, then audio mastering and frame/loudness QA.
6. Render jobs use concurrency 1 in the CPU-only sandbox. Save outputs under ignored `out/`/`qa/`; do not publish/upload unless the user separately authorizes it.

To install official Agent Skills into an agent workspace, use the documented command `npx remotion skills add` or `npx skills add remotion-dev/skills`; source documentation is not vendored here.
