// Compare the actual encoded frame pixels against each full-sentence card and
// against the clean replacement strip at the start, midpoint and end of cues.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {createCanvas, loadImage} from '@napi-rs/canvas';
import {root} from './runtime.mjs';

const work = path.join(root, 'output/revision');
const video = path.join(root, 'media/fear-heart-race.mp4');
const layout = JSON.parse(fs.readFileSync(path.join(work, 'caption-layout.json'), 'utf8'));
if (layout.old_strip_proof !== 'all 1078 original frames') throw Error('The full clean-strip check must precede QA.');
const samples = [];
for (const [i, cue] of layout.cues.entries()) {
  const first = Math.ceil(cue.start * layout.frame_rate - 1e-8);
  const last = Math.ceil(cue.end * layout.frame_rate - 1e-8) - 1;
  for (const [kind, n] of [['start',first],['middle',Math.floor((first + last) / 2)],['end',last]]) {
    samples.push({cue:i, kind, frame:n});
  }
}
const indices = [...new Set(samples.map(s => s.frame))].sort((a,b) => a-b);
const tmp = path.join(work, 'sampled');
fs.rmSync(tmp, {recursive:true, force:true}); fs.mkdirSync(tmp, {recursive:true});
const selection = indices.map(n => `eq(n\\,${n})`).join('+');
const result = spawnSync(process.env.FFMPEG, ['-v','error','-y','-i',video,'-vf',`select=${selection}`,
  '-fps_mode','vfr','-start_number','0',path.join(tmp,'%03d.png')], {encoding:'utf8'});
if (result.error || result.status !== 0) throw Error(`Frame sampling failed: ${result.error?.message || result.stderr}`);
const frames = new Map(), frameImages = new Map();
for (const [i, n] of indices.entries()) {
  const img = await loadImage(path.join(tmp,`${String(i).padStart(3,'0')}.png`));
  const canvas = createCanvas(img.width,img.height), ctx = canvas.getContext('2d');
  ctx.drawImage(img,0,0);
  frames.set(n, ctx.getImageData(0,0,img.width,img.height).data);
  frameImages.set(n,img);
}
const cardData = [];
for (let i=0;i<layout.cues.length;i++) {
  const img = await loadImage(path.join(work,`card-${String(i+1).padStart(2,'0')}.png`));
  const canvas = createCanvas(img.width,img.height), ctx=canvas.getContext('2d');
  ctx.drawImage(img,0,0); cardData.push(ctx.getImageData(0,0,img.width,img.height).data);
}
const patchData = [];
for (const group of layout.patches) {
  const img = await loadImage(path.join(work,group.file));
  const canvas=createCanvas(img.width,img.height),ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
  patchData.push(ctx.getImageData(0,0,img.width,img.height).data);
}
function compare(actual, reference, frameY, refWidth, refHeight, x0, y0, x1, y1, step=3) {
  let sum=0, count=0;
  for (let y=y0;y<y1;y+=step) for(let x=x0;x<x1;x+=step) {
    if (x<0 || y<0 || x>=refWidth || y>=refHeight) continue;
    const r=(y*refWidth+x)*4;
    if(reference[r+3] < 252) continue;
    const a=((y+frameY)*1080+x)*4;
    for(let ch=0;ch<3;ch++){sum+=Math.abs(actual[a+ch]-reference[r+ch]);count++;}
  }
  if (!count) throw Error('No opaque reference pixels found');
  return +(sum/count).toFixed(3);
}
const evidence = samples.map(s => {
  const cue=layout.cues[s.cue], box=cue.box, actual=frames.get(s.frame);
  const cardError=compare(actual, cardData[s.cue],layout.style.overlay_y_px,1080,layout.style.overlay_height_px,
    Math.floor(box.left), Math.floor(box.top-layout.style.overlay_y_px), Math.ceil(box.right), Math.ceil(box.bottom-layout.style.overlay_y_px));
  const patchIndex=layout.patches.findIndex(p=>p.ranges.some(r=>s.frame>=r.start_frame && s.frame<r.end_frame));
  if(patchIndex<0)throw Error('No patch at sampled frame');
  const stripError=compare(actual,patchData[patchIndex],layout.strip.y,layout.strip.w,layout.strip.h,0,16,1080,124,5);
  return {cue:s.cue+1,kind:s.kind,frame:s.frame,time: +(s.frame/layout.frame_rate).toFixed(3),card_mean_abs_error:cardError,restored_strip_mean_abs_error:stripError,
    passes:cardError < 10 && stripError < 10};
});
const report={scope:'Encoded-frame pixel comparisons at cue start, midpoint, and final frame. These verify the actual caption artwork and cleared original strip, not speech alignment or platform UI.',
  video_sha256:crypto.createHash('sha256').update(fs.readFileSync(video)).digest('hex'),
  samples:evidence, max_card_mean_abs_error:Math.max(...evidence.map(e=>e.card_mean_abs_error)),
  max_restored_strip_mean_abs_error:Math.max(...evidence.map(e=>e.restored_strip_mean_abs_error)),
  all_samples_pass:evidence.every(e=>e.passes)};
fs.writeFileSync(path.join(root,'qa/card-samples.json'),JSON.stringify(report,null,2)+'\n');
// An inspectable sheet made exclusively from actual encoded midpoint frames.
const sheet=createCanvas(1080,180*7), sc=sheet.getContext('2d');
sc.fillStyle='#d1c5ae';sc.fillRect(0,0,1080,180*7);
for(let i=0;i<layout.cues.length;i++) {
  const sample=samples.find(s=>s.cue===i&&s.kind==='middle'), img=frameImages.get(sample.frame);
  const x=(i%2)*540,y=Math.floor(i/2)*180;
  sc.drawImage(img,0,1160,1080,300,x,y+30,540,150);
  sc.fillStyle='#30322b';sc.font='bold 18px sans-serif';sc.fillText(`${String(i+1).padStart(2,'0')}  ·  ${(sample.frame/layout.frame_rate).toFixed(2)}s`,x+12,y+22);
}
fs.writeFileSync(path.join(root,'qa/caption-contact.jpg'),sheet.toBuffer('image/jpeg',88));
console.log(JSON.stringify({count:evidence.length,all_samples_pass:report.all_samples_pass,
  max_card_mean_abs_error:report.max_card_mean_abs_error,max_restored_strip_mean_abs_error:report.max_restored_strip_mean_abs_error,
  failed:evidence.filter(e=>!e.passes)},null,2));
if(!report.all_samples_pass)process.exitCode=1;
