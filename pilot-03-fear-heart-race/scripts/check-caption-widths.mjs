// Independently remeasure the revised sentence cards at the delivered 1080px
// canvas scale. The generator stores line breaks inside ONE card per sentence.
import fs from 'node:fs';
import path from 'node:path';
import {createCanvas, GlobalFonts} from '@napi-rs/canvas';
import {root, load} from './runtime.mjs';

const {fontPaths} = await load('autopilot-core.mjs');
const project = {...JSON.parse(fs.readFileSync(path.join(root,'project.json'),'utf8')),base:root};
const cards = JSON.parse(fs.readFileSync(path.join(root,'captions/sentence-cards.json'),'utf8'));
const report = JSON.parse(fs.readFileSync(path.join(root,'qa/caption-widths.json'),'utf8'));
const {style,safe_rectangle_px:safe} = report;
if (!GlobalFonts.registerFromPath(fontPaths(project).caption, 'RevisionNotoSans')) throw Error('Caption font registration failed.');
const ctx=createCanvas(1080,240).getContext('2d');
ctx.font=`${style.weight} ${style.font_size_px}px RevisionNotoSans`;
const failed=[];
if (report.cues.length !== cards.cues.length) throw Error('Caption layout/cue count differs.');
for (const [i, cue] of cards.cues.entries()) {
  const c=report.cues[i], box=c.box, margin=style.border_width_px/2+1;
  const widths=c.lines.map(line=>ctx.measureText(line).width);
  const sameText=c.text===cue.text && c.lines.join(' ')===cue.text && c.start===cue.start && c.end===cue.end;
  const withinBox=Math.max(...widths)+2*style.horizontal_padding_px<=box.width+.51 && widths.every((w,j)=>Math.abs(w-c.line_widths_px[j])<.15);
  const safeBounds=box.left-margin>=safe.left && box.right+margin<=safe.right && box.top-margin>=safe.top && box.bottom+margin<=safe.bottom;
  if(!sameText || !withinBox || !safeBounds || !c.fits)failed.push({cue:i+1,sameText,withinBox,safeBounds});
}
console.log(JSON.stringify({count:cards.cues.length,failed,safe_rectangle_px:safe,style},null,2));
if(failed.length)process.exitCode=1;
