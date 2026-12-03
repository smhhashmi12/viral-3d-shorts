# Pilot 03 revision — delivery and checks

## Revised master

- **New Drive link:** https://drive.google.com/file/d/1YGOeBmdZMVRkBIVjo_QmN2WdkUr1bjqN/view?usp=drivesdk
- **Drive folder:** https://drive.google.com/drive/folders/1VIsB--wuzhco9dsb0L8SJak4GlHhi2D5
- **Source branch:** https://github.com/smhhashmi12/viral-3d-shorts/tree/arena/22e2bff8-viral-3d-shorts/pilot-03-fear-heart-race
- **Vercel player:** https://viral-3d-shorts.vercel.app/pilot-03/
- **Caption file:** https://viral-3d-shorts.vercel.app/pilot-03/captions.srt?v=2

The revised MP4 is 2,213,560 bytes; SHA-256 `d1d4a31eadd18ec3e8ab5e652878d271db60ec76fff4970cbb1713360d21a91c`, MD5 `e9df88c5bbff87b90572243916eee64a`. Drive reported matching checksums, 1080×1920, 36,199 ms and anyone-with-the-link reader access. The previous Pilot 03 file was moved to Drive trash only after the replacement was verified; Pilot 01 and Pilot 02 remained untrashed in the same folder. Drive playback of the new upload was not independently auditioned.

## Targeted fixes and encoded verification

- **Ending:** 36.2 seconds, 1,086 frames at 30 fps. The existing teaser frame is held from approximately 35.47 seconds through the final frame; at 36.0 seconds it is still visible. `qa/last-frame.jpg` is extracted from the actual MP4 and shows the hero in bed, moon and exact teaser, not black. Automated black detection found no black frames.
- **Captions:** 14 complete-sentence cards with the original wording. Long sentences wrap on two lines inside the same card. The new opaque ivory/dark-text, bordered style is consistent, and measured card bounds are inside a conservative 1080×1920 rectangle with at least 25% of the frame clear at the bottom and approximately 14% at the right. `qa/caption-contact.jpg` shows all cards from encoded frames; `qa/card-samples.json` checks each at its start, midpoint and end.
- **Audio:** the original AAC packets are bit-identical to the previous MP4; no remix or new voice was made. The revised file measures −16.3 LUFS and −1.4 dBTP. All ten source narration clips correlate with their encoded windows (minimum 0.9767); the quiet music bed and book and heartbeat effects were also detected. The original audio ends at 35.933 seconds after its fade; the final 0.267-second picture hold has no additional audio. Automated signal checks do not establish perceived intelligibility or subjective balance, and the music bed is comparatively quiet.

The revised MP4 was fully decoded, and sampled picture areas outside the edited caption strip match the original to SSIM 0.9997 or higher. The exact subtitle timings remain estimates. The original `project.json`, `audio/timeline.json` and `qa/technical-validation.json` describe the pre-revision B2 source; see `README.md` for the targeted edit and current QA.

## Vercel and remaining review

Production deployment `dpl_DrnzRU8hSTo1s2ZVeZiyeuwEPc3f` is **READY / PROMOTED**, built from source commit `6f334500c3a32e8aba8ba03d1efd929b38ec3f81`. Its build log reports the revised MP4's SHA-256 above. The public `/`, `/pilot-02/`, `/pilot-03/` and revised caption file returned their expected page contents. The public binary was not independently downloaded or listened to after deployment.

The Vercel project is not automatically Git-linked; its original Pilot 01 settings were restored after this deployment. A future ordinary production deployment from those saved settings would omit the two subroutes. Build all three from a disposable exported repository using `scripts/build-site-staged.mjs` when updating the existing public alias.

Please listen to the revised MP4, confirm the quiet music/SFX balance and caption synchronization on a phone, and check the last frame and safe areas in the destination apps. Automated checks are not a human listening or in-platform acceptance pass.
