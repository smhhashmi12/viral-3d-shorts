# Pilot 01 delivery

## Master

- **Title:** What happens inside your body when you hold your breath?
- **Engine:** Remotion + Three.js (no Framer Motion fallback).
- **Length / format:** 38.02 s MP4 container, 1080 × 1920, 30 fps, H.264/AAC stereo.
- **QA:** Passed all automated stream, loudness, decode, black-frame, and freeze checks; −15.3 LUFS integrated, −1.5 dBTP.
- **Google Drive:** https://drive.google.com/file/d/1nD9Gp4ZKqzLBlLAgNGQwskmlAIJSBVo6/view?usp=drivesdk
- **Drive folder:** https://drive.google.com/drive/folders/1VIsB--wuzhco9dsb0L8SJak4GlHhi2D5

## Source

- **Repository folder:** https://github.com/smhhashmi12/viral-3d-shorts/tree/arena/22e2bff8-viral-3d-shorts/pilot-01-hold-your-breath
- **Active branch:** `arena/22e2bff8-viral-3d-shorts`

## Live preview

Vercel project: `viral-3d-shorts` (project ID `prj_b1d1BXJs7an6Bmeho4nASwmH7poi`). Deployment URL will be added after Vercel's GitHub API rate limit clears.

## What worked

- One reusable procedural cutaway, one locked camera/light rig, and consistent word-level captions across seven beats.
- Accurate qualitative CO₂/O₂ mechanism with no invented numbers and a conditional diaphragm contraction claim.
- Local, deterministic narration/music/SFX assets; motion-linked stereo cues and speech ducking.
- Real full-resolution Three.js/Remotion rendering, followed by encoded-master QA.

## What needed correction

- The first visual pass had an oversized brain/heart and helper labels over organs; these were corrected and rerendered.
- Remotion's default browser download was blocked; packaged Chromium plus its AL2023 libraries solved it. A duplicate ANGLE flag also had to be removed for continuous WebGL rendering.
- The preview bundle is large; the production dependency audit is clean, while Remotion's local development-server chain retains six high-severity audit notices.

## Needed next

1. Human phone-speaker and headphone listening pass, plus an in-platform safe-area/retention review before publishing.
2. Code-split the browser preview if this becomes a multi-pilot site.
3. Use audience retention on this one pilot to decide the next topic; do not batch-produce episodes yet.
