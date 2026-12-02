# Base provenance and licences

All repository copies are code/docs only. **No `references/frames/`, `references/sheets/`, private example stills, or B2 style-board images/videos were copied into this repository.** The painterly values in `style/STYLE.md` are numerical measurements recorded by the upstream skill, adapted into our own palette and visual design; they are not source frames.

| Upstream | Pinned source commit | What was adopted | Licence file |
|---|---|---|---|
| [mromidev/claude-animated-shorts](https://github.com/mromidev/claude-animated-shorts) | `e3b817b6afc6cd413466d43f11ba31209e034bbf` | `templates/bridge/` code for the smoke composition; cartoon-3d-short workflow and style study values; synthesized audio source kit and frame QA reference | `LICENSE-claude-animated-shorts.txt` |
| [TheAISignalShow/stickman-shorts-kit](https://github.com/TheAISignalShow/stickman-shorts-kit) | `78adeb93b294e4026936c92f414db2fdd32abd4f` | `src/core/` and `src/stickkit/` rig, two-bone IK, pose and mood system, distance-driven planted gait; `src/rig/stickman3d.tsx` adapts its joint solution to our 3D meshes | `LICENSE-stickman-shorts-kit.txt` |
| [kaomei/stickman-video-director](https://github.com/kaomei/stickman-video-director) | `29a0ba402f904c13e98685dddc42e9413c928d7c` | Code Engine B2 audio timeline/mix/QA tooling reference; Pilot 4 retains its voice, word-timing, caption and synth-SFX pipeline | `LICENSE-stickman-video-director.txt` |
| [Remotion Agent Skills](https://github.com/remotion-dev/skills) | `10b5cd071dbddba63e0cf14f651a0dea529eae53` | Read during implementation; the project keeps the official skill documentation linked in `skills/REMOTION-GUARDRAILS.md` | Not redistributed |

Remotion, Three.js, React, and their dependencies retain their upstream licences. Local fonts are distributed under their font licence in the npm package. See each upstream licence before redistribution of a rendered asset.
