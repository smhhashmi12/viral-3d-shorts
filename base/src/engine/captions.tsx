import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';

export type WordCue = {word: string; start: number; end: number};
export type TimedWords = {fps: number; words: WordCue[]};

export function WordCaption({word, startFrame, durationFrames}: {word: string; startFrame: number; durationFrames: number}) {
  return <Sequence from={startFrame} durationInFrames={durationFrames} layout="none">
    <div style={{position:'absolute',left:'7%',right:'7%',bottom:'17%',height:100,display:'grid',placeItems:'center',zIndex:20,pointerEvents:'none'}}>
      <span style={{maxWidth:'100%',color:'#fff8e8',fontFamily:'Inter, Arial, sans-serif',fontWeight:900,fontSize:64,lineHeight:1.04,textAlign:'center',letterSpacing:'0.012em',textTransform:'none',WebkitTextStroke:'3px #382630',paintOrder:'stroke fill',textShadow:'0 4px 0 #382630, 0 8px 18px rgba(45,30,42,.45)'}}>{word}</span>
    </div>
  </Sequence>;
}

/** One timed spoken word at a time; UI-safe bounds are x 76–1004, y 1450–1630 on 1080x1920. */
export function TimedCaptions({timings}: {timings: TimedWords}) {
  const frame = useCurrentFrame();
  const seconds = frame / timings.fps;
  const cue = timings.words.find((w) => seconds >= w.start && seconds < w.end);
  if (!cue) return null;
  const from = Math.round(cue.start * timings.fps);
  const duration = Math.max(1, Math.round(cue.end * timings.fps) - from);
  return <AbsoluteFill style={{pointerEvents:'none'}}>
    <WordCaption word={cue.word} startFrame={from} durationFrames={duration} />
  </AbsoluteFill>;
}
