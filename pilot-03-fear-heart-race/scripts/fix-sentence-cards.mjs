// Surgical edit of the originally delivered Pilot 03 MP4. This does not render
// the story again: it keeps the original encoded shots, replaces only the old
// subtitle strip with the matching clean paper/floor, adds sentence cards, and
// holds the already-existing teaser. The original AAC stream is copied intact.
//
// Usage: node scripts/fix-sentence-cards.mjs ORIGINAL.mp4 OUTPUT.mp4 [--prepare]
// ORIGINAL.mp4 must be the master from commit f67a4e5 (see README). --prepare
// creates card/patch PNGs for inspection and samples the strip, but skips video.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {createCanvas, loadImage, GlobalFonts} from '@napi-rs/canvas';
import {root, load} from './runtime.mjs';

const [, , sourceArg, destArg, ...options] = process.argv;
if (!sourceArg || !destArg || options.some(x => x !== '--prepare')) {
  throw Error('Usage: node scripts/fix-sentence-cards.mjs ORIGINAL.mp4 OUTPUT.mp4 [--prepare]');
}
const source = path.resolve(sourceArg), dest = path.resolve(destArg);
if (source === dest) throw Error('Source and destination must differ.');
const originalSha = '08cf06980452329c826d081fec4b597e573821403401e0b008ac86e7c51887b7';
const digest = data => crypto.createHash('sha256').update(data).digest('hex');
if (digest(fs.readFileSync(source)) !== originalSha) throw Error('Source is not the original Pilot 03 master; do not stack revisions.');
const project = JSON.parse(fs.readFileSync(path.join(root, 'project.json'), 'utf8'));
const cards = JSON.parse(fs.readFileSync(path.join(root, 'captions/sentence-cards.json'), 'utf8'));
const words = value => (value.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) || []).join(' ');
if (words(cards.cues.map(c => c.text).join(' ')) !== words(project.captions.map(c => c.text).join(' '))) throw Error('Caption wording differs from the original.');
const teaser = "Next: What happens inside you when you don't sleep?";
if (cards.cues.at(-1).text !== teaser || cards.cues.at(-1).end !== cards.duration_seconds ||
    !project.shots.at(-1).layers.some(l => l.id === 's10-teaser' && l.text === teaser)) throw Error('The full teaser must remain on the last card and last shot.');
if (cards.fps !== 30 || cards.duration_seconds !== 36.2 || project.width !== 1080 || project.height !== 1920) throw Error('Unexpected output geometry/timing.');
let end = 0;
for (const c of cards.cues) {
  if (c.start < end || c.end <= c.start || c.end > cards.duration_seconds || /[\r\n]/.test(c.text) || (c.text.match(/[.!?]/g) || []).length !== 1 || !/[.!?]$/.test(c.text)) throw Error(`Not one timed sentence: ${c.text}`);
  end = c.end;
}

const out = path.join(root, 'output/revision');
fs.mkdirSync(out, {recursive: true});
const {painter} = await load('autopilot-render.mjs');
const {fontPaths} = await load('autopilot-core.mjs');
const {bStyleCaptionLayout} = await load('b-style-portrait.mjs');
const base = {...project, base: root};
const old = bStyleCaptionLayout(base);
const scale = project.width / 1280;
// Original subtitle box runs approximately y=1470..1561. Feathered patch
// edges stay outside it, so the old text/background are completely removed.
const strip = {x: 0, y: 1445, w: 1080, h: 140, feather: 12};
const oldTop = (old.y - old.box_height / 2) * scale;
const oldBottom = (old.y + old.box_height / 2) * scale;
if (oldTop < strip.y + strip.feather || oldBottom > strip.y + strip.h - strip.feather) throw Error('The clean strip does not cover the previous caption.');
const draw = await painter({...base, captions: []}, {boundedAssets: true});
const patches = new Map();
const samplingOnly = options.includes('--prepare');
for (const [index, shot] of project.shots.entries()) {
  const first = Math.round(shot.start * cards.fps);
  const last = index === project.shots.length - 1 ? 1078 : Math.round(shot.end * cards.fps);
  const frames = samplingOnly ? [...new Set([first, Math.floor((first + last) / 2), last - 1])] : Array.from({length: last - first}, (_, i) => first + i);
  let shotHash = null, shotCanvas = null;
  for (const n of frames) {
    const t = n / cards.fps;
    await draw.prepare?.([t]);
    const frame = draw(t);
    const pixels = frame.getContext('2d').getImageData(strip.x, strip.y, strip.w, strip.h);
    const h = digest(pixels.data);
    if (shotHash && shotHash !== h) throw Error(`Moving picture intersects the old caption strip in ${shot.id}, frame ${n}; refusing a static repair.`);
    if (!shotHash) {
      shotHash = h;
      const patch = createCanvas(strip.w, strip.h), ctx = patch.getContext('2d');
      // A short alpha ramp prevents a colour seam where a decoded H.264 frame
      // meets the clean original artwork. The old caption remains fully covered.
      for (let y = 0; y < strip.h; y++) {
        const a = Math.min(1, y / strip.feather, (strip.h - 1 - y) / strip.feather);
        for (let x = 0; x < strip.w; x++) pixels.data[(y * strip.w + x) * 4 + 3] = Math.round(255 * Math.max(0, a));
      }
      ctx.putImageData(pixels, 0, 0);
      shotCanvas = patch;
    }
  }
  if (!patches.has(shotHash)) {
    const file = path.join(out, `clean-${shotHash.slice(0, 12)}.png`);
    fs.writeFileSync(file, shotCanvas.toBuffer('image/png'));
    patches.set(shotHash, {file, ranges: [], shots: []});
  }
  patches.get(shotHash).ranges.push({start_frame: first, end_frame: index === project.shots.length - 1 ? Math.round(cards.duration_seconds * cards.fps) : last});
  patches.get(shotHash).shots.push(shot.id);
  console.log(`${shot.id}: ${samplingOnly ? 'sampled' : 'checked'} ${frames.length} clean-strip frames`);
}

// One opaque, consistently bordered ivory card style, with enough room for up
// to two lines in the SAME card. The lower edge is 500 px above the bottom;
// x=80..920 also leaves the right-hand action-button rail clear.
if (!GlobalFonts.registerFromPath(fontPaths(base).caption, 'RevisionNotoSans')) throw Error('Noto Sans registration failed.');
const style = {font: 'Noto Sans', weight: 600, font_size_px: 57, line_height_px: 74,
  fill: '#fffaf0', ink: '#30322b', border: '#5f5b50', border_width_px: 3,
  max_card_width_px: 840, horizontal_padding_px: 31, vertical_padding_px: 20,
  center_x_px: 500, bottom_px: 1420, overlay_y_px: 1180, overlay_height_px: 240};
const safe = {left: 65, right: 928, top: 154, bottom: 1440};
const measurements = [];
const cardFiles = [];
for (const [index, cue] of cards.cues.entries()) {
  const canvas = createCanvas(project.width, style.overlay_height_px), ctx = canvas.getContext('2d');
  ctx.font = `${style.weight} ${style.font_size_px}px RevisionNotoSans`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const maxText = style.max_card_width_px - style.horizontal_padding_px * 2;
  const measure = text => ctx.measureText(text).width;
  let lines = [cue.text];
  if (measure(cue.text) > maxText) {
    const tokens = cue.text.split(' '), candidates = [];
    for (let i = 1; i < tokens.length; i++) {
      const split = [tokens.slice(0, i).join(' '), tokens.slice(i).join(' ')];
      const widths = split.map(measure);
      if (Math.max(...widths) <= maxText) candidates.push({split, balance: Math.abs(widths[0] - widths[1])});
    }
    if (!candidates.length) throw Error(`Sentence needs more than two lines at readable size: ${cue.text}`);
    candidates.sort((a, b) => a.balance - b.balance);
    lines = candidates[0].split;
  }
  const widths = lines.map(measure);
  const boxWidth = Math.ceil(Math.max(...widths) + style.horizontal_padding_px * 2);
  const boxHeight = lines.length * style.line_height_px + style.vertical_padding_px * 2;
  const box = {left: style.center_x_px - boxWidth / 2, right: style.center_x_px + boxWidth / 2,
    top: style.bottom_px - boxHeight, bottom: style.bottom_px, width: boxWidth, height: boxHeight};
  const margin = style.border_width_px / 2 + 1;
  const fits = box.left - margin >= safe.left && box.right + margin <= safe.right && box.top - margin >= safe.top && box.bottom + margin <= safe.bottom;
  if (!fits || lines.join(' ') !== cue.text) throw Error(`Card does not fit safe bounds: ${cue.text}`);
  ctx.beginPath(); ctx.roundRect(box.left, box.top - style.overlay_y_px, box.width, box.height, 17);
  ctx.fillStyle = style.fill; ctx.fill(); ctx.lineWidth = style.border_width_px; ctx.strokeStyle = style.border; ctx.stroke();
  ctx.fillStyle = style.ink;
  lines.forEach((line, i) => ctx.fillText(line, style.center_x_px,
    box.top - style.overlay_y_px + style.vertical_padding_px + (i + 0.5) * style.line_height_px));
  const file = path.join(out, `card-${String(index + 1).padStart(2, '0')}.png`);
  fs.writeFileSync(file, canvas.toBuffer('image/png'));
  cardFiles.push(file);
  measurements.push({text: cue.text, start: cue.start, end: cue.end, lines, line_widths_px: widths.map(x => +x.toFixed(2)), box, fits});
}
const stamp = (seconds, vtt = false) => {
  const ms = Math.round(seconds * 1000), hh = Math.floor(ms / 3600000), mm = Math.floor(ms / 60000) % 60, ss = Math.floor(ms / 1000) % 60;
  return `${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}:${String(ss).padStart(2,'0')}${vtt ? '.' : ','}${String(ms % 1000).padStart(3,'0')}`;
};
fs.writeFileSync(path.join(out, 'captions.srt'), cards.cues.map((c, i) => `${i + 1}\n${stamp(c.start)} --> ${stamp(c.end)}\n${c.text}\n`).join('\n'));
fs.writeFileSync(path.join(out, 'captions.vtt'), 'WEBVTT\n\n' + cards.cues.map(c => `${stamp(c.start,true)} --> ${stamp(c.end,true)}\n${c.text}\n`).join('\n'));
const layout = {scope: 'Measured card and glyph layout on the 1080x1920 encoded canvas; actual caption timing and in-app chrome still require human review.',
  source_sha256: originalSha, duration_seconds: cards.duration_seconds, frame_rate: cards.fps,
  safe_rectangle_px: safe, style, strip, original_box_y_px: [oldTop, oldBottom],
  old_strip_proof: samplingOnly ? 'sampled' : 'all 1078 original frames',
  patches: [...patches.values()].map(({file, ranges, shots}) => ({file: path.basename(file), ranges, shots})), cues: measurements};
fs.writeFileSync(path.join(out, 'caption-layout.json'), JSON.stringify(layout, null, 2) + '\n');
console.log(`Prepared ${cards.cues.length} full-sentence cards with ${patches.size} background repairs.`);
if (samplingOnly) process.exit(0);

// Build ONE transparent overlay stream. Each PNG contains the old-caption
// repair plus the current card; the concat durations are exact frame counts.
// This avoids keeping fourteen simultaneous image streams in FFmpeg memory.
const holdStartFrame = 1065, outputFrames = Math.round(cards.duration_seconds * cards.fps);
const patchList = [...patches.values()];
const images = new Map();
async function stateFile(patchIndex, cueIndex) {
  const key = `${patchIndex}-${cueIndex}`;
  if (images.has(key)) return images.get(key);
  const height = strip.y + strip.h - style.overlay_y_px;
  const canvas = createCanvas(project.width, height), ctx = canvas.getContext('2d');
  ctx.drawImage(await loadImage(patchList[patchIndex].file), 0, strip.y - style.overlay_y_px);
  if (cueIndex >= 0) ctx.drawImage(await loadImage(cardFiles[cueIndex]), 0, 0);
  const file = path.join(out, `overlay-${key}.png`);
  fs.writeFileSync(file, canvas.toBuffer('image/png'));
  images.set(key, file);
  return file;
}
const runs = [];
for (let n = 0; n < outputFrames; n++) {
  const t = n / cards.fps;
  const patchIndex = patchList.findIndex(p => p.ranges.some(r => n >= r.start_frame && n < r.end_frame));
  const cueIndex = cards.cues.findIndex(c => t >= c.start && t < c.end);
  if (patchIndex < 0) throw Error(`No clean-caption patch at frame ${n}`);
  const key = `${patchIndex}-${cueIndex}`;
  if (runs.at(-1)?.key === key) runs.at(-1).frames++;
  else runs.push({key, patchIndex, cueIndex, frames:1});
}
const lines = ['ffconcat version 1.0'];
for (const run of runs) {
  const file = await stateFile(run.patchIndex, run.cueIndex);
  lines.push(`file '${path.basename(file)}'`, 'option framerate 30', `duration ${(run.frames / cards.fps).toFixed(9)}`);
}
// The final repeated still provides the concat demuxer's duration sentinel.
lines.push(`file '${path.basename(await stateFile(runs.at(-1).patchIndex, runs.at(-1).cueIndex))}'`, 'option framerate 30');
const concat = path.join(out, 'overlays.ffconcat');
fs.writeFileSync(concat, lines.join('\n') + '\n');

// Explicitly hold an existing, visible teaser frame from 35.47 s to 36.20 s.
// This also covers the rounded 0:36 mark. Audio packets remain untouched.
const filters = [`[0:v]trim=end_frame=${holdStartFrame},setpts=N/(30*TB),fps=30,tpad=stop_mode=clone:stop=${outputFrames-holdStartFrame}[base]`,
  '[1:v]fps=30,format=rgba[cards]',
  `[base][cards]overlay=x=0:y=${style.overlay_y_px}:shortest=1,format=yuv420p[v]`];
const args = ['-hide_banner','-loglevel','error','-y','-filter_complex_threads','2','-i',source,
  '-f','concat','-safe','0','-i',concat,'-filter_complex',filters.join(';'),'-map','[v]','-map','0:a:0',
  '-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p','-threads','4',
  '-r','30','-frames:v',String(outputFrames),'-c:a','copy','-t',String(cards.duration_seconds),'-movflags','+faststart',dest];
fs.mkdirSync(path.dirname(dest), {recursive:true});
console.log(`Encoding the existing footage with ${runs.length} overlay intervals; original AAC is copied without remixing.`);
const result = spawnSync(process.env.FFMPEG, args, {stdio:'inherit'});
if (result.error || result.status !== 0) throw Error(`FFmpeg failed: ${result.error?.message || result.signal || result.status}`);
const probe = spawnSync(process.env.FFPROBE, ['-v','error','-show_streams','-of','json',dest], {encoding:'utf8'});
if (probe.error || probe.status !== 0) throw Error('Could not probe the revised MP4.');
const streams = JSON.parse(probe.stdout).streams;
const video = streams.find(s => s.codec_type === 'video'), audio = streams.find(s => s.codec_type === 'audio');
if (!video || Number(video.nb_frames) !== outputFrames || video.r_frame_rate !== '30/1' || Math.abs(Number(video.duration) - cards.duration_seconds) > .001 || !audio || audio.codec_name !== 'aac') {
  throw Error('Output frame rate/count, duration or AAC stream is incorrect; do not deliver this file.');
}
console.log(`Revised MP4: ${dest} (${fs.statSync(dest).size} bytes, SHA-256 ${digest(fs.readFileSync(dest))})`);
