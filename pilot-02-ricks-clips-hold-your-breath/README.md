# Pilot 02 — Hold Your Breath

An original, 40-second vertical science short: a 2D stickman in a textured 3D room holds his breath; the camera moves into a body cutaway and returns for his gasp. Pilot 01 remains untouched in its own folder.

See [`DELIVERY.md`](DELIVERY.md) for the video, preview, source links and verification results.

## What changed from Pilot 01

- A newly drawn, expressive 2D hero is lit as a billboard inside a painterly Three.js room rather than presented as a primarily anatomical diagram.
- One moving camera enters and leaves the hero's cutaway. Lungs, a brainstem alarm and a flattening diaphragm support the acting.
- A refreshed script and selected-voice narration, large captions, original motion-timed SFX, the water-safety line, and a held next-episode card.
- The explanation consistently identifies **rising CO₂ as the main early trigger**, while oxygen levels fall; the diaphragm **may** contract involuntarily. Never practice breath-holding in water.

## Preview

Node 22 or newer:

```bash
npm ci
npm run dev:web
```

The Vite site contains a Remotion Player with chapter seeking, fullscreen and volume. The same component is registered in Remotion Studio with `npm run dev`. The preview uses the committed `public/audio/mix.wav`; enable sound to review it.

## Rebuild the audio

The eight selected-voice clips are in `assets/voice-raw/`. The timing source of truth is `src/lib/timeline.json`; the score and sound effects are synthesized by `scripts/build_audio.py` (no external sound pack or speech API needed for rebuilding).

```bash
python3 -m venv .venv
.venv/bin/pip install -r scripts/requirements.txt
.venv/bin/python scripts/build_audio.py
```

This writes the 48 kHz stereo mix at `public/audio/mix.wav`, plus ignored narration/design stems and a timing-fit report under `out/audio/`. Music/SFX are ducked under narration and the mix is mastered near −15 LUFS / −1.5 dBTP.

## Render and verify

```bash
npm run typecheck
npm run build:web
npm run render:frames
npm run render
.venv/bin/python scripts/qa.py
```

The master is `out/pilot-02-hold-your-breath.mp4` (1080×1920, 30 fps, 1,200 frames, H.264/AAC). Generated renders and QA outputs are deliberately ignored by Git. The packaged Chromium wrapper is used because the normal browser download was unavailable in this sandbox; it renders with SwiftShader rather than a hardware GPU.

QA fully decodes the MP4 and checks format, frame count, loudness, encoded-audio correlation with the supplied mix, black frames, unexpected freezes and long silence. Its contact sheet and JSON report are in `out/qa/`. These signal checks do **not** replace a human listen, caption-timing review or in-platform phone/safe-area check.

## Source map

- `src/lib/story.ts` — beats, camera choreography, character and cutaway state.
- `src/lib/world.ts`, `paint.ts`, `lights.ts` — original painterly room, textures and lighting.
- `src/lib/toon.ts` — original Canvas2D character and cutaway.
- `src/components/` — opening hook, big captions, safety and held end card.
- `src/lib/timeline.json` — script, narration clip timings and caption text.
- `scripts/build_audio.py`, `scripts/qa.py` — reproducible mix and technical checks.
- `SKILL_REVIEW.md` — actual guide usage, departures and limitations.

See `SCRIPT.md` for the complete narration and sources, and `CREDITS.md` for provenance and licenses.
