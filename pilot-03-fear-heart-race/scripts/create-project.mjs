// Build the B2 manifest from the actual native-rate audio alignment. All
// positions are in the skill's 1280-wide, 9:16 design plane, not a landscape crop.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const a=JSON.parse(fs.readFileSync(path.join(root,'audio/timeline.json'),'utf8'));
const cut=t=>Math.round(t*30)/30;
const starts=[0,...a.clips.slice(1).map(x=>cut(x.start)),a.duration];
const art='art/generated/';
function image(id,file,x,y,w,extra={}){return {type:'image',id,path:art+file,x,y,w,...extra};}
function text(id,value,x,y,w,size=84,color='#3d4038',extra={}){return {type:'text',id,text:value,x,y,w,size,color,...extra};}
function motion(role,reason){return {role,reason};}
const stage={x:80,y:185,w:1040,h:1480};
function shot(index,name,background,makeLayers,intent){
 const start=starts[index],end=starts[index+1],span=end-start,prefix='s'+(index+1)+'-';
 const bg=image(prefix+'background',background,0,0,1280);
 const layers=makeLayers(prefix,span);
 const grouped={actor:[],prop:[],information:[]};
 for(const l of layers){
   const role=l.type==='text'?'information':l.motion?.role || (/hero|torso|bed-base/i.test(l.id)?'actor':'prop');
   grouped[role].push(l.id);
 }
 const regions=Object.entries(grouped).filter(([,ids])=>ids.length).map(([role,ids])=>({
   id:prefix+role+'-region',role,layer_ids:ids,region:stage,
   intent:role==='actor'?'Keep the recognisable blue-bellied hero and the complete action visible above captions.':role==='prop'?'Keep the relevant prop and its full movement visible within the portrait stage.':'Keep the story-specific heading and signal marks readable above the caption band.'
 }));
 return {id:name,start,end,layers:[bg,...layers],portrait:{intent,background_ids:[bg.id],regions}};
}
const shots=[
 shot(0,'startle','room.jpg',(p,d)=>[
   text(p+'hook1','Scared?',135,210,930,140,'#a8644f'),
   text(p+'hook2',"Your heart is already racing — here's why.",135,355,940,126),
   image(p+'book','book.png',850,610,160,{motion:motion('prop','The book falls from the shelf and strikes the floor, causing the startle.'),keys:[{t:0,x:850,y:610,angle:-.08},{t:.28,x:880,y:850,angle:.10},{t:.65,x:920,y:1350,angle:1.35},{t:.88,x:908,y:1357,angle:1.43}]}),
   image(p+'hero-calm','hero-normal.png',200,630,600,{to:.32}),
   image(p+'hero-jump','hero-jump.png',200,630,600,{from:.32,to:1.15,motion:motion('actor','The hero springs upward with widened eyes and raised hands in response to the impact.'),keys:[{t:.32,y:630},{t:.61,y:500},{t:.92,y:552},{t:1.15,y:630}]}),
   image(p+'hero-chest','hero-chest.png',200,630,600,{from:1.15,motion:motion('actor','He lands and recoils with one hand on his chest after the sudden sound.'),keys:[{t:1.15,y:630},{t:1.55,y:640},{t:2.35,y:634},{t:3.15,y:640},{t:d,y:636}]})
 ],'A vertical reading nook makes the falling book, jumping hero, full hook and separate caption band visible together.'),
 shot(1,'freeze','room.jpg',(p,d)=>[
   text(p+'heading','What was that?',150,250,920,102,'#a8644f'),
   image(p+'fallen-book','book-flat.png',760,1472,300,{motion:motion('prop','The fallen book makes a final small settling movement on the floor.'),keys:[{t:0,y:1460,angle:-.035},{t:.50,y:1472,angle:0},{t:.90,y:1470,angle:.01},{t:1.2,y:1472,angle:0}]}),
   image(p+'hero-looking','hero-look.png',180,510,660,{motion:motion('actor','The hero recoils toward the sound and holds a hand to his chest.'),keys:[{t:0,x:184},{t:.55,x:180},{t:1.10,x:181}]})
 ],'A closer native portrait shows the hero frozen and looking toward the fallen book on the same floor.'),
 shot(2,'brain-alarm','paper.jpg',(p,d)=>[
   text(p+'heading','The brain sounds an alarm',135,245,940,91,'#a8644f'),
   image(p+'head','hero-head.png',200,460,800,{keys:[{t:0,x:300,y:564,w:600},{t:.85,x:200,y:460,w:800}]}),
   image(p+'brain','brain.png',425,660,350,{keys:[{t:0,x:469,y:714,w:262.5},{t:.85,x:425,y:660,w:350}]}),
   image(p+'rays','rays.png',600,775,115,{motion:motion('information','A brief pulse calls attention to the amygdala within the hero’s head.'),keys:[{t:0,x:600,y:800,w:79},{t:.45,x:600,y:787,w:104},{t:.85,x:600,y:775,w:105},{t:1.25,w:130},{t:1.65,w:105},{t:2.05,w:130},{t:d,w:115}]}),
   image(p+'amygdala','alarm-dot.png',622,800,73,{motion:motion('information','The highlighted alarm point pulses inside the illustrated brain.'),keys:[{t:0,x:617,y:819,w:49},{t:.45,x:620,y:809,w:66},{t:.85,x:622,y:800,w:65},{t:1.25,w:86},{t:1.65,w:65},{t:2.05,w:86},{t:d,w:76}]}),
   text(p+'label','amygdala',680,1180,350,73,'#a8644f')
 ],'A close view of the same tufted face contains the brain and the highlighted amygdala instead of replacing the character.'),
 shot(3,'adrenaline','paper.jpg',(p,d)=>[
   text(p+'heading','A signal, then adrenaline',135,235,940,90,'#a8644f'),
   image(p+'hero-inside','hero-adrenal.png',240,310,700),
   image(p+'signal','signal-dot.png',550,555,90,{motion:motion('information','The alarm signal travels from the brain down toward the adrenal glands.'),keys:[{t:0,x:550,y:555},{t:.6,x:558,y:695},{t:1.3,x:550,y:867},{t:2.0,x:605,y:947},{t:d,x:628,y:962}]}),
   image(p+'release','rays.png',621,912,88,{from:1.45,motion:motion('information','Small radiating marks show the adrenal release at the end of the signal.'),keys:[{t:1.45,w:65},{t:1.9,w:94},{t:2.25,w:72},{t:d,w:90}]})
 ],'The whole hero remains visible as a signal moves from head to the adrenal glands on the kidneys.'),
 shot(4,'heart-beats','paper.jpg',(p,d)=>[
   text(p+'heading','Faster & harder',140,245,930,110,'#a8644f'),
   image(p+'torso','torso-window.png',180,340,780,{keys:[{t:0,x:220,y:397,w:700},{t:.6,x:180,y:340,w:780}]}),
   image(p+'heart','heart.png',355,650,430,{motion:motion('actor','The heart contracts and expands in the hero’s blue-shirted torso.'),keys:[{t:0,x:377,y:676,w:386},{t:.28,x:337.5,y:629,w:465},{t:.55,x:355,y:650,w:430},{t:1.05,x:325,y:614,w:490},{t:1.35,x:355,y:650,w:430},{t:1.83,x:325,y:614,w:490},{t:2.1,x:355,y:650,w:430},{t:d,x:329,y:619,w:482}]})
 ],'The camera moves into the familiar blue belly and its inset, with a large beating heart centred on the portrait stage.'),
 shot(5,'blood-to-muscles','paper.jpg',(p,d)=>[
   text(p+'heading','Blood toward the muscles',135,235,940,91,'#a8644f'),
   image(p+'hero-flow','hero-flow.png',225,360,700),
   image(p+'blood-left','blood-dot.png',532.5,872.5,90,{from:.08,to:1.45,motion:motion('information','A blood pulse travels from the heart toward the left arm.'),keys:[{t:.08,x:532.5,y:872.5,alpha:.15},{t:.24,x:513.5,y:897.5,alpha:1},{t:1.1,x:362.5,y:1002.5,alpha:1},{t:1.4,x:353.5,y:1012.5,alpha:.15}]}),
   image(p+'blood-right','blood-dot.png',532.5,872.5,90,{from:.75,to:2.45,motion:motion('information','A second blood pulse travels toward the opposite arm.'),keys:[{t:.75,x:532.5,y:872.5,alpha:.15},{t:.9,x:552.5,y:897.5,alpha:1},{t:2.05,x:710.5,y:1002.5,alpha:1},{t:2.4,x:722.5,y:1012.5,alpha:.15}]}),
   image(p+'blood-leg','blood-dot.png',532.5,882.5,90,{from:1.45,motion:motion('information','A blood pulse descends toward the leg muscles.'),keys:[{t:1.45,x:532.5,y:882.5,alpha:.15},{t:1.65,x:515.5,y:916.5,alpha:1},{t:2.8,x:457.5,y:1222.5,alpha:1},{t:d,x:452.5,y:1302.5,alpha:.25}]})
 ],'The vascular paths and moving pulses are drawn on the hero, continuing toward arms and legs rather than a disconnected chart.'),
 shot(6,'breath-and-hands','paper.jpg',(p,d)=>[
   text(p+'heading','Breath & trembling',135,235,940,102,'#a8644f'),
   image(p+'arm','shake-arm.png',342.5,925,173.33,{motion:motion('actor','The free hand trembles slightly while the shoulder stays tucked behind the torso.'),keys:[{t:0,x:342.5,y:925},{t:.35,x:352,y:929},{t:.7,x:333,y:921},{t:1.05,x:352,y:929},{t:1.4,x:333,y:921},{t:1.75,x:352,y:929},{t:2.1,x:333,y:921},{t:2.45,x:352,y:929},{t:2.8,x:333,y:921},{t:3.15,x:350,y:929},{t:d,x:342.5,y:925}]}),
   image(p+'hero','hero-shake.png',245,470,650),
   image(p+'breath','breath-lines.png',730,860,150,{motion:motion('information','The breathing arcs expand and settle beside the chest.'),keys:[{t:0,w:135},{t:.55,w:160},{t:1.1,w:135},{t:1.65,w:160},{t:2.2,w:135},{t:2.75,w:160},{t:3.3,w:135},{t:d,w:150}]}),
   image(p+'shake','shake-marks.png',287,1085,135,{motion:motion('information','Small lines reinforce the visible trembling of the free hand.'),keys:[{t:0,x:287},{t:.35,x:293},{t:.7,x:283},{t:1.05,x:293},{t:1.4,x:283},{t:1.75,x:293},{t:2.1,x:283},{t:2.45,x:293},{t:2.8,x:283},{t:3.15,x:293},{t:d,x:287}]})
 ],'The hero fills the portrait while one actual arm trembles and breathing marks appear next to the chest.'),
 shot(7,'book-reveal','room.jpg',(p,d)=>[
   text(p+'heading','Only a book.',150,250,900,112,'#a8644f'),
   image(p+'book','book-flat.png',755,1470,300,{motion:motion('prop','The same book makes a small final bounce before lying still.'),keys:[{t:0,y:1456,angle:-.035},{t:.35,y:1471,angle:.012},{t:.70,y:1468,angle:0},{t:1.05,y:1470,angle:0}]}),
   image(p+'hero','hero-look.png',200,630,600)
 ],'The shot returns to the same shelf and floor so the character can see the fallen book that caused the scare.'),
 shot(8,'safe-and-slowing','room.jpg',(p,d)=>[
   text(p+'heading','Safe.',145,250,900,118,'#6c8a72'),
   image(p+'book','book-flat.png',755,1470,300),
   image(p+'hero','hero-relief.png',225,590,620),
   image(p+'heart','little-heart.png',795,880,100,{motion:motion('information','The heart pulses progressively more gently as the hero relaxes.'),keys:[{t:0,x:795,y:880,w:100},{t:.3,x:788,y:873,w:114},{t:.65,x:795,y:880,w:100},{t:1.45,x:790,y:875,w:110},{t:1.85,x:795,y:880,w:100},{t:2.9,x:791,y:876,w:108},{t:3.35,x:795,y:880,w:100},{t:4.5,x:792,y:877,w:106},{t:d,x:795,y:880,w:100}]})
 ],'Back in the nook the hero relaxes, his hand remains on his chest, and a slowing heart is visible above the fallen book.'),
 shot(9,'sleep-teaser','bedroom.jpg',(p,d)=>[
   text(p+'teaser',"Next: What happens inside you when you don't sleep?",135,230,940,130,'#3d4038'),
   image(p+'moon','moon.png',845,610,150),
   image(p+'bed','bed-base.png',150,850,900),
   image(p+'quilt','quilt.png',420,1190,500,{motion:motion('actor','The quilt lifts and settles with the awake hero’s quiet breathing.'),keys:[{t:0,y:1190},{t:1.1,y:1180},{t:2.2,y:1190},{t:3.3,y:1180},{t:4.4,y:1190},{t:5.5,y:1182},{t:d,y:1190}]})
 ],'A new bedtime view holds the entire exact next-episode question in the upper safe stage through the final frame.')
];
const p={version:1,style:'B2',width:1080,height:1920,fps:30,
  voice:{path:'audio/generated/master.wav',lead:0,tail:0,contains_sfx:true},
  captions:a.captions,shots,sfx:[],
  reference_review:{author_id:'arena-production-agent',capability:{mode:'limited',environment:'Local Linux, Node canvas, FFmpeg and PocketSphinx; no independent reviewer or human audio playback was available to the author.',limitations:[{capability:'Independent original-speed audiovisual comparison and listening',observed:'The author inspected the approved style board and portrait still, but did not independently play and hear the full reference clips or the completed mix.',impact:'B2 sample equivalence, sound acceptance, phone review and user acceptance remain pending.'}]}},
  metadata:{working_note:'The user explicitly waived a separate 20-second opening approval preview; no approval is implied.'}};
fs.writeFileSync(path.join(root,'project.json'),JSON.stringify(p,null,2)+'\n');
console.log(`Wrote ${shots.length} native portrait shots, ${p.captions.length} semantic captions, ${a.duration}s.`);
