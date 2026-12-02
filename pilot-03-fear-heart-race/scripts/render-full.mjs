// The user explicitly waived an opening-approval preview and authorized the
// complete film. Call the installed skill's B2 full renderer as a library:
// this does NOT create preview approval or independent reference acceptance.
// The same project validation, portrait/motion diagnostics, encoded MP4 and
// full-film evidence generation still run. Review remains pending.
import {root, load} from './runtime.mjs';
import path from 'node:path';
const {loadProject} = await load('autopilot-core.mjs');
const {render} = await load('autopilot-render.mjs');
const project = loadProject(path.join(root,'project.json'));
console.log('Rendering full B2 film under the user’s explicit no-preview instruction; no approval is recorded.');
const result = await render(project, {full:true, replace:process.argv.includes('--replace')});
console.log(JSON.stringify({output:result.output, frames:result.frames, duration:result.duration, visual_acceptance:result.visual_acceptance, sha256:result.output_sha256},null,2));
