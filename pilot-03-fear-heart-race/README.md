# Pilot 03 — Why fear makes your heart race?

One English short for **What Happens Inside You?**, revised after the user's review: **36.2 seconds**, 1080×1920, 30 fps, H.264/AAC. The existing blue-bellied Pilot 02 hero, story, B2 hand-drawn shots, Voice Sample 1 (`voice-01`), music and effects remain the same. No stock footage, paid video model or new narration was used.

## Revised delivery

- `media/fear-heart-race.mp4` — revised encoded master; SHA-256 `d1d4a31eadd18ec3e8ab5e652878d271db60ec76fff4970cbb1713360d21a91c`.
- `captions/sentence-cards.json` — 14 timed, complete-sentence cards; `captions/fear-heart-race.srt` and `.vtt` contain the same full sentences. Long sentences wrap within a single card, not across separate cards.
- `qa/last-frame.jpg` — last frame extracted from the actual revised MP4; `qa/caption-contact.jpg` — one encoded sample of each caption; `qa/card-samples.json` — start/middle/end comparisons against all 14 cards.
- `qa/report.json` and `qa/caption-widths.json` — encoded-file, audio and safe-rectangle measurements. `qa/completeness-pending.json` remains `not_checked`.
- `SCRIPT.md`, `DIRECTION.md`, `CREDITS.md`, `PUBLISHING.md` — original script, visual direction, provenance and publishing notes. Drive and Vercel links are in `DELIVERY.md`.

The revision edits the existing encoded film, not the story. It removes the old caption strip, adds a consistently styled opaque ivory card with a dark border, and raises every card above the lower 25% of the frame while reserving the right-side UI rail. It holds an existing teaser frame to 36.2 seconds, including at the 0:36 mark. The original AAC packets are copied without remixing. The final audio stream ends at 35.933 seconds, after its original fade, and the image holds for the remaining 0.267 seconds.

The last encoded frame was inspected: it shows the hero in bed, moon, and complete teaser. The file fully decodes with 1,086 frames; no black events were detected. The 42 start/middle/end card samples match the encoded pixels, and all card bounds pass the conservative safe rectangle. Timings remain estimates and platform UI varies.

Audio analysis measured **−16.3 LUFS / −1.4 dBTP**. All ten narration clips, the music bed and book/heartbeat effects were detected, and the encoded AAC packet hash exactly matches the original. The bed measures much quieter than the narration; signal measurements do **not** establish perceived balance or intelligibility. Please listen on a phone/headphones, check caption sync and review the destination app's overlays before posting. No human listening or final-platform acceptance is claimed.

## Reproduce this targeted edit

Requires Node 22+, Python 3.11 with `venv`, Git, and the pinned skill setup. This workflow reads the original master from the repository history and never edits Pilot 01 or Pilot 02. `project.json` and `audio/timeline.json` describe the **original** 35.93-second B2 render and its old phrase breaks; they are retained as the source for this edit, not as the revised caption plan. Running the original `npm run render` directly would recreate the old caption layout.

```sh
cd pilot-03-fear-heart-race
npm ci
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
npm run setup:skill
npm run art
mkdir -p output/revision
git show f67a4e539c5b56030c2ad11fcf530fb86a5a84db:pilot-03-fear-heart-race/media/fear-heart-race.mp4 > output/revision/original.mp4
npm run fix:cards -- output/revision/original.mp4 output/revision/revised.mp4
cp output/revision/revised.mp4 media/fear-heart-race.mp4
cp output/revision/captions.srt captions/fear-heart-race.srt
cp output/revision/captions.vtt captions/fear-heart-race.vtt
cp output/revision/caption-layout.json qa/caption-widths.json
npm run check:captions
npm run qa:cards
OPENBLAS_NUM_THREADS=1 npm run qa
npm run web
```

A clean exported Pilot 03 tree, with fresh Node/Python dependencies and the already-installed pinned skill, reproduced the delivered MP4's SHA-256 and passed all 24 automated QA checks without the ignored original audio intermediates. `node_modules/`, `.venv/`, the skill cache, generated art and `output/` are not included in Git; the commands above recreate them. The `git show` step requires the repository history to contain the specified source commit.

The edit checks the clean old-caption strip against all 1,078 original artwork frames before applying it. It holds the last half-second of the existing teaser, rather than synthesizing a new ending. Video is re-encoded because burned-in captions changed; the original AAC is stream-copied. The legacy `qa/technical-validation.json` describes the original B2 render, not independent acceptance of the revised MP4. `scripts/build-site-staged.mjs` builds the three preview routes from a disposable repository export without building in the earlier pilot working folders.
