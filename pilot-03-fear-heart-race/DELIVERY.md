# Pilot 03 delivery and verification

## Master

- **Drive:** https://drive.google.com/file/d/10bmQJqHfWP228XZMbs2QH0qavvywf-1v/view?usp=drivesdk
- **Existing Drive folder:** https://drive.google.com/drive/folders/1VIsB--wuzhco9dsb0L8SJak4GlHhi2D5
- **Branch source:** https://github.com/smhhashmi12/viral-3d-shorts/tree/arena/22e2bff8-viral-3d-shorts/pilot-03-fear-heart-race
- **Live Vercel player:** https://viral-3d-shorts.vercel.app/pilot-03/
- **Caption download:** https://viral-3d-shorts.vercel.app/pilot-03/captions.srt

The uploaded MP4 is 1,983,409 bytes; SHA-256 `08cf06980452329c826d081fec4b597e573821403401e0b008ac86e7c51887b7`, MD5 `e412233df0890c7df60375a78cb070ff`. Drive reported the same checksums, 1080×1920 and 35,933 ms, and confirmed anyone-with-the-link reader access (not publicly discoverable). Drive's own processing/playback was not independently auditioned.

## Local checks

The exact encoded file fully decodes as 1,078 frames at 30 fps, 1080×1920 H.264 with 48 kHz stereo AAC. Signal analysis measured −16.3 LUFS / −1.4 dBTP, found no black segment or silence exceeding one second, and matched the mix to its intended WAV at correlation 0.9997. Each of the ten original narration sources was independently correlated with its encoded interval (minimum 0.976). These checks establish signal presence, not perceived clarity. The actual encoded last frame shows the complete teaser. All 24 captions fit measured single-line portrait bounds, but PocketSphinx timing remains estimated. Freeze-detection candidates remain listed for human motion review.

A local static preview was loaded with headless Chromium at 1440×900 and 390×844: no horizontal overflow or page errors; the native video advanced with 1080×1920 metadata and a nonzero Web Audio analyser signal. A locally staged combined build also loaded all three routes and served both earlier audio files and the exact Pilot 03 MP4. These tests are not human listening.

## Vercel deployment

A direct-source build of commit `e48eaf943d792f27a8f5809f9f110ac3098e6901` used `scripts/build-site-staged.mjs` to build the two unchanged earlier pilots and package the checked Pilot 03 MP4. Preview deployment `dpl_337iLiYaRrNFyBttkxx55wDjV2YB` is READY but its generated URL is protected by Vercel SSO. The same build was promoted as production deployment `dpl_3BDAN9qinTQMnJCw4TcZ9Ms7Dmyp` so the existing public alias can serve `/pilot-03/`. Its build log reported the master SHA-256 above. Public HTML at `/`, `/pilot-02/` and `/pilot-03/`, and the Pilot 03 SRT, were fetched successfully. The remote MP4 could not be independently downloaded through the page-fetch tool, and remote audio playback was not auditioned.

The existing project is not automatically Git-linked. Its saved settings were restored to the prior Pilot 01 root, `npm ci`, `npm run build:web` and `dist`; a future ordinary production deployment using those saved settings would omit both `/pilot-02/` and `/pilot-03/`. To preserve them, explicitly rebuild all three from a disposable exported source tree using the staged builder. No earlier source folder was edited.

## Acceptance still required

Listen to the final MP4, review caption synchronization, watch the motion and compare the B2 reference at original speed, then check the destination platform's phone-safe areas and approve the result. The skill's bounded diagnostics were technical-only, not a visual or user-acceptance pass. The user waived the separate opening-approval preview, not these review facts.
