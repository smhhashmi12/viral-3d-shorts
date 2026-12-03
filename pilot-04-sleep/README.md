# Pilot 04 — What happens inside you when you don't sleep?

This is the single new Pilot 4 project. It is **not final, not uploaded, and not ready for release**. Pilot 1–3 are unchanged.

## Current voice-first status

- `SCRIPT.md`: v3, **145 words**, four research sources, locked before narration generation.
- `voice/voiceover-source.mp3`: freshly generated with the historical Voice Sample 1, exact voice ID **`voice-01`**; native duration **57.94 seconds**.
- `voice/voiceover.mp3`: the same ID 01 recording processed pitch-preservingly at **1.48×** to meet the 30–45-second brief. Duration **39.11 seconds**, **3.707 words/second**. The new audition voices (IDs 02 and 03) are not used in this v3 narration. Human listening/approval is still outstanding.
- `words.json`: 145 PocketSphinx forced-aligned word cues for the processed ID 01 recording at 30 fps. `glitchy` required the approximate dictionary proxy `itchy`; review its timing by listening before picture timing is approved.
- `src/Pilot04Sleep.tsx`: thin Pilot 4 entry point. Composition implementation and updated 1174-frame beat map are in `base/src/pilot4/Pilot04Sleep.tsx`.

## Render/review status — blocked by the existing Chromium stop condition

- The ten existing storyboard stills and `review/critic-round-2.md` belong to the **superseded 110-word v2** script. They do not review v3 and are not approval for the new audio/timeline.
- Two previous Pilot 4 draft attempts failed before completing; the second packaged-Chromium run emitted `The browser crashed while rendering frame 50, retrying 1 more times. Learn more about this error under https://www.remotion.dev/docs/target-closed`. A concurrent smoke rerender crashed at frame 97 with the same target-closed error. Per the render-failure instruction, no more Remotion/Chromium renders were started in this turn.
- There is **no current v3 storyboard pass, no completed Pilot 4 draft, and no final render**. Existing lower-resolution smoke/draft measurements describe the older code and are not valid estimates for v3.
- The full 1080 × 1920 render remains on hold until the user agrees on the route. Lambda is npm-available but cannot be provisioned in this sandbox: no AWS CLI/configuration/credentials are present. No credentials were requested or invented.

## Remaining work

1. Resolve the render route / packaged-Chromium failure before rendering new stills.
2. Render 10 v3 storyboard stills, obtain a fresh critic decision, fix any numeric issues, and rerender before proceeding.
3. Complete the 0.5-scale v3 draft and report its measured time per frame; run motion/caption/frame QA.
4. Human-listen to the voice and verify the forced alignment, including `glitchy`.
5. Add sound only after picture lock, target −14 LUFS, and run loudness, true-peak, frame, caption, and encode QA.
6. Obtain explicit final-route approval before any final render. Do not upload.
