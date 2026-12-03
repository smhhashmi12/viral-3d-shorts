import { useCurrentFrame, useVideoConfig } from 'remotion';
import { getCaptionGroup } from '../lib/timeline';

export const Captions = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;
  const group = getCaptionGroup(time);

  if (!group || group.words[0].segmentId === 'hook') {
    return null;
  }

  return (
    <div
      aria-label="Spoken captions"
      style={{
        position: 'absolute',
        left: 82,
        bottom: 220,
        width: 916,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          columnGap: 20,
          rowGap: 2,
          maxWidth: 900,
          padding: '22px 30px 24px',
          borderRadius: 28,
          border: '2px solid rgba(163, 236, 239, 0.16)',
          background: 'rgba(4, 16, 27, 0.86)',
          boxShadow: '0 18px 60px rgba(0,0,0,0.36)',
          fontFamily: '"Inter Variable", Arial, sans-serif',
          fontSize: 62,
          fontWeight: 850,
          lineHeight: 1.08,
          letterSpacing: '-0.035em',
          textAlign: 'center',
          color: 'white',
        }}
      >
        {group.words.map((word, index) => {
          const active = time >= word.start && time <= word.end;
          const spoken = time > word.end;
          return (
            <span
              key={`${group.id}-${index}`}
              style={{
                color: active ? '#ffcf67' : 'white',
                opacity: active || spoken ? 1 : 0.5,
                scale: active ? '1.045' : '1',
                textShadow: active
                  ? '0 3px 0 #09141f, 0 0 24px rgba(255, 190, 74, 0.28)'
                  : '0 3px 0 #09141f',
              }}
            >
              {word.text}
            </span>
          );
        })}
      </div>
    </div>
  );
}
