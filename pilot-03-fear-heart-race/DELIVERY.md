# Pilot 03 delivery and verification

## Master

- **Drive:** https://drive.google.com/file/d/10bmQJqHfWP228XZMbs2QH0qavvywf-1v/view?usp=drivesdk
- **Existing Drive folder:** https://drive.google.com/drive/folders/1VIsB--wuzhco9dsb0L8SJak4GlHhi2D5
- **Branch source:** https://github.com/smhhashmi12/viral-3d-shorts/tree/arena/22e2bff8-viral-3d-shorts/pilot-03-fear-heart-race
- **Vercel preview:** deployment pending at the time of this record.

The uploaded MP4 is 1,983,409 bytes; SHA-256 `08cf06980452329c826d081fec4b597e573821403401e0b008ac86e7c51887b7`, MD5 `e412233df0890c7df60375a78cb070ff`. Drive reported the same checksums, 1080×1920 and 35,933 ms, and confirmed anyone-with-the-link reader access (not publicly discoverable). Drive's own processing/playback was not independently auditioned.

## Local checks

The exact encoded file fully decodes as 1,078 frames at 30 fps, 1080×1920 H.264 with 48 kHz stereo AAC. Signal analysis measured −16.3 LUFS / −1.4 dBTP, found no black segment or silence exceeding one second, and matched the mix to its intended WAV at correlation 0.9997. Each of the ten original narration sources was independently correlated with its encoded interval (minimum 0.976). These checks establish signal presence, not perceived clarity. The actual encoded last frame shows the complete teaser. All 24 captions fit measured single-line portrait bounds, but PocketSphinx timing remains estimated. Freeze-detection candidates remain listed for human motion review.

A local static preview was loaded with headless Chromium at 1440×900 and 390×844: no horizontal overflow or page errors; the native video advanced with 1080×1920 metadata and a nonzero Web Audio analyser signal. This is not human listening or remote playback verification.

## Acceptance still required

Listen to the final MP4, review caption synchronization, watch the motion and compare the B2 reference at original speed, then check the destination platform's phone-safe areas and approve the result. The skill's bounded diagnostics were technical-only, not a visual or user-acceptance pass. The user waived the separate opening-approval preview, not these review facts.
