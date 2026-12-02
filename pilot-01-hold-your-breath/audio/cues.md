# Original sound cue sheet

All music and effects are synthesized by `scripts/build_audio.py`; no stock recordings are used. Narration uses the English voice selected for this pilot. `sync` times refer to the 38.000 s master timeline.

| Time (s) | Picture event | Sound | Spatial / pitch rule |
|---|---|---|---|
| 0.00 | Hook and cutaway reveal | Filtered sweep + low soft impact | Large title: low 72→43 Hz impact; sweep moves left → center |
| 3.35 | Chemistry cards enter | Short airy sweep | Center → right, following the CO₂ card |
| 4.00–9.17 | O₂ / CO₂ molecule motion | Alternating small tonal ticks | O₂ pans left, CO₂ right; smaller molecules produce higher ticks |
| 10.35 | Brain pathway activates | Airy sweep + glassy signal | Starts at brain on right of frame |
| 11.35–13.35 | Pulses descend toward diaphragm | Five descending pulses | Pitch and pan descend with the signal path |
| 14.00 | “BREATHE NOW” lands | Soft low impact + short high tick | Centered; impact marks meaning, not a cut |
| 16.65 | CO₂ trigger card | Warm low alert | Slight right pan, matching the amber card |
| 21.00 | Diaphragm section | Low filtered sweep | Moves toward the center of the torso |
| 22.80–27.70 | Five illustrated contractions | Centered low thumps + tiny attack | Largest motion uses the lowest pitches |
| 28.45 | Protection message | Open rising consonant tones | Wide but quiet under narration |
| 33.30 | Airflow release | Filtered outward breath | Center → right; brighter filter than the hook |
| 35.95 | Next-topic heart reveal | Short sweep + paired heartbeats | Centered low pairs at 36.12/36.42 and 37.02/37.32 |

## Mix

- Narration clips: leading/trailing silence removed, gently time-fitted to scene slots, high/low passed, normalized.
- Score and SFX: one original stereo design stem, ducked smoothly under speech.
- Master: 48 kHz stereo WAV, target −15 LUFS integrated and −1.5 dBTP; delivery MP4 uses AAC at 192 kbit/s.
- The voice, design, pre-master, and narration-fit report are written to `out/audio/` for inspection; only the final `public/audio/mix.wav` is needed by Remotion and the web preview.
