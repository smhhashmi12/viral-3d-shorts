# Pilot 04 — What happens inside you when you don't sleep?

This is the single new Pilot 4 project. It is **not final, not uploaded, and not ready for release**. Pilot 1–3 are unchanged.

## Current checkpoint

- `SCRIPT.md`: four research sources; narration v2 locked before its selected-voice take; 110 words.
- `voice/voiceover-source.mp3`: selected session voice's original 51.38-second speech output.
- `voice/voiceover.mp3`: pitch-preserving Rubber Band `tempo=1.5` derivative, 34.27 seconds. That yields **3.21 words/second**, below the nominal 3.7 target but inside the 30–45-second duration. This processing was needed because the natural generated take ran 51.38 seconds. The original remains so the speed change is explicit and reversible. Human listening approval remains outstanding.
- `words.json`: automatic PocketSphinx forced alignment against the processed audio and the locked narration; 110 per-word entries at 30 fps. Automatic estimates still need listening/sync review.
- `storyboard/`: 10 stills at 270 × 480 (quarter-scale) for the key story beats.
- `review/critic-round-1.md`: first verdict was No, with numeric framing/night-grade corrections.
- `review/critic-round-2.md`: fresh post-fix verdict Yes for storyboards only. This approves proceeding to draft; it does not approve the film's science, motion, audio, final picture, or publishing.
- `src/Pilot04Sleep.tsx`: thin Pilot 4 entry point. The composition implementation is `base/src/pilot4/Pilot04Sleep.tsx` and is registered in the base Remotion root.
- **Draft:** storyboard gate passed, then a full-length 0.5-scale / 30 fps / 1029-frame render was attempted twice. The first hit the foreground command timeout at 237 frames after 20 minutes (Remotion ETA about 64 minutes remaining); the managed retry stopped at frame 50 with a packaged-Chromium `target-closed` browser crash (Remotion ETA about 1 h 58 m). No complete Pilot 4 draft exists. Details and exact error are in `base/RENDER-ROUTE.md`.
- **Final render:** not started. Per the packaged-Chromium guardrail, no more renders will be attempted after the browser crash. The user must approve a safe render route first.

## Build and review

From `base/`:

```bash
npm ci
npm run typecheck
npm run pilot4:stills
npm run pilot4:draft
```

The storyboard stills and the bounded-motion base smoke are render evidence, not the final video. No music, effects, or mix have been added; sound is intentionally deferred until picture lock. Final 1080 × 1920 rendering and every upload are explicitly on hold.

## Remaining work

1. Wait for the 0.5-scale draft, inspect it at normal speed, and run frame QA.
2. Human-listen to the voice, correct any word timing errors, and approve the audio rate/voice.
3. Add sound only after picture lock; mix toward −14 LUFS and run loudness, true-peak, frame, caption, and encode QA.
4. Select a final render route with the user. Remotion Lambda is npm-available, but this sandbox has no AWS CLI/configuration/credentials; Lambda provisioning was not attempted. Local 540 × 960 final is the alternative. No 1080 × 1920 render or upload has been performed.
