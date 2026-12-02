# Pilot 03 — Why fear makes your heart race?

One original English short for **What Happens Inside You?**: 35.93 seconds, native 1080×1920, 30 fps, H.264/AAC. The blue-bellied Pilot 02 hero is redrawn for Stickman Video Director's **Code Engine B2, Colorful Hand-Drawn** style. The ten narration clips use the same previously selected Voice Sample 1 (`voice-01`). No paid video model, stock footage or downloaded character model was used.

## Deliverables

- `media/fear-heart-race.mp4` — the encoded master; SHA-256 `08cf06980452329c826d081fec4b597e573821403401e0b008ac86e7c51887b7`.
- `captions/fear-heart-race.srt` and `.vtt` — the estimated phrase cues. Captions are also burned into the video. The exact teaser is separately drawn on the final scene, through the last frame.
- `SCRIPT.md`, `DIRECTION.md`, `CREDITS.md`, `PUBLISHING.md` — narration, visual plan, provenance and publishing kit.
- `assets/voice-raw/` — the original-rate source narration clips. Art, music and effects are produced by code.
- `project.json` and `audio/timeline.json` — native portrait shot manifest and estimated speech alignment.
- `qa/report.json`, `qa/caption-widths.json`, `qa/technical-validation.json` — automated technical results for the encoded master. `qa/last-frame.jpg` and `qa/encoded-contact-sheet.jpg` are sampled **encoded** stills; the contact sheet's unused black tiles are not video frames. `qa/completeness-pending.json` is an unchecked skill template, not an acceptance record; regenerate it if working in a different path.
- `web/` — static preview source; `scripts/build-web.mjs` copies the checked master, caption file and poster into `web/dist/`.

The complete hook is visible from the first frame. The narration starts immediately after a short audio lead and continues through approximately 3.74 seconds; it has **not** been accelerated to fit the whole spoken sentence into two seconds. The exact end question is visible from approximately 29.4 seconds to the final frame.

## Technical evidence and open checks

The actual MP4 was fully decoded. It has 1,078 frames, no detected black segment or silence longer than one second, and the encoded mix measures −16.3 LUFS / −1.4 dBTP. Its mix correlates 0.9997 with the intended master, and each of the ten source narration clips correlates at least 0.976 with its encoded window. All 24 one-line phrases fit the measured portrait caption width. The actual last frame was inspected and shows the requested teaser. Freeze-detection candidates are listed in `qa/report.json`; some coincide with captions or deliberate stillness, but require motion review rather than being automatically dismissed.

These are **technical diagnostics, not creative approval**. A person still needs to listen to the final encoded audio on phone speakers/headphones, confirm speech intelligibility and mix, check caption timing, watch all action at normal speed, compare the B2 reference effects independently, review platform overlays and approve the final edit. The skill validation reports `technical_only`, `visual_acceptance: not_reviewed`, `delivery_ready: false`. The user explicitly waived a separate opening-approval preview; no approval was invented.

## Rebuild in a fresh checkout

Requires Node 22+, Python 3.11 with `venv`, and Git. Work **inside this folder only**. The pinned skill is sparsely checked out from GitHub over normal verified TLS, with only the needed B2/B1 and font assets; npm and pip install the pinned dependencies. Generated art, audio, dependencies and render intermediates are excluded from Git.

```sh
cd pilot-03-fear-heart-race
npm ci
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
npm run setup:skill
npm run art
npm run audio
npm run plan
npm run validate
npm run check:captions
npm run render -- --replace
npm run qa
```

To update the delivery copies after any intentional rerender:

```sh
cp output/film.mp4 media/fear-heart-race.mp4
cp output/film.srt captions/fear-heart-race.srt
cp output/film.vtt captions/fear-heart-race.vtt
FF=$(.venv/bin/python -c 'import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())')
"$FF" -v error -y -ss 1.6 -i media/fear-heart-race.mp4 -frames:v 1 -vf 'scale=540:960' -q:v 3 web/poster.jpg
npm run web
```

Recheck hashes and all technical and human reviews after changing any material; a rebuild on another platform is not promised to be byte-identical. The skill fingerprint includes absolute input paths, so moving a checkout changes the fingerprint even when file contents are unchanged. `scripts/build-site-staged.mjs` can combine three routes from a disposable export of the repository, without building inside the earlier pilots' working folders. Deployment and Drive details are in `DELIVERY.md`.
