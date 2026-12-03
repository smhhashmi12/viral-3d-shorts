import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';

export type WordCue = {word: string; start: number; end: number};
export type TimedWords = {fps: number; words: WordCue[]};
type SentenceCue = {text: string; start: number; end: number};

const sentenceEnd = /[.!?]["'\u2019\u201d)]*$/;

/** Collapse forced-aligned word cues into readable, sentence-length caption cards. */
export function groupWordSentences(words: WordCue[]): SentenceCue[] {
  const sentences: SentenceCue[] = [];
  let pending: WordCue[] = [];
  for (const word of words) {
    pending.push(word);
    if (sentenceEnd.test(word.word)) {
      sentences.push({
        text: pending.map((cue) => cue.word).join(' '),
        start: pending[0].start,
        end: pending[pending.length - 1].end,
      });
      pending = [];
    }
  }
  if (pending.length > 0) {
    sentences.push({
      text: pending.map((cue) => cue.word).join(' '),
      start: pending[0].start,
      end: pending[pending.length - 1].end,
    });
  }
  return sentences;
}

export function SentenceCaption({text, startFrame, durationFrames}: {text: string; startFrame: number; durationFrames: number}) {
  return <Sequence from={startFrame} durationInFrames={durationFrames} layout="none">
    <div style={{
      position: 'absolute', left: '7%', right: '7%', top: '60%', bottom: '13%',
      display: 'grid', placeItems: 'center', zIndex: 20, pointerEvents: 'none',
      padding: '0 3%', boxSizing: 'border-box',
    }}>
      <div style={{
        width: '100%', maxWidth: 940, boxSizing: 'border-box',
        padding: '24px 30px', border: '4px solid #382630', borderRadius: 26,
        background: 'rgba(255,247,226,.97)', color: '#382630',
        boxShadow: '8px 10px 0 rgba(56,38,48,.2)',
        fontFamily: 'Inter, Arial, sans-serif', fontWeight: 850,
        fontSize: 48, lineHeight: 1.18, textAlign: 'center',
        overflowWrap: 'break-word', textWrap: 'balance',
      }}>{text}</div>
    </div>
  </Sequence>;
}

/** A complete sentence stays together in one light card, in the 60–87% portrait band. */
export function TimedCaptions({timings}: {timings: TimedWords}) {
  const frame = useCurrentFrame();
  const sentences = groupWordSentences(timings.words);
  const seconds = frame / timings.fps;
  const cue = sentences.find((sentence) => seconds >= sentence.start && seconds < sentence.end);
  if (!cue) return null;
  const from = Math.round(cue.start * timings.fps);
  const duration = Math.max(1, Math.round(cue.end * timings.fps) - from);
  return <AbsoluteFill style={{pointerEvents: 'none'}}>
    <SentenceCaption text={cue.text} startFrame={from} durationFrames={duration} />
  </AbsoluteFill>;
}
