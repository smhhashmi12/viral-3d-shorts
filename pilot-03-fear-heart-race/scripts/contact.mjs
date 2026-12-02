// Internal still inspection only. This does not create a user-approval preview.
import fs from 'node:fs';
import path from 'node:path';
import {createCanvas} from '@napi-rs/canvas';
import {root,load} from './runtime.mjs';
const {loadProject}=await load('autopilot-core.mjs');
const {painter}=await load('autopilot-render.mjs');
const p=loadProject(path.join(root,'project.json'));
const draw=await painter(p,{boundedAssets:true});
const times=[.12,.72,1.6,5.25,7.8,10.7,13.0,16.2,20.0,23.0,26.0,29.5,32.3,35.9,35.933333-1/30];
const sw=270,sh=480,canvas=createCanvas(sw*3,sh*Math.ceil(times.length/3)),c=canvas.getContext('2d');
for(let i=0;i<times.length;i++){await draw.prepare([times[i]]);c.drawImage(draw(times[i]),(i%3)*sw,Math.floor(i/3)*sh,sw,sh);}
fs.mkdirSync(path.join(root,'output'),{recursive:true});
fs.writeFileSync(path.join(root,'output','creative-contact.png'),canvas.toBuffer('image/png'));
console.log('Internal contact sheet saved; it is not a motion, audio, approval or platform review.');
