# Pilot 01 — Hold Your Breath

**What happens inside your body when you hold your breath?** An original 38-second vertical science explainer with one reusable procedural 3D cutaway, English narration, word-by-word captions, and original stereo sound design.

## Delivery specification

- **Render engine used:** **Remotion 4 + Three.js / React Three Fiber**. Framer Motion was not needed.
- **Master:** 1080 × 1920 (9:16), 30 fps, 1,140 frames, 38.000 seconds.
- **Delivery:** H.264 video, yuv420p, CRF 18; AAC stereo audio at 48 kHz / 192 kbit/s.
- **Mix target:** −15 LUFS integrated, −1.5 dBTP.
- **Assets:** no facecam, stock footage, downloaded character models, copied scripts, or copied thumbnails.

## Run the live-code preview

**Published preview:** https://viral-3d-shorts.vercel.app

**Final video and delivery links:** [`DELIVERY.md`](DELIVERY.md)

Requires Node.js 22 or newer for local development.

```bash
npm ci
npm run dev:web
```

Open the Vite URL. The browser preview uses the same `HoldYourBreath` component as the final renderer and includes clickable chapter seeking, volume, fullscreen, and playback controls.

To open Remotion Studio instead:

```bash
npm run dev
```

## Rebuild the audio

The selected-voice MP3 segments are included in `assets/voice-raw/`; regeneration does not require a speech API. Music and SFX are synthesized locally from deterministic code.

```bash
python3 -m venv .venv
.venv/bin/pip install -r scripts/requirements.txt
.venv/bin/python scripts/build_audio.py
```

The script writes:

- `public/audio/mix.wav` — the final stereo master used by Remotion and the web player;
- `out/audio/voice.wav` — narration stem;
- `out/audio/design.wav` — original score + SFX stem;
- `out/audio/narration-fit.json` — source durations and gentle scene-fit ratios;
- `out/audio/mix-pre-master.wav` — unmastered mix for inspection.

See [`audio/cues.md`](audio/cues.md) for the motion-to-sound map.

## Render and verify

```bash
npm run typecheck
npm run compositions
npm run render:frames   # nine full-resolution review frames
npm run render          # out/pilot-01-hold-your-breath.mp4
.venv/bin/python scripts/qa.py
```

`npm run render` uses **Remotion**, with `@sparticuz/chromium` as a locally packaged offline browser. This is necessary only where Remotion's default Chromium download host is blocked. The wrapper also unpacks the package's AL2023 runtime libraries for minimal Linux images and enables SwiftShader WebGL. No browser recording or Framer Motion fallback is involved.

The QA script checks stream dimensions, duration, frame rate, codecs, audio format, loudness, true peak, black frames, and frozen frames. It writes `out/qa/report.json`, `out/qa/probe.txt`, `out/qa/signal.txt`, and a nine-frame contact sheet.

## Source map

```text
src/
  HoldYourBreath.tsx        master composition and final audio
  Root.tsx                  1080x1920 / 30 fps / 1140-frame registration
  scene/BodyScene.tsx       reusable original procedural 3D cutaway
  components/Hud.tsx        hook, stage titles, labels, safety, next hook
  components/Captions.tsx   word-by-word karaoke captions
  lib/timeline.json         single source of truth for scenes and narration
  lib/timeline.ts           word weighting and caption grouping
  lib/animation.ts          seeded, frame-deterministic motion helpers
  web/                      Vite + Remotion Player live preview
scripts/
  build_audio.py            narration assembly, score/SFX, stereo mix/master
  with-chromium.mjs         offline Remotion browser wrapper
  qa.py                     technical MP4 QA and contact sheet
```

## Deploy the web preview

The included `vercel.json` targets a Vite static build:

```bash
npm run build:web
```

Deploy `dist/` to the `viral-3d-shorts` Vercel project. The site accepts all preview hosts and uses no backend, environment variables, secrets, or browser-facing localhost URLs.

## Editorial documents

- [`SCRIPT.md`](SCRIPT.md) — original script and science fact-check.
- [`SHOT_PLAN.md`](SHOT_PLAN.md) — continuous camera, lighting, stage, and sound plan.
- [`SPEC.md`](SPEC.md) — measurable visual and accessibility requirements.
- [`SKILL_REVIEW.md`](SKILL_REVIEW.md) — how each requested guide was applied.
- [`REVIEW.md`](REVIEW.md) — visual and technical review results.
- [`CREDITS.md`](CREDITS.md) — original asset and library credits.
