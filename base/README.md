# Strengthened painterly Remotion base

A reusable local Remotion + Three.js project for the **What Happens Inside You?** series. The base is built before any Pilot 4 shots. It combines the `cartoon-3d-short` workflow and self-contained bridge example smoke scene with a procedural painterly world, an IK stickman adapted from the MIT Stickman Shorts Kit, and the existing Code Engine B2 audio/timing pipeline. It does not contain any upstream private reference frames or style-board imagery.

## Verified runtime pins

- Node **22.22.3** in the sandbox (`engines.node >=22`)
- Remotion **4.0.548** (`remotion`, `@remotion/cli`, `@remotion/renderer`, `@remotion/three`, `@remotion/player`)
- Three **0.175.0 / r175**
- `@react-three/fiber` **9.4.0**, `@react-three/drei` **10.7.7**
- `@react-three/postprocessing` **3.0.4** (intentionally exact; do not float to 3.0.5+)
- `postprocessing` **6.39.6**: the first lockfile-compatible patch with Three r175's peer range
- `@sparticuz/chromium` **158.0.0**, Remotion GL **swangle** (SwiftShader through ANGLE)
- Python **3.11.2**; `imageio-ffmpeg==0.6.0`, FFmpeg **7.0.2** from the Python package
- Full JS graph pinned by `package.json` and `package-lock.json`; Python pins in `requirements.txt`

The sandbox has no system ffmpeg and cannot reach Chrome for Testing or Google Fonts. The base avoids those paths: local Chromium is packaged via npm, Inter is bundled from npm, and FFmpeg is supplied through `imageio-ffmpeg`.

## Install and render

```bash
cd base
npm ci
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
npm run typecheck
npm run compositions
npm run still              # PainterlySmoke, 1080x1920, frame 0
# Fast per-shot inspection (frames chosen from each bridge shot, 270x480 output):
node tools/render-stills.mjs BridgeSkillExample 60,206,363,489,588,733,905,1060,1173,1257,1357,1515,1677,1799,1944 out/bridge-stills 0.25
npm run smoke:skill        # MotionSmoke, bounded 10-second / 300-frame / 540x960
npm run pilot4:stills      # Pilot 4 storyboard stills at quarter scale
```

The Remotion wrapper unpacks the Chromium package's AL2023 libraries and configures SwiftShader. `remotion.config.ts` pins the context-creating GL backend to `swangle`; plain `angle` failed to create a WebGL context in this sandbox.

## Reusable modules

- `src/rig/stickman3d.tsx`: Three.js mesh adaptation over upstream `solveStick()`, 2-bone limbs, planted distance-driven gait, cap/curl ID, face moods, spherical hands, non-fingered limbs, and a baked contact blob.
- `src/core/`, `src/stickkit/`: upstream rig and motion core, MIT; no generated reference images.
- `src/engine/shaders.ts`: nearest 3-band toon ramp, seeded paper maps, cool shadow support, BackSide normal-inflated ink shells, warm Fresnel rim/hard highlight, and deterministic edge perturbation.
- `src/engine/post.tsx`: postprocessing 3.0.4 composer, subtle Kuwahara oil pass, emissive-threshold bloom, focus/tilt shift, low grain, vignette, and warm grade.
- `src/engine/camera.ts`: frame-pure push/orbit/whip/settle interpolation and clip guard.
- `src/engine/captions.tsx`: one-word caption component; timings are consumed from `words.json`.
- `src/world/sets.tsx`: procedural room, outdoors, and street/town redressable sets, hand-painted CanvasTextures, warm procedural equirectangular environment, one warm directional key and one cool hemisphere fill.
- `src/cast/`: named Milo/BrainBuddy cast with generated turnaround and expression-sheet compositions.
- `audio/`: procedural score/SFX kit and B2-derived audio build/word-alignment scripts.
- `tools/`: shot stills, every-12th-frame contact sheet, frame scan for black/white/frozen/jump conditions, and LUFS/true-peak report.
- `review-board/`: numeric style/check criteria and a preference/lesson log.
- `src/examples/bridge/`: smoke-test copy of the skill's example composition. Optional GLBs were deliberately omitted; procedural set meshes remain. No private reference pack is bundled.

## Determinism and review

All authored scene changes are derived from the Remotion frame or static inputs; the project has no `useFrame` or `requestAnimationFrame` animation code. Each 3D shot is mounted in a `<Sequence layout="none">` inside `<ThreeCanvas>`. Render every storyboard still before draft; save contact sheets and automated evidence under ignored `out/` and `qa/` paths. Automated checks cannot confirm scientific accuracy, subjective sound balance, or mobile app playback; human review remains required.

## Render evidence and limits

The 15-shot BridgeSkillExample quarter-scale still review is recorded in `review-board/BRIDGE-SMOKE-CRITIC.md`. The 10-second MotionSmoke encoded successfully once, but whole-frame QA found extended near-static spans; a numeric camera/motion fix was attempted and its rerender stopped after a Chromium `target-closed` crash. The current honest status is **review-required**, not pass; see `review-board/MOTION-SMOKE.md` and its frame-QA JSON. The Pilot 4 storyboard stills/critic pass were for superseded script v2; the current 145-word v3 has no new still review or completed draft. A Lambda package is in npm, but this sandbox has no AWS CLI/configuration/credentials; see `RENDER-ROUTE.md` before choosing a final route.

Official Remotion agent guardrails are linked in `skills/REMOTION-GUARDRAILS.md`. Provenance and MIT licence attribution are in `SOURCES.md`.
