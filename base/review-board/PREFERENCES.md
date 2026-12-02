# Preference and lesson log

## 2026-12-02 · Strengthened base

- User priority: build and prove the painterly 3D base before producing another short.
- User priority: flat inked 2D character design in a hand-painted 3D world, deterministic Remotion timing, and a single Pilot 4 test.
- User identity lock: retain the established blue-bellied hero and Voice Sample 1; the hero uses a small signature rust cap and brown curl without changing the existing blue torso.
- User workflow: facts first, script locked, voice before visuals, word timings before shot timing, still review before draft/final.
- User release constraint: no Drive, YouTube, Instagram, Facebook, or other upload without explicit approval. For this task, no upload is authorized.
- Technical note: system Chrome endpoint is blocked; npm-packaged `@sparticuz/chromium` plus Remotion `swangle` is the tested local render path. `postprocessing` must be pinned to a Three r175-compatible release; `@react-three/postprocessing` remains exactly 3.0.4.

## Lessons added after still review

- Local Inter font package is required; remote Google font fetches time out in this sandbox.
- `ThreeCanvas` needs Remotion GL backend `swangle` for headless SwiftShader. A generic `angle` renderer fails to create a WebGL context.
- First smoke image showed buried facial features and excessive DOF; before the next visual QA pass, raise face details to the front shell, move the bed back, and set focus distance near the camera/hero distance.
