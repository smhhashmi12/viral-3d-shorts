# Pilot 02 delivery

## Links

- **Video:** https://drive.google.com/file/d/1HypXK7oxk4-gEOMIU2gpa3hozTU-uUEM/view?usp=drivesdk
- **Existing Drive folder:** https://drive.google.com/drive/folders/1VIsB--wuzhco9dsb0L8SJak4GlHhi2D5
- **Live preview:** https://viral-3d-shorts.vercel.app/pilot-02/
- **Source:** https://github.com/smhhashmi12/viral-3d-shorts/tree/arena/22e2bff8-viral-3d-shorts/pilot-02-ricks-clips-hold-your-breath
- **Pilot 01 remains available:** https://viral-3d-shorts.vercel.app/

## Master and checks

- 40.000 seconds, 1,200 frames, 1080×1920, 30 fps, H.264/yuv420p, AAC 48 kHz stereo.
- 34,174,213 bytes; SHA-256 `e05603b9d466b1e8e7a45d0945498cc8286168e4229bc728e21da9e87b005d02`; MD5 `f3b1fa7868e5b5f11fee1c3a26f59d82`.
- Full decode succeeded; no detected black segments, unexpected freezes before the deliberate end-card hold, or silence of one second or more. The final frame is the teaser card.
- Encoded audio measured −15.3 LUFS and −1.5 dBTP and correlated 0.9999 with the intended narration/music/SFX master. All eight narration windows had measurable signal. These measurements do not replace listening.
- Google Drive reports the same byte count and MD5 and confirms anyone-with-the-link reader access. Drive video playback/processing was not independently auditioned.

## Preview deployment

The existing `viral-3d-shorts` Vercel project built both untouched Pilot 01 and Pilot 02 source trees, pinned to source commit `a854fb251e460c52668ca42dfb3aa1d9f9efa302`. Deployment `dpl_AcmH7Wwt2P3du39k77GJU3v8zTxB` is READY and promoted. The public Pilot 01 root and Pilot 02 route were both fetched successfully. The local Player's Web Audio graph received the mix, but remote preview audio playback was not independently auditioned.

The direct-upload deployment is not automatically Git-linked. Its one-off dual-build commands were removed from the saved project settings afterward; a future production deployment must deliberately rebuild both pilots to preserve the `/pilot-02/` route.

## What changed and what needs review

The new version uses a 2D expressive character in a painterly 3D room, an in-body camera move, a refreshed voice/SFX mix and a held teaser. It uses VUXXE's character-card and toon-shading approach, CloudAI-X Three.js guidance, and the official Remotion guides with **Remotion + Three.js**. The post-processing composer was disabled after a headless first-frame failure; see `SKILL_REVIEW.md` for the actual fallbacks and credits.

A human should listen on phone speakers and headphones, check estimated caption timing and platform-safe areas, watch the Drive and Vercel versions end to end, and approve the science/editorial presentation before publication.
