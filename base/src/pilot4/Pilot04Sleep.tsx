import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Voice} from '../core/audio';
import {POSE, type SPose} from '../stickkit/stick';
import {BrainBuddy} from '../cast/BrainBuddy';
import {PaintedStage, type StageProps} from '../engine/stage';
import {TimedCaptions, type TimedWords} from '../engine/captions';
import wordsData from '../../../pilot-04-sleep/words.json';

type SceneId='hook'|'attention'|'pressure'|'adenosine'|'clock'|'lapses'|'immune'|'stumble'|'routine'|'outro';
type Scene={id:SceneId;from:number;to:number;set:'room'|'outdoors'|'town';mood:'sleepy'|'worried'|'thinking'|'shocked'|'neutral';x:number;cameraZ:number;pose:keyof typeof POSE};
const SCENES:Scene[]=[
  {id:'hook',from:0,to:118,set:'room',mood:'sleepy',x:-0.4,cameraZ:24,pose:'stress'},
  {id:'attention',from:118,to:282,set:'outdoors',mood:'worried',x:-0.7,cameraZ:23,pose:'point'},
  {id:'pressure',from:282,to:321,set:'room',mood:'thinking',x:-1,cameraZ:22,pose:'think'},
  {id:'adenosine',from:321,to:410,set:'town',mood:'thinking',x:-1,cameraZ:22,pose:'present'},
  {id:'clock',from:410,to:543,set:'outdoors',mood:'thinking',x:-0.6,cameraZ:25,pose:'pointUp'},
  {id:'lapses',from:543,to:714,set:'town',mood:'sleepy',x:-0.6,cameraZ:24,pose:'stress'},
  {id:'immune',from:714,to:794,set:'outdoors',mood:'neutral',x:-0.6,cameraZ:24,pose:'shrug'},
  {id:'stumble',from:794,to:923,set:'room',mood:'worried',x:-1.1,cameraZ:23,pose:'sitShocked'},
  {id:'routine',from:923,to:1142,set:'room',mood:'thinking',x:0.2,cameraZ:23,pose:'sitThink'},
  {id:'outro',from:1142,to:1174,set:'room',mood:'sleepy',x:0,cameraZ:22,pose:'shrug'},
];
const wordTimings=wordsData as TimedWords & {durationSeconds:number};
const CAMERA=(z:number,from:number,to:number):StageProps['cameraKeys']=>{
  const span=to-from;
  const stops=[0,0.24,0.49,0.74,1];
  return stops.map((t,i)=>({
    frame:Math.round(from+span*t),
    position:[-0.65+0.34*i,7.2+0.12*Math.sin(i*0.8),z+3-2.8*t] as const,
    target:[-0.75+0.38*i,5.35+0.08*Math.sin(i),0] as const,
    fov:36-6*t,move:i===0?'push' as const:'orbit' as const,
  }));
};

function NightWash({strength=0.28}:{strength?:number}) {
  return <AbsoluteFill style={{pointerEvents:'none',background:`linear-gradient(180deg,rgba(28,42,82,${strength}) 0%,rgba(39,47,95,${strength*.45}) 56%,rgba(31,45,80,${strength*.25}) 100%)`}} />;
}
function DataGraphic({scene,frame}:{scene:SceneId;frame:number}) {
  const driftX=Math.sin(frame/23)*12, driftY=Math.cos(frame/31)*7;
  const shell:React.CSSProperties={position:'absolute',right:'8%',top:'23%',width:220,height:260,borderRadius:34,background:'rgba(255,247,226,.94)',border:'4px solid #382630',boxShadow:'8px 10px 0 rgba(56,38,48,.18)',display:'grid',placeItems:'center',color:'#382630',fontFamily:'Inter,Arial,sans-serif',transform:`translate3d(${driftX}px,${driftY}px,0) rotate(${Math.sin(frame/29)*0.8}deg)`};
  if(scene==='attention') return <AbsoluteFill style={{pointerEvents:'none'}}><div style={{...shell,right:'7%',top:'25%',width:250,height:218,transform:`translate3d(${driftX}px,${driftY}px,0) rotate(${Math.sin(frame/17)*2}deg)`}}>
    <svg width="210" height="178" viewBox="0 0 210 178" aria-label="Attention slips"><path d="M18 120 C48 30 77 150 105 70 S158 140 191 34" fill="none" stroke="#7c739f" strokeWidth="8" strokeLinecap="round" strokeDasharray="5 15"/><circle cx="35" cy="68" r="16" fill="#e89264" stroke="#382630" strokeWidth="4"/><circle cx="110" cy="112" r="18" fill="#7cabc2" stroke="#382630" strokeWidth="4"/><circle cx="179" cy="90" r="15" fill="#e8c65d" stroke="#382630" strokeWidth="4"/><path d="M20 24l14 18m-8-24L8 42M174 145l18 18m-8-25-18 25" stroke="#382630" strokeWidth="4" strokeLinecap="round"/></svg>
  </div></AbsoluteFill>;
  if(scene==='pressure') return <AbsoluteFill style={{pointerEvents:'none'}}><div style={{...shell,width:110,height:300,right:'10%',top:'23%',padding:18,boxSizing:'border-box'}}>
    <div style={{height:'100%',width:'100%',border:'4px solid #382630',borderRadius:30,background:'#e9ddc6',display:'flex',alignItems:'end',overflow:'hidden'}}><div style={{width:'100%',height:`${Math.min(95,28+frame*1.0)}%`,background:'linear-gradient(0deg,#6d78ac,#9b7fa4,#e89463)',borderTop:'4px solid #382630'}}/></div>
  </div></AbsoluteFill>;
  if(scene==='adenosine') return <AbsoluteFill style={{pointerEvents:'none'}}><div style={{...shell,width:235,height:220,right:'8%',top:'23%'}}><svg width="200" height="170" viewBox="0 0 200 170"><path d="M48 85L100 42l52 54-60 42z" fill="none" stroke="#6d78ac" strokeWidth="8" strokeLinecap="round"/><circle cx="47" cy="86" r="23" fill="#e89363" stroke="#382630" strokeWidth="4"/><circle cx="101" cy="42" r="23" fill="#e6c86b" stroke="#382630" strokeWidth="4"/><circle cx="153" cy="96" r="23" fill="#86afba" stroke="#382630" strokeWidth="4"/><circle cx="92" cy="138" r="19" fill="#b77d96" stroke="#382630" strokeWidth="4"/></svg></div></AbsoluteFill>;
  if(scene==='clock') return <AbsoluteFill style={{pointerEvents:'none'}}><div style={{...shell,right:'7%',top:'20%',width:248,height:248,borderRadius:'50%'}}><svg width="220" height="220" viewBox="0 0 220 220"><circle cx="110" cy="110" r="88" fill="#fff0cb" stroke="#382630" strokeWidth="7"/>{Array.from({length:12},(_,i)=><path key={i} d="M110 24v12" transform={`rotate(${i*30} 110 110)`} stroke="#382630" strokeWidth="5" strokeLinecap="round"/>)}<path d="M110 110V56M110 110l48 24" stroke="#6d78ac" strokeWidth="9" strokeLinecap="round"/><circle cx="110" cy="110" r="10" fill="#e89264" stroke="#382630" strokeWidth="4"/></svg></div></AbsoluteFill>;
  if(scene==='lapses') return <AbsoluteFill style={{pointerEvents:'none'}}><div style={{...shell,right:'7%',top:'24%',width:248,height:214}}><svg width="210" height="176" viewBox="0 0 210 176"><path d="M28 112h128l22 24H20z" fill="#e89363" stroke="#382630" strokeWidth="6"/><path d="M48 111l16-34h63l23 34" fill="#88adbd" stroke="#382630" strokeWidth="6"/><circle cx="62" cy="143" r="17" fill="#382630"/><circle cx="151" cy="143" r="17" fill="#382630"/><path d="M184 33l-12 20 15 6-20 25" fill="none" stroke="#e89264" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/></svg></div></AbsoluteFill>;
  if(scene==='immune') return <AbsoluteFill style={{pointerEvents:'none'}}><div style={{...shell,width:220,height:240,right:'8%',top:'22%',background:'rgba(238,249,230,.95)'}}><svg width="190" height="200" viewBox="0 0 190 200"><path d="M95 16L158 40v47c0 43-26 76-63 97C58 163 32 130 32 87V40z" fill="#85ad83" stroke="#382630" strokeWidth="7"/><path d="M61 96l22 22 48-53" fill="none" stroke="#fff8e8" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round"/><circle cx="39" cy="39" r="10" fill="#e89363"/><circle cx="154" cy="143" r="9" fill="#e8c65d"/></svg></div></AbsoluteFill>;
  if(scene==='stumble') return <AbsoluteFill style={{pointerEvents:'none'}}><div style={{position:'absolute',right:'7%',top:'23%',width:290,height:190,background:'#fff5dd',border:'4px solid #382630',borderRadius:20,boxShadow:'8px 10px 0 rgba(56,38,48,.18)',transform:`translate3d(${driftX}px,${driftY}px,0) rotate(${frame<74?0:Math.min(4,(frame-74)/10)}deg)`,display:'grid',placeItems:'center'}}><svg width="252" height="154" viewBox="0 0 252 154"><rect x="18" y="22" width="214" height="110" rx="10" fill="#f2e5c9" stroke="#382630" strokeWidth="5"/><path d="M42 55h92M42 80h154M42 105h108" stroke="#8b8095" strokeWidth="8" strokeLinecap="round"/><path d="M188 49l17 14-17 14" fill="none" stroke="#e68b5d" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/></svg></div></AbsoluteFill>;
  if(scene==='routine') return <AbsoluteFill style={{pointerEvents:'none'}}><div style={{position:'absolute',right:'8%',top:'20%',width:232,height:206,background:'rgba(255,246,226,.92)',border:'4px solid #382630',borderRadius:28,display:'grid',placeItems:'center',transform:`translate3d(${driftX}px,${driftY}px,0)`}}><svg width="198" height="170" viewBox="0 0 198 170"><path d="M55 50a44 44 0 1 0 64 56A52 52 0 0 1 55 50" fill="#6d78ac" stroke="#382630" strokeWidth="5"/><path d="M133 43l5 13 14 1-11 9 4 14-12-8-12 8 4-14-11-9 14-1z" fill="#e8c65d" stroke="#382630" strokeWidth="3"/><path d="M34 139h132M48 132v-29h103v29" fill="none" stroke="#8b5547" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/></svg></div></AbsoluteFill>;
  return null;
}
function Scene3DProps({scene,frame}:{scene:SceneId;frame:number}) {
  if(scene==='pressure'||scene==='adenosine') return <BrainBuddy x={2.6} y={7.0} z={-1.2} scale={0.95} mood={scene==='pressure'?'sleepy':'worried'}/>;
  if(scene==='stumble') return <group position={[2.1,0.8,-0.5]} rotation={[0,0,frame>74?Math.min(0.15,(frame-74)*0.003):0]}>
    <mesh position={[0,-0.34,0]}><boxGeometry args={[1.45,0.16,0.9]}/><meshStandardMaterial color="#9e6d47" roughness={0.9}/></mesh>
    {[-0.58,0.58].map((x,i)=><mesh key={i} position={[x,0.22,0]}><boxGeometry args={[0.16,0.95,0.75]}/><meshStandardMaterial color="#c18d57" roughness={0.88}/></mesh>)}
    <mesh position={[0,0.68,0]}><boxGeometry args={[1.3,0.14,0.8]}/><meshStandardMaterial color="#9e6d47" roughness={0.9}/></mesh>
  </group>;
  if(scene==='lapses') return <group position={[2.8,0.52,0]}>
    <mesh><boxGeometry args={[2.6,0.14,1.25]}/><meshStandardMaterial color="#7189a5" roughness={0.82}/></mesh>
    {[-1.05,1.05].map((x,i)=><mesh key={i} position={[x,0.55,0]}><cylinderGeometry args={[0.08,0.08,1,8]}/><meshStandardMaterial color="#382630"/></mesh>)}
  </group>;
  return null;
}
function SceneLayer({scene,frame}:{scene:SceneId;frame:number}) {
  return <>
    {(scene==='hook'||scene==='routine'||scene==='outro')&&<NightWash strength={scene==='routine'?0.18:0.17}/>}
    <DataGraphic scene={scene} frame={frame}/>
  </>;
}

export const PILOT04_FRAMES=1174;
export function Pilot04Sleep() {
  const frame=useCurrentFrame();
  const scene=SCENES.find(s=>frame>=s.from&&frame<s.to)??SCENES[SCENES.length-1];
  const local=frame-scene.from;
  const activeWord=wordTimings.words.find((word)=>frame/wordTimings.fps>=word.start&&frame/wordTimings.fps<word.end);
  const talk=activeWord?0.35+0.65*Math.abs(Math.sin(frame*0.9)):0;
  const libraryPose:SPose=POSE[scene.pose];
  const gesturalPose:SPose={
    ...libraryPose,
    handF:libraryPose.handF?{x:libraryPose.handF.x+Math.sin(local*0.075)*0.045,y:libraryPose.handF.y+Math.sin(local*0.13)*0.075}:undefined,
    lean:(libraryPose.lean??0)+Math.sin(local*0.045)*1.8,
    nod:(libraryPose.nod??0)+Math.sin(local*0.09)*2.5,
    talk,
  };
  const stumblePose:SPose=scene.id==='stumble'?{
    ...gesturalPose,
    lean:local>74?Math.min(11,(local-74)*0.2):gesturalPose.lean,
    nod:local>74?Math.min(18,(local-74)*0.32):gesturalPose.nod,
    crouch:local>74?Math.min(0.3,(local-74)*0.005):0,
    mood:local>74?'shocked':'worried',lookX:0.6,
  }:gesturalPose;
  const heroX=scene.id==='stumble'?scene.x+Math.min(1.55,Math.max(0,(local-68)/44)):scene.x;
  const heroMood=stumblePose.mood??scene.mood;
  const heroProps={x:heroX,scale:0.82,mood:heroMood,pose:stumblePose,name:'Milo'};
  const cameraKeys=CAMERA(scene.cameraZ,scene.from,scene.to);
  return <AbsoluteFill>
    <PaintedStage set={scene.set} hero={heroProps} cameraKeys={cameraKeys}>
      <Scene3DProps scene={scene.id} frame={local}/>
    </PaintedStage>
    <SceneLayer scene={scene.id} frame={local}/>
    <TimedCaptions timings={wordTimings}/>
    <Voice src="audio/voiceover.mp3" />
  </AbsoluteFill>;
}
