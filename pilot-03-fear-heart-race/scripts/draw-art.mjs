// Original, deterministic layered artwork for this short; no stock or B2 sample art.
// Hero proportions and identifying features refer to our own Pilot 02 hero.
import fs from 'node:fs';
import path from 'node:path';
import {createCanvas} from '@napi-rs/canvas';
import {fileURLToPath} from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'art/generated'); fs.mkdirSync(out, {recursive: true});
const C = {ink:'#3d4038', line:'#4a4940', paper:'#f4f0e5', cream:'#faf5e9', skin:'#f7d7b9',
  blue:'#507aab', blueDark:'#3f6795', blueLight:'#93b1be', coral:'#bf7363', heart:'#c96d5f',
  rust:'#a8644f', gold:'#d7ab5e', sage:'#91a48f', plum:'#926c72', brown:'#655448', floor:'#deceb1'};
const rng = (() => {let v=20110317; return () => ((v=(v*1664525+1013904223)>>>0)/2**32);})();
function paint(w,h,draw,name,format='png') { const canvas=createCanvas(w,h), c=canvas.getContext('2d'); c.lineCap='round'; c.lineJoin='round'; draw(c,w,h); fs.writeFileSync(path.join(out,name+'.'+(format==='jpeg'?'jpg':'png')), canvas.toBuffer(format==='jpeg'?'image/jpeg':'image/png', ...(format==='jpeg'?[86]:[]))); }
function stroke(c,color=C.ink,width=5){c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();}
function oval(c,x,y,rx,ry,fill,outline=C.ink,width=5,angle=0){c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(outline)stroke(c,outline,width);}
function line(c,pts,color=C.ink,width=5){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));stroke(c,color,width);}
function curve(c,points,color=C.ink,width=5){c.beginPath();c.moveTo(points[0],points[1]);c.bezierCurveTo(...points.slice(2));stroke(c,color,width);}
function rect(c,x,y,w,h,fill,outline=C.ink,width=4,r=2){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(outline)stroke(c,outline,width);}
function paper(c,w,h) {
 c.fillStyle=C.paper;c.fillRect(0,0,w,h);
 const wash=c.createLinearGradient(0,0,w,h);wash.addColorStop(0,'rgba(255,252,239,.20)');wash.addColorStop(.62,'rgba(228,214,184,.06)');wash.addColorStop(1,'rgba(197,172,129,.09)');c.fillStyle=wash;c.fillRect(0,0,w,h);
 for(let i=0;i<1850;i++){const x=rng()*w,y=rng()*h; c.fillStyle=i%3?'rgba(105,91,69,.027)':'rgba(255,255,250,.20)';c.fillRect(x,y,.7+rng()*1.5,.6+rng()*2.5);}
}
function floor(c){
 c.fillStyle=C.floor;c.beginPath();c.moveTo(0,1575);c.quadraticCurveTo(600,1562,1280,1576);c.lineTo(1280,2276);c.lineTo(0,2276);c.closePath();c.fill();
 line(c,[[0,1575],[345,1569],[716,1573],[1280,1576]],'#978775',3);
 for(let j=0;j<8;j++){let y=1624+j*91;line(c,[[0,y],[390,y-4],[810,y+3],[1280,y-1]],'rgba(124,106,85,.13)',1.3);}
}
function room(c){
 // A reading nook, designed for this story rather than the B2 phone example.
 c.fillStyle='rgba(216,203,178,.16)';c.fillRect(60,290,720,1275);
 line(c,[[73,290],[71,1568]],'rgba(119,107,88,.22)',3);
 // Pictures are background dressing, not the source of the sound.
 rect(c,145,585,275,215,'#e8e0ce','#948d7b',3,1);rect(c,158,600,249,184,'#e7dfca','#b8ae99',1,1);
 c.beginPath();c.moveTo(190,741);c.lineTo(252,682);c.lineTo(293,714);c.lineTo(350,651);c.lineTo(390,744);c.closePath();c.fillStyle='#b6c0ad';c.fill();
 oval(c,211,635,16,16,'#ddbb7f',null);
 // Shelf and three surviving books; the coral book is a separate moving prop.
 rect(c,858,836,232,22,'#9d8168',C.line,4,1);
 line(c,[[883,858],[892,906]],'#8f806d',4); line(c,[[1062,858],[1052,906]],'#8f806d',4);
 rect(c,881,686,44,147,'#889f91',C.line,3,2);line(c,[[890,712],[917,711]],'#e9e3d0',3);
 rect(c,929,724,44,109,'#d5ac80',C.line,3,2);line(c,[[939,739],[963,740]],'#f4e9d0',3);
 c.save();c.translate(1001,835);c.rotate(-.12);rect(c,0,-137,43,137,'#a8b9b3',C.line,3,2);c.restore();
 // Low plant; the figure and book remain the clear actors.
 c.beginPath();c.moveTo(1010,1490);c.lineTo(1022,1564);c.lineTo(1082,1564);c.lineTo(1094,1490);c.closePath();c.fillStyle='#c18c6c';c.fill();stroke(c,C.line,3);
 for(const [sx,sy,ex,ey] of [[1054,1490,1022,1402],[1054,1490,1093,1395],[1054,1490,1051,1374]]){curve(c,[sx,sy,sx-10,sy-60,ex,ey+30,ex,ey], '#728c72',4);oval(c,ex,ey,14,28,'#91a48f','#748971',2,.4);}
 floor(c);
}
function plain(c){
 // Quiet diagram stage on the same paper; pencil arcs make it a physical page.
 line(c,[[89,510],[86,1380]],'rgba(162,148,122,.12)',2);
 line(c,[[1110,430],[1117,1370]],'rgba(162,148,122,.12)',2);
 for(let i=0;i<18;i++){let x=110+rng()*1000,y=430+rng()*1000;oval(c,x,y,1,1,'rgba(115,99,77,.12)',null);}
}
function bedroom(c){
 c.fillStyle='rgba(215,203,180,.16)';c.fillRect(0,420,1280,1150);
 rect(c,820,560,230,290,'#c7d4cf','#777e72',4,2);
 line(c,[[935,562],[935,848]],'#8d9588',3);line(c,[[823,710],[1047,710]],'#8d9588',3);
 oval(c,983,621,5,5,'#faf0d6',null);oval(c,875,650,4,4,'#faf0d6',null);
 // small bedside table stays in the environment
 rect(c,120,1370,170,32,'#ad9275',C.line,4,2);line(c,[[146,1402],[145,1568]],'#8c7563',5);line(c,[[260,1402],[260,1568]],'#8c7563',5);
 rect(c,182,1300,18,72,'#b8a68a',C.line,3);c.beginPath();c.moveTo(152,1300);c.lineTo(230,1300);c.lineTo(216,1260);c.lineTo(165,1260);c.closePath();c.fillStyle='#e1c48e';c.fill();stroke(c,C.line,3);
 floor(c);
}
paint(1280,2276,(c,w,h)=>{paper(c,w,h);room(c)},'room','jpeg');
paint(1280,2276,(c,w,h)=>{paper(c,w,h);plain(c)},'paper','jpeg');
paint(1280,2276,(c,w,h)=>{paper(c,w,h);bedroom(c)},'bedroom','jpeg');

function hair(c,cx,cy,scale=1){
 c.beginPath();c.moveTo(cx-51*scale,cy-91*scale);c.lineTo(cx-31*scale,cy-121*scale);c.lineTo(cx-9*scale,cy-101*scale);c.lineTo(cx+14*scale,cy-127*scale);c.lineTo(cx+42*scale,cy-99*scale);c.quadraticCurveTo(cx+25*scale,cy-82*scale,cx-47*scale,cy-80*scale);c.closePath();c.fillStyle='#5b4034';c.fill();stroke(c,C.ink,4*scale);
}
function drawFace(c,cx,cy,mode='normal',scale=1){
 const s=scale;
 oval(c,cx,cy,126*s,117*s,C.skin,C.ink,5*s);
 // A very faint side wash leaves a paper/ink finish, rather than glossy 3D.
 c.save();c.beginPath();c.ellipse(cx,cy,125*s,116*s,0,0,Math.PI*2);c.clip();c.globalAlpha=.08;oval(c,cx+74*s,cy+10*s,42*s,90*s,'#b56e52',null);c.restore();
 hair(c,cx,cy,s);
 const wide=mode==='jump'||mode==='chest'||mode==='look'||mode==='flow'||mode==='shake';
 const closed=mode==='relief'||mode==='sleep';
 for(const sign of [-1,1]){
   const ex=cx+sign*45*s, ey=cy+9*s;
   if(closed){curve(c,[ex-15*s,ey,ex-4*s,ey+8*s,ex+7*s,ey+8*s,ex+16*s,ey],C.ink,4*s);}
   else {oval(c,ex,ey,wide?17*s:12*s,wide?23*s:15*s,'#fffaf0',C.ink,3*s);oval(c,ex+(mode==='look'?5:0)*s,ey+2*s,wide?6*s:5*s,wide?8*s:6*s,C.ink,null);}
   if(mode!=='sleep') line(c,[[ex-14*s,ey-(wide?32:25)*s],[ex+14*s,ey-(wide?36:26)*s]],C.ink,3.5*s);
 }
 line(c,[[cx+2*s,cy+26*s],[cx-4*s,cy+38*s],[cx+6*s,cy+39*s]],C.ink,3*s);
 if(wide) {oval(c,cx,cy+70*s,13*s,20*s,'#743f3e',C.ink,3*s);oval(c,cx,cy+78*s,7*s,5*s,'#e78d7c',null);}
 else if(closed) curve(c,[cx-24*s,cy+66*s,cx-12*s,cy+81*s,cx+13*s,cy+81*s,cx+25*s,cy+64*s],C.ink,4*s);
 else line(c,[[cx-16*s,cy+70*s],[cx+16*s,cy+70*s]],C.ink,4*s);
}
function drawHero(c,mode='normal'){
 // 600×1000 coordinate plane: the original round head, tuft, blue oval belly
 // and slender dark limbs are retained, redrawn in B2's quieter line grammar.
 const jump=mode==='jump', handChest=['chest','look','relief','flow','shake'].includes(mode);
 const feet=jump?[[202,899],[406,861]]:[[221,927],[383,927]];
 curve(c,[250,651,234,752,feet[0][0]-8,850,feet[0][0],feet[0][1]],C.ink,9);
 curve(c,[350,651,369,752,feet[1][0]+7,850,feet[1][0],feet[1][1]],C.ink,9);
 oval(c,feet[0][0]-5,feet[0][1]+5,30,10,'#5e524a',C.ink,3);
 oval(c,feet[1][0]+8,feet[1][1]+5,30,10,'#5e524a',C.ink,3);
 // A short neck physically joins the round head and the familiar blue belly.
 rect(c,284,337,32,70,C.skin,C.ink,4,8);
 // left arm behind the belly
 if(jump){curve(c,[187,424,133,400,120,320,104,275],C.ink,9);oval(c,104,275,13,13,C.skin,C.ink,3);}
 else if(mode!=='shake') {curve(c,[192,427,146,475,137,550,126,619],C.ink,9);oval(c,126,619,13,13,C.skin,C.ink,3);}
 // right arm behind the belly unless it lands on the chest
 if(jump){curve(c,[411,425,464,388,473,318,489,278],C.ink,9);oval(c,489,278,13,13,C.skin,C.ink,3);}
 else if(!handChest){curve(c,[411,430,458,480,466,557,478,625],C.ink,9);oval(c,478,625,13,13,C.skin,C.ink,3);}
 oval(c,300,541,145,156,C.blue,C.ink,5);
 curve(c,[194,487,170,567,201,638,226,664],'rgba(241,235,214,.25)',5);
 // A hint of a drawn collar joins the familiar big head to the belly.
 line(c,[[265,397],[300,410],[337,397]],C.ink,4);
 drawFace(c,300,240,mode);
 if(handChest){curve(c,[410,433,475,457,451,523,352,531],C.ink,9);oval(c,349,531,16,14,C.skin,C.ink,4);line(c,[[337,527],[355,528]],'rgba(100,72,55,.45)',2);}
}
for(const m of ['normal','jump','chest','look','relief','shake']) paint(600,1000,c=>drawHero(c,m),'hero-'+m);
paint(160,240,c=>{curve(c,[102,7,56,55,47,130,36,199],C.ink,9);oval(c,36,199,13,13,C.skin,C.ink,3)},'shake-arm');
paint(600,1000,c=>{
 drawHero(c,'chest');
 // Visible blood routes lead away from the chest and continue to the limbs.
 c.save();c.globalAlpha=.82;
 curve(c,[300,475,250,505,202,530,151,589],C.coral,8);
 curve(c,[300,475,355,505,408,535,448,590],C.coral,8);
 curve(c,[300,475,260,585,251,704,224,851],C.coral,8);
 curve(c,[300,475,339,586,348,707,379,851],C.coral,8);
 oval(c,298,493,18,17,C.heart,C.cream,3);c.restore();
},'hero-flow');
paint(650,650,c=>{
 // Same hero's face, in close-up. The brain is a separate animated layer.
 oval(c,325,338,245,235,C.skin,C.ink,7);
 c.save();c.beginPath();c.ellipse(325,338,244,234,0,0,Math.PI*2);c.clip();c.globalAlpha=.08;oval(c,479,361,74,178,'#b56e52',null);c.restore();
 hair(c,325,322,1.8);
 for(const sign of [-1,1]){let ex=325+sign*82;oval(c,ex,430,29,36,'#fffaf0',C.ink,5);oval(c,ex,431,10,13,C.ink,null);line(c,[[ex-26,379],[ex+26,371]],C.ink,5);}
 line(c,[[330,459],[318,479],[335,481]],C.ink,4);oval(c,325,537,21,27,'#743f3e',C.ink,4);
},'hero-head');
function smallBrain(c,x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s);
 c.beginPath();c.moveTo(45,130);c.bezierCurveTo(5,110,15,61,48,48);c.bezierCurveTo(52,15,94,10,115,27);c.bezierCurveTo(139,2,176,19,182,45);c.bezierCurveTo(217,50,230,84,211,110);c.bezierCurveTo(220,143,179,160,153,151);c.bezierCurveTo(131,172,96,163,87,153);c.bezierCurveTo(61,161,39,146,45,130);c.closePath();c.fillStyle='#dfb8ad';c.fill();stroke(c,C.ink,4);
 curve(c,[65,58,45,70,71,79,60,96],C.rust,4);curve(c,[100,38,79,53,107,65,91,82],C.rust,4);curve(c,[130,36,150,49,126,63,147,75],C.rust,4);curve(c,[170,63,191,78,164,86,184,104],C.rust,4);curve(c,[91,112,100,90,119,109,114,139],C.rust,4);curve(c,[151,93,137,111,161,121,151,143],C.rust,4);
 c.restore();
}
paint(240,180,c=>smallBrain(c,2,2,1),'brain');
paint(100,100,c=>{oval(c,50,50,26,26,C.coral,C.ink,3);oval(c,43,43,8,7,'#efd5c2',null);},'alarm-dot');
paint(150,150,c=>{
 for(let i=0;i<8;i++){const a=i*Math.PI/4;line(c,[[75+43*Math.cos(a),75+43*Math.sin(a)],[75+62*Math.cos(a),75+62*Math.sin(a)]],C.rust,4)}
},'rays');
paint(600,1000,c=>{
 drawHero(c,'chest');
 // Small cutaways stay within the hero rather than becoming free-floating cards.
 c.save();c.globalAlpha=.94;smallBrain(c,247,147,.45);
 oval(c,300,580,101,101,'#e8dccb',C.ink,3);
 // Kidneys as recognizable bean silhouettes with the adrenal caps above.
 for(const sign of [-1,1]){
   c.save();c.translate(300+sign*46,602);c.scale(sign,1);
   c.beginPath();c.moveTo(0,-28);c.bezierCurveTo(-32,-41,-45,-12,-35,18);c.bezierCurveTo(-27,42,3,43,13,19);c.bezierCurveTo(3,13,-1,1,0,-28);c.closePath();c.fillStyle=C.plum;c.fill();stroke(c,C.ink,3);
   c.beginPath();c.moveTo(-37,-34);c.lineTo(-21,-52);c.lineTo(3,-35);c.closePath();c.fillStyle=C.gold;c.fill();stroke(c,C.ink,3);c.restore();
 }
 c.restore();
 // The hand remains in front of the cutaway so the chest contact reads.
 curve(c,[410,433,475,453,455,502,360,512],C.ink,9);oval(c,357,512,16,14,C.skin,C.ink,4);
},'hero-adrenal');
paint(800,1080,c=>{
 // A blue-shirted torso, framed as the hero's own body rather than a card.
 rect(c,325,30,150,145,C.skin,C.ink,5,35);
 c.beginPath();c.moveTo(190,138);c.bezierCurveTo(100,196,80,420,93,635);c.bezierCurveTo(102,863,198,1020,400,1020);c.bezierCurveTo(602,1020,698,863,707,635);c.bezierCurveTo(720,420,700,196,610,138);c.quadraticCurveTo(400,177,190,138);c.closePath();c.fillStyle=C.blue;c.fill();stroke(c,C.ink,7);
 line(c,[[302,142],[400,184],[499,142]],C.ink,5);
 oval(c,400,565,256,310,'#ecdfcd',C.ink,5);
 c.beginPath();c.ellipse(400,565,281,334,0,-2.65,-.45);stroke(c,'rgba(250,243,218,.35)',6);
},'torso-window');
paint(500,600,c=>{
 // Hand-drawn simplified heart with vessels, not an anatomical model.
 c.beginPath();c.moveTo(230,138);c.bezierCurveTo(223,96,205,68,214,27);c.lineTo(248,27);c.bezierCurveTo(247,70,269,82,280,127);c.closePath();c.fillStyle='#af594e';c.fill();stroke(c,C.ink,5);
 c.beginPath();c.moveTo(287,152);c.bezierCurveTo(303,95,328,76,348,65);c.lineTo(368,88);c.bezierCurveTo(341,112,328,135,326,167);c.closePath();c.fillStyle='#c7806b';c.fill();stroke(c,C.ink,5);
 c.beginPath();c.moveTo(250,159);c.bezierCurveTo(176,83,62,121,69,242);c.bezierCurveTo(76,355,155,443,250,535);c.bezierCurveTo(346,447,430,361,432,244);c.bezierCurveTo(434,126,324,91,250,159);c.closePath();c.fillStyle=C.heart;c.fill();stroke(c,C.ink,6);
 curve(c,[250,160,213,210,252,278,223,345],C.rust,5);curve(c,[107,211,112,165,157,151,179,165],'rgba(255,230,208,.70)',9);
 curve(c,[334,228,361,246,367,291,345,325],'rgba(116,57,51,.28)',6);
},'heart');
paint(120,120,c=>{
 c.beginPath();c.moveTo(60,18);c.bezierCurveTo(50,2,21,9,22,35);c.bezierCurveTo(22,59,45,79,60,96);c.bezierCurveTo(77,79,99,57,98,35);c.bezierCurveTo(98,9,70,1,60,18);c.closePath();c.fillStyle=C.heart;c.fill();stroke(c,C.ink,3);
},'little-heart');
paint(80,80,c=>{oval(c,40,40,19,19,'#cc7868',C.cream,3);oval(c,34,33,5,5,'#f4d4bd',null)},'blood-dot');
paint(80,80,c=>{oval(c,40,40,16,16,C.gold,C.cream,3);oval(c,34,33,5,5,'#fff4d8',null)},'signal-dot');
paint(210,180,c=>{
 // Small action marks around a shaking hand.
 curve(c,[55,16,35,40,76,52,54,78],C.rust,5);curve(c,[115,12,94,34,135,46,114,73],C.rust,5);curve(c,[169,18,148,40,185,51,164,74],C.rust,5);
},'shake-marks');
paint(200,220,c=>{
 curve(c,[35,165,93,148,95,79,43,63],C.blueLight,6);curve(c,[72,185,152,166,153,57,76,35],C.blueLight,5);curve(c,[116,201,196,171,195,47,120,20],C.blueLight,4);
},'breath-lines');
paint(190,230,c=>{
 // Upright coral book, its cover and pages move as one object.
 c.save();c.translate(8,6);
 rect(c,20,6,145,210,C.coral,C.ink,5,3);rect(c,9,15,23,196,'#f0dfc9',C.ink,4,2);
 line(c,[[43,30],[150,30]],'#eac9b5',3);line(c,[[43,44],[122,44]],'#eac9b5',2);line(c,[[13,41],[26,40]],'#c8b7a1',2);c.restore();
},'book');
paint(330,150,c=>{
 c.save();c.translate(14,22);c.rotate(-.04);
 rect(c,4,63,274,31,C.coral,C.ink,5,2);rect(c,23,45,248,31,'#f1e1cc',C.ink,4,2);
 line(c,[[27,54],[263,54]],'#bca994',2);line(c,[[27,63],[263,63]],'#d0bfa9',2);c.restore();
},'book-flat');
paint(160,160,c=>{
 c.beginPath();c.arc(80,80,60,Math.PI*.4,Math.PI*1.6);c.bezierCurveTo(36,59,45,112,91,113);c.bezierCurveTo(114,111,128,96,135,78);c.arc(80,80,60,0,Math.PI*.4);c.closePath();c.fillStyle='#d8b774';c.fill();stroke(c,C.ink,4);
},'moon');
paint(900,700,c=>{
 // Bed frame, pillow and the hero awake at night; the quilt is separate.
 line(c,[[43,573],[851,573]],C.ink,7);rect(c,82,376,734,197,'#caa887',C.ink,5,10);
 rect(c,108,360,707,110,'#f5e7d4',C.ink,4,16);rect(c,170,286,285,125,'#f7eee0',C.ink,4,25);
 drawFace(c,304,290,'normal',.82);
 line(c,[[82,573],[82,632]],C.ink,7);line(c,[[816,573],[816,632]],C.ink,7);
},'bed-base');
paint(650,300,c=>{
 c.beginPath();c.moveTo(15,88);c.bezierCurveTo(100,36,244,31,310,48);c.bezierCurveTo(390,65,520,58,630,83);c.lineTo(630,260);c.lineTo(15,260);c.closePath();c.fillStyle='#83a3b2';c.fill();stroke(c,C.ink,5);
 curve(c,[28,119,180,99,394,110,617,119],'rgba(250,241,218,.60)',4);
 for(const x of [95,195,295,395,495,595])line(c,[[x,183],[x+12,184]],'rgba(75,104,113,.50)',3);
},'quilt');
console.log(`Wrote original layered drawings to ${out}`);
