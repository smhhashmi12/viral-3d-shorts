// Full skill validation (caption paint + native-portrait bounded checks).
import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {root, skill} from './runtime.mjs';
const proc = spawnSync(process.execPath,[path.join(skill,'scripts/autopilot.mjs'),'validate',path.join(root,'project.json')],{stdio:'inherit',env:process.env});
process.exit(proc.status ?? 1);
