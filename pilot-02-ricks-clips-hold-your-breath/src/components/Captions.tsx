// Big word-by-word captions in the Rick's Clips style: one word (sometimes two)
// at a time, white bold sans, thin black outline, lower-middle, hard swaps.
import { useCurrentFrame, useVideoConfig } from "remotion";
import { VOICE } from "../lib/story";

type TimedWord = { text: string; start: number; end: number };

const wordWeight = (word: string) => {
  const letters = word.replace(/[^a-z0-9]/gi, "").length;
  const pause = /[.!?…:]$/.test(word) ? 2.6 : /[,;—]$/.test(word) ? 1.1 : 0;
  return Math.max(2.4, Math.pow(letters, 0.72)) + pause;
};

const WORDS: TimedWord[] = VOICE.flatMap((seg) => {
  const tokens = seg.text.replace(/\s+—\s+/g, ", ").split(/\s+/).filter(Boolean);
  const weights = tokens.map(wordWeight);
  const total = weights.reduce((a, b) => a + b, 0);
  let cursor = seg.start;
  return tokens.map((text, i) => {
    const dur = (weights[i] / total) * seg.duration;
    const w = { text, start: cursor, end: cursor + dur };
    cursor += dur;
    return w;
  });
});

export const Captions = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;

  // The complete opening hook is shown by Hud; avoid duplicating its words.
  if (time < 3) return null;

  const idx = WORDS.findIndex((w) => time >= w.start && time < w.end);
  if (idx < 0) return null;
  const cur = WORDS[idx];
  // show the next word too when it starts within 0.12 s (two-word swaps read faster)
  const next = WORDS[idx + 1];
  const showNext = next && next.start - time < 0.12 && next.text !== "—";

  return (
    <div
      aria-label="Spoken captions"
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 330,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: '"Inter Variable", Arial, sans-serif',
          fontSize: 104,
          fontWeight: 900,
          lineHeight: 1.02,
          letterSpacing: "-0.02em",
          textAlign: "center",
          color: "white",
          textShadow:
            "-3px -3px 0 #111, 3px -3px 0 #111, -3px 3px 0 #111, 3px 3px 0 #111, 0 6px 0 #111, 0 10px 28px rgba(0,0,0,0.45)",
          padding: "0 40px",
          maxWidth: 1000,
        }}
      >
        {cur.text}
        {showNext ? ` ${next.text}` : ""}
      </div>
    </div>
  );
};
