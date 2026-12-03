# Pilot review

## Review method

Nine full-resolution Remotion frames were rendered at frames 0, 114, 240, 360, 540, 696, 885, 1035, and 1104. The frames were visually inspected at source resolution before and after a correction pass. This was a direct visual/code review, not a claim of external VLM validation.

## First-pass findings and fixes

| Finding | Fix | Verification |
|---|---|---|
| Brain blobs dominated the whole face and weakened the character read | Reduced brain group to 74%, moved it upward/back, retained visible cutaway structure | Frame 0 and frame 696 now show distinct face, eyes, nose, mouth, and upper brain |
| Heart pulled attention before the closing callback | Darkened/reduced its resting appearance; reserved bright red and beats for 36–38 s | Early frames focus on lungs; frame 1104 has a restrained heart callback |
| Chemistry helper line crossed the airway/lungs | Moved it below the organs and added a dark scrim | Frame 114 / 240 labels remain legible without covering anatomy |
| Brainstem helper copy crossed the diaphragm | Moved it below the organ with a dark scrim | Frame 360 keeps the signal path and helper copy separate |
| “INVOLUNTARY CONTRACTION” disappeared against the yellow diaphragm | Moved the label below the organ and added a dark amber scrim | Frame 696 has clear yellow-on-dark text |
| Protection and release copy crossed central organs | Split reassurance into a left-side card and moved release copy below lungs | Frame 885 / 1035 have clear organ silhouettes |
| Closing heart was too large/bright and rings centered too high | Reduced scale/emissive, centered rings on the heart, added actual spoken closing caption | Frame 1104 keeps heart inside the torso and closing text readable |

## Editorial review

- Hook is present and complete at frame 0.
- One character, camera, lighting rig, caption position, and color system persist through all seven beats.
- Captions show short groups with one active word, not a full-paragraph subtitle wall.
- CO₂ is identified as the **main early** trigger; oxygen is not claimed to be irrelevant.
- Diaphragm contractions are conditional (“may”), not a guaranteed countdown.
- No physiological numbers, record claims, or training instructions appear.
- The final two seconds introduce the heart topic without a subscribe request.
- Water-safety copy is present during the release beat.

## Technical checks completed before master render

- `npm run typecheck` — passed.
- `npm run build:web` — passed; Vite production bundle generated.
- `npm run compositions` — passed: `HoldYourBreath`, 1080×1920, 30 fps, 1140 frames / 38.00 s.
- `npm run render:frames` — passed with real WebGL output.
- Production-only npm audit — 0 vulnerabilities.
- Narration fit ratios — all below 1.20× after shortening the closing spoken hook.

## Render-infrastructure review

- Remotion's default browser download was blocked by the sandbox host allowlist; the npm-packaged Chromium resolved it.
- The minimal Linux image also needed Chromium's bundled AL2023 libraries; the render wrapper now loads them explicitly.
- A two-tab render with an extra `--gl=angle` flag failed to create WebGL contexts. A 30-frame H.264/AAC test then passed after removing that duplicate flag and using one tab with the wrapper's working SwiftShader flags. The master uses this tested configuration.

## Master QA — passed

The complete Remotion H.264/AAC render decoded without errors. `scripts/qa.py` passed every automated check on the encoded MP4:

| Check | Result |
|---|---|
| Container duration | 38.02 s (38.00 s picture plus AAC container padding) |
| Video | H.264, 1080 × 1920, 30 fps, yuv420p |
| Audio | AAC, 48 kHz, stereo |
| Integrated loudness | −15.3 LUFS |
| True peak | −1.5 dBTP |
| Black-segment detection | None |
| Frozen-segment detection | None |
| Long digital silence check | None ≥ 1 s at −45 dB |
| File size | 10,984,470 bytes |
| Encoded-video contact sheet | Reviewed; matches approved compositions |

Automated source-of-truth artifacts: `out/qa/report.json`, `out/qa/probe.txt`, `out/qa/signal.txt`, and `out/qa/contact-sheet.jpg` (generated artifacts are intentionally not committed to Git). Technical signal checks are not a substitute for a final human phone-speaker/headphone listening pass.

## Remaining production notes

- Vite reports a large initial JavaScript chunk (about 2.13 MB / 606 kB gzip). This is acceptable for the pilot but route-level/code-split loading is the next web-performance improvement.
- The production dependency audit is clean. Six high-severity audit notices remain in Remotion's local development-server dependency chain; they are not shipped in the static web bundle.
- Before paid distribution, check retention and subtitle obstruction in the actual target Shorts player, and audition the mix on phone speakers and headphones.
