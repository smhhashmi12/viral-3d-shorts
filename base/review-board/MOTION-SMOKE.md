# Bounded motion smoke — status

**Verdict: NO / review-required.** The smoke video rendered, but full frame QA found long near-static spans. A numeric motion change was made and a rerender was attempted; that rerender stopped on a packaged-Chromium crash. Do not treat this as a passing motion smoke until the crash is resolved and a clean full-QA result is obtained.

## First completed render

- **Composition:** `MotionSmoke`
- **Output:** `540 × 960`, H.264/yuv420p, `30 fps`, `300 frames`, exactly `10.00 s`
- **Command:** `npm run smoke:skill`
- **Elapsed wall time:** `262 s` (`4 min 22 s`) from Remotion bundling through encoding. **Effective end-to-end rate:** `262 / 300 = 0.873 s/frame`. This measured rate includes start-up and encoding for the simple smoke scene with postprocessing disabled; do not extrapolate to Pilot 4 or final quality.
- **File:** `motion-smoke-10s-540x960.mp4` (494 KB). Start/middle/end frames are included in this directory.
- **Decode:** verified 540 × 960, 30 fps, 10.00 seconds.
- **Frame QA:** `motion-smoke-frameqa.json` decoded all 300 frames and found no black/white frames or large jumps, but reported near-frozen runs: frames 32–150 (3.933 s), 210–249 (1.300 s), and 250–299 (1.633 s). Status was `review-required`.

## Numeric fix attempted; rerender failed

The follow-up version increased the hero's lateral travel from `0.55` to `1.8` world units across the 300-frame interval, added a deterministic `0.05`-unit vertical sway, and moved the camera on 11 keyed positions from frames 0 to 299. The rerender did not finish: **“The browser crashed while rendering frame 97, retrying 1 more times. Learn more about this error under https://www.remotion.dev/docs/target-closed”**. Because the Pilot 4 draft also crashed in its concurrent Chromium job, further Chromium renders were stopped. No QA pass is claimed for the modified smoke.

The earlier completed clip still demonstrates that a 10-second 540 × 960 video can be encoded with caption changes and visible start/middle/end framing, but the freeze QA result prevents accepting it as proof of robust motion.
