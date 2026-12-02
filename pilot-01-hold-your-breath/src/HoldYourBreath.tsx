import { Audio } from '@remotion/media';
import { AbsoluteFill, staticFile } from 'remotion';
import { BodyScene } from './scene/BodyScene';
import { Captions } from './components/Captions';
import { Hud } from './components/Hud';

export const HoldYourBreath = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#07131f', overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 44%, rgba(30, 119, 127, 0.2) 0%, rgba(7, 19, 31, 0) 56%)',
        }}
      />
      <BodyScene />
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(4,13,23,0.34) 0%, transparent 24%, transparent 67%, rgba(3,12,21,0.46) 82%, rgba(3,12,21,0.9) 100%)',
          pointerEvents: 'none',
        }}
      />
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        <Hud />
        <Captions />
      </AbsoluteFill>
      <Audio src={staticFile('audio/mix.wav')} />
    </AbsoluteFill>
  );
};
