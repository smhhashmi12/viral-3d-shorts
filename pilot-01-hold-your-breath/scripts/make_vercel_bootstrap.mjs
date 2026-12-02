import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';

// Fallback for a Vercel connector whose GitHub deployment route is rate-limited.
// The generated text-only bootstrap reconstructs the exact web-build sources,
// then fetches the already-committed WAV during Vercel's install phase.
const root = new URL('..', import.meta.url).pathname;
const files = {};
const add = (path) => {
  files[path] = readFileSync(join(root, path), 'utf8');
};
for (const path of [
  'index.html',
  'package.json',
  'tsconfig.json',
  'vercel.json',
  'vite.config.ts',
]) add(path);
const walk = (directory) => {
  for (const entry of readdirSync(join(root, directory), { withFileTypes: true })) {
    const path = `${directory}/${entry.name}`;
    if (entry.isDirectory()) walk(path);
    else add(path);
  }
};
walk('src');

const ref = process.env.PILOT_AUDIO_REF ?? execFileSync('git', ['rev-parse', 'HEAD'], {
  cwd: root,
  encoding: 'utf8',
}).trim();
const payload = gzipSync(JSON.stringify(files)).toString('base64');
const bootstrap = `import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { gunzipSync } from 'node:zlib';
const files = JSON.parse(gunzipSync(Buffer.from(${JSON.stringify(payload)}, 'base64')).toString('utf8'));
for (const [path, data] of Object.entries(files)) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, data);
}
const base = 'https://raw.githubusercontent.com/smhhashmi12/viral-3d-shorts/${ref}/pilot-01-hold-your-breath/';
for (const path of ['package-lock.json', 'public/audio/mix.wav']) {
  const response = await fetch(base + path);
  if (!response.ok) throw new Error('Could not fetch committed pilot file ' + path + ': ' + response.status);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, Buffer.from(await response.arrayBuffer()));
}
console.log('Restored pilot web sources, lockfile, and audio from ${ref}.');
`;
mkdirSync(join(root, 'out'), { recursive: true });
const output = join(root, 'out/vercel-bootstrap.mjs');
writeFileSync(output, bootstrap);
console.log(`${relative(root, output)}: ${bootstrap.length} characters; audio pinned to ${ref}`);
