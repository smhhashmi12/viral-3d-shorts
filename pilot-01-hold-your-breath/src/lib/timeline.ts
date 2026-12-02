import data from './timeline.json';

export const TIMELINE = data;
export const FPS = data.fps;
export const WIDTH = data.width;
export const HEIGHT = data.height;
export const DURATION_IN_FRAMES = data.durationSeconds * data.fps;

export type Stage = (typeof data.stages)[number];
export type VoiceSegment = (typeof data.voice)[number];

export type TimedWord = {
  text: string;
  start: number;
  end: number;
  segmentId: string;
};

export type CaptionGroup = {
  id: string;
  start: number;
  end: number;
  words: TimedWord[];
};

export const getStage = (time: number): Stage => {
  return (
    data.stages.find((stage) => time >= stage.start && time < stage.end) ??
    data.stages[data.stages.length - 1]
  );
};

const wordWeight = (word: string) => {
  const letters = word.replace(/[^a-z0-9]/gi, '').length;
  const punctuationPause = /[.!?…:]$/.test(word) ? 2.8 : /[,;]$/.test(word) ? 1.2 : 0;
  return Math.max(2.4, Math.pow(letters, 0.72)) + punctuationPause;
};

export const WORDS: TimedWord[] = data.voice.flatMap((segment) => {
  const tokens = segment.text.split(/\s+/).filter(Boolean);
  const weights = tokens.map(wordWeight);
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let cursor = segment.start;

  return tokens.map((text, index) => {
    const duration = (weights[index] / total) * segment.duration;
    const word = {
      text,
      start: cursor,
      end: cursor + duration,
      segmentId: segment.id,
    };
    cursor += duration;
    return word;
  });
});

const buildCaptionGroups = (): CaptionGroup[] => {
  const groups: CaptionGroup[] = [];
  let words: TimedWord[] = [];
  let characters = 0;

  const flush = () => {
    if (words.length === 0) return;
    groups.push({
      id: `caption-${groups.length}`,
      start: words[0].start,
      end: words[words.length - 1].end,
      words,
    });
    words = [];
    characters = 0;
  };

  for (const word of WORDS) {
    const previous = words[words.length - 1];
    const length = word.text.length + (words.length > 0 ? 1 : 0);
    const sentenceBreak = previous ? /[.!?…:]$/.test(previous.text) : false;
    const segmentBreak = previous ? previous.segmentId !== word.segmentId : false;
    const tooLong = words.length >= 4 || characters + length > 25;

    if (sentenceBreak || segmentBreak || tooLong) flush();
    words.push(word);
    characters += length;
  }
  flush();
  return groups;
};

export const CAPTION_GROUPS = buildCaptionGroups();

export const getCaptionGroup = (time: number) =>
  CAPTION_GROUPS.find((group) => time >= group.start - 0.08 && time <= group.end + 0.12);

export const formatTime = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60);
  return `${minutes}:${remainder.toString().padStart(2, '0')}`;
};
