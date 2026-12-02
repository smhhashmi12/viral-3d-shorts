# Requested skill review and application

Reviewed on 2026-12-01 before implementation. Direct pilot requirements (38 s, captions, one scene, original design) override template defaults such as longer duration or no captions.

| Requested guide | What was read | Applied here |
|---|---|---|
| [CloudAI-X/threejs-skills](https://github.com/CloudAI-X/threejs-skills) | README plus fundamentals, lighting, and performance skills targeting Three r186 | Three 0.186.1; explicit perspective camera; SRGB/default renderer; physically lit rough materials; instanced background particles; shared/static tube geometry; no deprecated animation loop in pilot code |
| [VUXXE/cartoon-3d-short](https://github.com/VUXXE/cartoon-3d-short) | SKILL.md and STYLE_BIBLE.md | Original story/character rule, frame 0 poster, warm key + cool shade, one steady narrator, word-timed reactions, deterministic Three + Remotion pipeline, GPU rendering where available, visual still review, and technical QA. Its 55–70 s / no-caption / 2K defaults were replaced by the explicit pilot brief |
| [Remotion Agent Skills](https://www.remotion.dev/docs/agents/skills) and linked `remotion-dev/remotion` skills | Best-practices router, markup, 3D, captions, render docs | `ThreeCanvas` with explicit dimensions and lights; all 3D motion from `useCurrentFrame()`; no `useFrame()`; `@remotion/media` Audio; local fonts; explicit composition ID and full-resolution still review before final render |
| [AustinZ21/cinematic-skills / Shot Director](https://github.com/AustinZ21/cinematic-skills) | Shot Director SKILL, foundations, review, and move guidance | Six-layer shot definition, sealed start/end action for every beat, frame 0 poster, held release moment, no unmotivated move, continuous geography, and a written shot review |
| [JuneYaooo/rea-video](https://github.com/JuneYaooo/rea-video) | REA Video SKILL and layer/verification workflow | No reference video was supplied, so no copied shot breakdown was fabricated. Its layer model was used to document base 3D, overlays/captions, narration, original score/SFX, and evidence/uncertainty separately |
| [soundza/soundkit](https://github.com/soundza/soundkit) | SoundKit README and `soundza-remotion` SKILL | Cue sheet first; one sound per meaningful event; reuse a consistent sound family; hits aligned to animation frames; speech ducking; rendered files need no API key. The final score/SFX are original procedural synthesis rather than downloaded Soundza assets, so the video has no third-party sound-license dependency |
| HeyGen HyperFrames skills | The supplied `heygen/heygen-hyperframes-skills` URL returned “Repository not found.” The current public repo was located at [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes); core SKILL plus vertical, 3D, captions, and motion references were read | Vertical frame-0 hook, phone-readable type, deterministic seeded 3D, meaningful title accents, short blur swaps on one stage, final-line hold, and motion review. HyperFrames is not the render engine |

## Framer Motion decision

**Framer Motion was not used.** The initial Remotion browser download was blocked by the sandbox network allowlist. A locally packaged Chromium and its bundled runtime libraries resolved that infrastructure issue, and Remotion then produced full-resolution Three.js frames and the final MP4. The preview and master therefore share one animation engine.

## Explicit non-goals

- No attempt to reproduce a particular creator's script, character, shots, or thumbnail.
- No ten-video batch, template variations, or alternate pilots.
- No paid media generation, external stock assets, or API keys committed to the repo.
