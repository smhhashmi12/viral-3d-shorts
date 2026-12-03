// Assemble all three preview routes from a disposable exported source tree.
// Never run installs/builds inside the live Pilot 01 or Pilot 02 working trees.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';

if (process.argv.length !== 4) throw Error('Usage: node build-site-staged.mjs STAGED_REPOSITORY OUTPUT_DIST');
const source = path.resolve(process.argv[2]), dest = path.resolve(process.argv[3]);
const p1 = path.join(source, 'pilot-01-hold-your-breath');
const p2 = path.join(source, 'pilot-02-ricks-clips-hold-your-breath');
const p3 = path.join(source, 'pilot-03-fear-heart-race');
if (fs.existsSync(path.join(source, '.git'))) throw Error('Export a disposable staging tree first; never build inside the working checkout.');
for (const pilot of [p1,p2,p3]) if (!fs.existsSync(path.join(pilot,'package.json'))) throw Error(`Staged pilot missing: ${pilot}`);
if (path.basename(dest) !== 'dist' || dest === source || source.startsWith(dest + path.sep) || [p1,p2,p3].some(p => dest === p || dest.startsWith(p + path.sep))) throw Error('Output must be a separate directory named dist, outside the staging source and pilots.');
function run(command, args, cwd) {
  const r = spawnSync(command,args,{cwd,stdio:'inherit',env:process.env});
  if (r.error) throw r.error;
  if (r.status !== 0) throw Error(`${command} failed in ${cwd} (${r.status})`);
}
for (const p of [p1,p2]) run('npm',['ci','--no-audit','--no-fund'],p);
run('npm',['run','build:web'],p1);
run('npm',['run','build:web','--','--base=/pilot-02/'],p2);
// The Pilot 03 static packer uses only Node's built-in modules.
run(process.execPath,[path.join(p3,'scripts/build-web.mjs')],p3);
fs.rmSync(dest,{recursive:true,force:true});
fs.cpSync(path.join(p1,'dist'),dest,{recursive:true});
fs.cpSync(path.join(p2,'dist'),path.join(dest,'pilot-02'),{recursive:true});
fs.cpSync(path.join(p3,'web/dist'),path.join(dest,'pilot-03'),{recursive:true});
const digest = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const original = path.join(p3,'media/fear-heart-race.mp4');
const published = path.join(dest,'pilot-03/fear-heart-race.mp4');
if (digest(original) !== digest(published)) throw Error('Published Pilot 03 media differs from the committed master.');
for (const file of ['index.html','pilot-02/index.html','pilot-03/index.html','pilot-03/captions.srt']) {
  if (!fs.existsSync(path.join(dest,file))) throw Error(`Missing route asset ${file}`);
}
if (!fs.readFileSync(path.join(dest,'pilot-02/index.html'),'utf8').includes('/pilot-02/assets/')) throw Error('Pilot 02 is not built for its subpath.');
console.log(`Preserved / and /pilot-02/; added /pilot-03/. Media SHA-256: ${digest(published)}`);
