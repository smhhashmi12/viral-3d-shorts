# What Happens Inside You? — Painterly 3D Style Bible

This is the house style for the strengthened base, measured at 1080×1920 / 30 fps. It is a production specification, not a trace or reuse of anyone else's characters, storyboards, scripts, or shots. The visual study source's reference frames are intentionally excluded from this repository.

## Frame, rhythm, camera

- Canvas: **1080×1920**, 9:16, **30 fps**; 30–45 s per short. First spoken word starts by frame 4; no logo, intro, outro, or CTA.
- Shot hold: 1.5–3.5 s typical; visual changes land on a spoken beat or 0–3 frames ahead. Short transitions may be a 6–8 frame dissolve; important impact cuts are direct.
- Camera: perspective 32–40° FOV, 0.1 near plane, at least 18 world units from the principal set solids. Use a fast 7–10-frame ease-out arrival, then near-still holds with at most 0.16 world units of deterministic creep. Push/orbit/whip/settle are pure functions of frame; the near/far guard is in `src/engine/camera.ts`.
- Hero proportions: total height is approximately 52–58% of frame height; the head's width is **20% of frame width** at the principal CU/MS. Face has two dark oval eyes, compact mouth, short brows, no nose. Limbs are 6% of head width; hands are round balls, with no fingers. The rust cap and brown curl identify Milo; the blue torso remains his Pilot 3 color cue.
- Focus: eyes/hero in focus; distant town/background softly defocused. Never blur the complete frame or obscure the expression.

## Color and paint

| Role | Hex | Use |
|---|---|---|
| Paper ivory | `#fff5df` | texture substrate and page highlights |
| Warm key | `#ff8954` | one sun/key source, warm orange-red |
| Cool fill | `#92b4ee` | hemisphere sky fill |
| Cool shadow tint | `#8090c8` | shadow-side lift; keep shadows saturated, never grey/black |
| Milo blue | `#397f9b` | torso and signature hero color |
| Skin | `#f4d7b2` | face and hands |
| Rust cap | `#bd593d` | identifying accessory |
| Ink plum | `#352532` | outlines and facial details; **never pure black for geometry outlines** |
| Ground/stone | `#b8a27c` | warmer neutral grounding |

- 3-step toon ramp in `src/engine/shaders.ts`: lit **236/255 = 0.925**, mid **174/255 = 0.682**, shadow **112/255 = 0.439**; NearestFilter, no mipmaps. Warm directional key + cool hemisphere fill keep the shadow chromatic.
- Outlines: extrude geometry **0.6% of local bounding radius** along vertex normals; BackSide, ink `#352532`. Thin character strokes target 0.12 world units (about 6% of a 2-unit head diameter); do not outline every texture mark.
- Grain: deterministic, seeded 256–512 px hand-painted CanvasTexture; high-frequency paper fibers under 8% contrast, multiplied into surface albedo. Lighting and noise are fixed in world/frame coordinates, never randomized per render.
- Contact: soft plum-tinted radial baked blobs at feet/props, plus real directional shadow where supported. Do not use grey/black ambient occlusion patches.
- Painterly post: oil-paint/Kuwahara blend 0.16; emissive-only bloom threshold 1.2 / intensity 0.28; eye-plane DOF, tilt shift blur 0.008; grain opacity 0.018; vignette darkness 0.24; warm grade 0.26. Values are tunable only by still review; keep faces legible.

## Captions and sound

- English, one word at a time, timed from `words.json`; white/ivory bold Inter Variable 64 px with 3 px plum stroke, centered in x=76–1004 and y=1450–1630 (1080×1920). Keep all words out of Shorts/Reels bottom controls and top overlays.
- Narration target: ~3.7 words/s; normally 110–165 words for a 30–45 s story. Deliver a concise hook first, then escalation, snap/twist, explanation and callback.
- Final integrated mix target: **−14 LUFS**, true peak ≤−1 dBTP. Voice remains clear and central; music and SFX are ducked under narration. Analyze with loudness tools; measurements are not a substitute for listening.

## QA gates

- Render one storyboard still per shot before draft video; inspect every still for framing, safe area, contact, face clarity, and style consistency.
- Render half-scale draft and contact sheet (every 12th frame). No full render before stills pass.
- Automated frame checks: black/white/near-blank, frozen-run detection, adjacent-frame jumps, dimensions/fps/duration, and integrated loudness/true peak. Keep fix notes in `review-board/`.
