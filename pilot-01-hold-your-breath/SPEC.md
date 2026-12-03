# Production specification

## Canvas and timing

- Width 1080 px; height 1920 px; fps 30; duration 38.000 s / 1140 frames.
- All animation is a pure function of `useCurrentFrame()`; no wall-clock motion, unseeded randomness, CSS keyframes, or `useFrame()` loops.
- One camera and one lighting rig throughout. No stock or generated video plates.

## Visual system

- Background `#07131f`; teal shell `#6de7e0`; oxygen `#58e6f5`; CO₂ `#ffbd59`; diaphragm `#ffbd59`; brain `#ff7ca8`; heart callback `#f04462`.
- Warm key + cool rim, rough organ materials, transparent body shell, dark platform, sparse seeded dust.
- Character parts are reusable Three.js groups, not imported models: head, brain, face, airway, paired lungs, heart, ribs, nerve pathway, diaphragm, gas molecules, and release particles.
- Geometry is low/medium detail and repeated background dust is instanced. Film grain is intentionally off to preserve small caption and molecule detail after platform compression.

## Type and safe placement

- Display: Space Grotesk Variable. Body/captions: Inter Variable. Both are bundled locally by Fontsource.
- Hook: 77 px, three lines, fully visible at frame 0.
- Stage titles: 57–64 px; stage index 25 px; labels 25–35 px; essential captions 62 px.
- Caption container: `left 82`, `width 916`, `bottom 220`; maximum four words and approximately 25 characters per group; two-line wrapping permitted.
- Captions use a dark 86% scrim, 28 px radius, 2 px subtle border, white text, and yellow active word. Future words are 50% opaque, spoken words 100%.
- Important text stays within x=56…1024 and does not use the far-right action-rail area for long copy. Progress and decorative dust are the only bottom-edge elements.
- No essential text below the caption box. The closing spoken hook remains on screen through the last frame.

## Motion

- UI entrances use closed-form ease-out curves and settle in 0.18–0.35 s; stage-title blur swaps do not move the camera or world.
- No endlessly pulsing titles. Only the neural alert, contraction label, and heart callback pulse because they represent physiological signals.
- Character motion has narrative causes: brain activation, diaphragm contraction, airflow release, and the heart callback.
- All repeated placements use `seeded(index, salt)`.

## Audio

- Clear English narration selected for this pilot; segment fitting stays near natural speed (the largest final ratio is under 1.2×).
- Original procedural ambient score and SFX, 48 kHz stereo.
- Position → equal-power stereo pan; size/weight → pitch (small gas ticks high, large diaphragm/heart events low).
- Smooth speech ducking; master target −15 LUFS integrated and −1.5 dBTP; AAC 192 kbit/s for MP4.

## Content and originality

- English only; global plain-language explanation.
- One verified physiological chain; no invented scientific numbers.
- “May” qualifier for involuntary diaphragm contractions; “main early” qualifier for CO₂.
- No facecam, stock footage, subscribe request, third-party script, third-party thumbnail, or copied character.
- Two-second next-topic hook at 36–38 s; water-safety note during the release beat.
