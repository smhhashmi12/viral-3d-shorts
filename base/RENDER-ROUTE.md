# Final-render route assessment (2026-12-01)

Remotion's `@remotion/lambda` package **4.0.548** is published in the npm registry and matches this base's pinned Remotion release. This only verifies package availability; no AWS account or infrastructure setup was performed.

The managed sandbox has no `aws` CLI and none of `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_PROFILE`, `AWS_REGION`, or `AWS_DEFAULT_REGION` is configured. A Remotion Lambda render requires AWS configuration/credentials and provisioned cloud resources, so provisioning cannot proceed here. No credentials were invented or requested/stored in chat.

## Measurements and incidents

- The bounded simple-scene smoke completed at 540 × 960, 30 fps, 300 frames, in 262 seconds: **0.873 end-to-end seconds/frame**, including bundling/encoding. It disabled postprocessing. Its whole-frame QA is **review-required** due 3.933-second, 1.300-second, and 1.633-second near-frozen spans. Its camera/hero motion fix was attempted, but its rerender crashed at frame 97.
- The superseded v2 Pilot 4 0.5-scale render did not complete. An initial attempt reached 237/1029 frames before the foreground command timed out after 20 minutes; Remotion then estimated about 64 minutes remaining. A managed retry was stopped at frame 50 with a volatile ETA of about 1 h 58 m. Its packaged browser crashed with: **“The browser crashed while rendering frame 50, retrying 1 more times. Learn more about this error under https://www.remotion.dev/docs/target-closed”**. The smoke rerender, running concurrently, separately crashed at frame 97 with the same `target-closed` message. Those partial, concurrent observations do not establish a stable v3 Pilot 4 seconds/frame rate. The new v3 145-word script now maps to 1174 frames and has not been rendered.

Per the render guardrail, no further Chromium renders are being started after those browser crashes. The full Pilot 4 draft and the modified smoke rerender are incomplete. No 1080 × 1920 render was attempted.

## Recommendation and hold

Prefer **(a) low-resolution local drafts plus a properly configured Remotion Lambda final**, once the user has connected an authorized AWS environment and approved its account/cost scope. The npm package exists, but **AWS credentials/configuration are absent here**, so Lambda setup is blocked. Do not send AWS secrets in chat.

Option **(b) 540 × 960 local final** is the fallback if AWS is not configured, but it also needs a successful measured draft and a clean motion QA before acceptance. Final render and upload remain on hold pending the user's route approval and, first, a safe working render path. Nothing has been uploaded.
