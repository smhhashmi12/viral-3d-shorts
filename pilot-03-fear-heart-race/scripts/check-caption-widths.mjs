// Measure the actual B2 portrait font and layout against the caption safe area.
// This supplements the skill's paint checks; it is not a phone-screen review.
import fs from 'node:fs';
import path from 'node:path';
import {createCanvas, GlobalFonts} from '@napi-rs/canvas';
import {root, load} from './runtime.mjs';

const {loadProject, fontPaths} = await load('autopilot-core.mjs');
const {bStyleCaptionLayout, planBStylePortrait} = await load('b-style-portrait.mjs');
const project = loadProject(path.join(root, 'project.json'));
const caption = bStyleCaptionLayout(project);
const {safe_area: safe} = planBStylePortrait(project);
if (!GlobalFonts.registerFromPath(fontPaths(project).caption, 'B1Caption')) throw Error('Caption font registration failed.');
const ctx = createCanvas(1280, 1280).getContext('2d');
ctx.font = `500 ${caption.font_size}px B1Caption`;
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
const cues = project.captions.map(({text, start, end}) => {
  const m = ctx.measureText(text);
  const bounds = {left: caption.x - m.actualBoundingBoxLeft, right: caption.x + m.actualBoundingBoxRight,
    top: caption.y - m.actualBoundingBoxAscent, bottom: caption.y + m.actualBoundingBoxDescent};
  const fits = !/[\r\n]/.test(text) && m.width <= caption.max_width &&
    bounds.left >= safe.x && bounds.right <= safe.x + safe.w &&
    bounds.top >= safe.y && bounds.bottom <= safe.y + safe.h;
  return {text, start, end, width: Number(m.width.toFixed(2)), bounds, fits};
});
const report = {font: 'Noto Sans 500', design_font_size: caption.font_size,
  max_text_width: caption.max_width, safe_area: safe, cues,
  scope: 'Measured single-line font/layout bounds only; caption timing and phone readability require human review.'};
const file = path.join(root, 'qa/caption-widths.json');
fs.mkdirSync(path.dirname(file), {recursive:true});
fs.writeFileSync(file, JSON.stringify(report, null, 2) + '\n');
const longest = [...cues].sort((a,b) => b.width-a.width)[0];
console.log(JSON.stringify({count:cues.length, failed:cues.filter(c => !c.fits), longest, max_text_width:caption.max_width}, null, 2));
if (cues.some(c => !c.fits)) process.exitCode = 1;
