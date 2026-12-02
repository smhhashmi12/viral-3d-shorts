import {spawnSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import {resolve} from 'node:path';

const [composition, frameList='0,12,24', outDir=`out/stills/${composition}`, scale='1'] = process.argv.slice(2);
if (!composition) throw new Error('Usage: node tools/render-stills.mjs <composition> <frames.csv> [output-directory] [scale]');
const scaleValue=Number(scale);
if (!Number.isFinite(scaleValue) || scaleValue <= 0 || scaleValue > 1) throw new Error('scale must be > 0 and <= 1');
mkdirSync(resolve(outDir), {recursive:true});
const result=spawnSync(process.execPath,['scripts/with-chromium.mjs','render','src/index.ts',composition,resolve(outDir),`--frames=${frameList}`,'--image-format=png','--concurrency=1',`--scale=${scaleValue}`],{stdio:'inherit'});
process.exit(result.status ?? 1);
