// Static Vercel preview. The media file is the exact checked MP4, not a second render.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=path.join(root,'web/dist');fs.mkdirSync(out,{recursive:true});
for(const f of ['index.html','style.css','poster.jpg']) fs.copyFileSync(path.join(root,'web',f),path.join(out,f));
fs.copyFileSync(path.join(root,'media/fear-heart-race.mp4'),path.join(out,'fear-heart-race.mp4'));
fs.copyFileSync(path.join(root,'captions/fear-heart-race.srt'),path.join(out,'captions.srt'));
console.log(`Preview written to ${out}`);
