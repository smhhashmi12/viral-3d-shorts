# Skill and engine review

## Actually used

- **VUXXE Cartoon-3D-Short**: reviewed `SKILL.md`, the style bible and bridge templates. Adapted its 600×1000 Canvas2D/Pen character-card pattern, ink-colored outlines, card and two-tone shader code, painted procedural textures, warm/cool lighting and smootherstep camera grammar. `shade.ts`, `cardshade.ts`, `ink.ts`, `grade.ts` and `lensblur.ts` derive from the MIT-licensed template; its notice is in `LICENSES/`. The character, room, anatomy, text and animation are new.
- **CloudAI-X threejs-skills**: reviewed Three.js lighting, materials, scene fundamentals and React Three Fiber guidance for the actual 3D world and its lights, materials and billboards.
- **Official Remotion skills**: reviewed creation, markup, captions and rendering guidance; used frame-driven React overlays, a registered composition, `staticFile`, `@remotion/media`, a Player preview and the Remotion renderer.
- **Engine**: Remotion 4 + React Three Fiber + Three.js 0.186 with a real 3D scene. No Framer Motion or diagram-only fallback.

## Explicit departures

- The user's 1080×1920, 30–45 second and large-caption requirements override the skill's longer 2K/no-caption defaults. The narration is an Arena-selected English voice rather than the skill's Chatterbox/Mark default.
- The original-only request overrides Polyfork/model-kit defaults: room geometry and texture art are procedural; no downloaded character or stock model is used.
- No hardware GPU was available, so packaged Chromium/SwiftShader rendered the frames. Remotion's normal browser download was not reachable in this environment.
- The skill's post-processing composer was tested but made the first frame black under this headless setup, including with an empty composer. The delivered build renders the 3D scene directly; inked characters, painted textures, lighting and the two-tone material carry the look. Bloom, depth-of-field, grade and the world-wide ink post-pass are **not** claimed as applied.
- Caption word timings are weighted estimates fitted to the generated voice clips, not forced-aligned transcription. Human review is needed for exact alignment and phone readability.

## Still needs a human

Listen on headphones and a phone speaker, review caption timing and safe areas in the target platform, and confirm the medical/editorial presentation before publication. Automated signal checks are not a listening test.
