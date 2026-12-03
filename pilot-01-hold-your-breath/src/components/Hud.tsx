import { useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, easeOut, pulseAt, range, stageWindow } from '../lib/animation';
import { getStage, TIMELINE } from '../lib/timeline';

const font = '"Inter Variable", Arial, sans-serif';
const display = '"Space Grotesk Variable", "Inter Variable", sans-serif';

const HookTitle = ({ time }: { time: number }) => {
  const emphasis = 1 + pulseAt(time, 0.55, 0.22) * 0.055;
  return (
    <div
      style={{
        position: 'absolute',
        top: 142,
        left: 70,
        width: 940,
        textAlign: 'center',
        fontFamily: display,
        fontWeight: 750,
        fontSize: 77,
        lineHeight: 1.02,
        letterSpacing: '-0.052em',
        color: '#f5fbfb',
        textShadow: '0 5px 0 rgba(2,12,20,0.6), 0 16px 50px rgba(0,0,0,0.45)',
      }}
    >
      <div>Hold your breath...</div>
      <div style={{ marginTop: 8 }}>
        and <span style={{ color: '#ffca62', scale: String(emphasis), display: 'inline-block' }}>THIS</span> happens
      </div>
      <div style={{ color: '#80f1e5', marginTop: 8 }}>inside you</div>
    </div>
  );
};

const NextTitle = () => (
  <div
    style={{
      position: 'absolute',
      top: 178,
      left: 70,
      width: 940,
      textAlign: 'center',
      fontFamily: display,
      fontWeight: 760,
      letterSpacing: '-0.05em',
      lineHeight: 1.02,
      color: '#f6fbfb',
      textShadow: '0 5px 0 rgba(2,12,20,0.6), 0 16px 50px rgba(0,0,0,0.45)',
    }}
  >
    <div style={{ fontSize: 30, letterSpacing: '0.14em', color: '#ffca62', marginBottom: 24 }}>
      NEXT INSIDE YOUR BODY
    </div>
    <div style={{ fontSize: 72 }}>WHY FEAR MAKES</div>
    <div style={{ fontSize: 72, color: '#ff7189', marginTop: 8 }}>YOUR HEART RACE</div>
  </div>
);

const StageTitle = ({ time }: { time: number }) => {
  const stage = getStage(time);
  if (stage.id === 'hook') return <HookTitle time={time} />;
  if (stage.id === 'next') return <NextTitle />;

  const enter = easeOut(range(time, stage.start, stage.start + 0.24));
  const titleSize = stage.title.length > 28 ? 57 : 64;
  return (
    <div
      key={stage.id}
      style={{
        position: 'absolute',
        top: 148,
        left: 64,
        width: 952,
        opacity: enter,
        filter: `blur(${(1 - enter) * 8}px)`,
        textAlign: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'inline-block',
          padding: '10px 20px',
          borderRadius: 999,
          background: 'rgba(15, 50, 63, 0.82)',
          border: '2px solid rgba(113, 225, 220, 0.22)',
          color: '#8cebe1',
          fontFamily: font,
          fontWeight: 750,
          fontSize: 25,
          letterSpacing: '0.12em',
        }}
      >
        {stage.index}
      </div>
      <div
        style={{
          marginTop: 26,
          fontFamily: display,
          fontWeight: 750,
          fontSize: titleSize,
          lineHeight: 1.03,
          letterSpacing: '-0.045em',
          color: stage.id === 'trigger' ? '#ffca62' : '#f4fbfb',
          textShadow: '0 4px 0 rgba(2,12,20,0.55), 0 12px 40px rgba(0,0,0,0.5)',
        }}
      >
        {stage.title}
      </div>
    </div>
  );
};

const TopMeta = ({ time }: { time: number }) => (
  <div
    style={{
      position: 'absolute',
      top: 52,
      left: 62,
      width: 956,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      fontFamily: font,
      fontSize: 24,
      fontWeight: 700,
      letterSpacing: '0.12em',
      color: 'rgba(211, 245, 242, 0.74)',
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <span
        style={{
          width: 14,
          height: 14,
          borderRadius: 4,
          background: '#63e6db',
          boxShadow: '0 0 18px rgba(99,230,219,0.55)',
        }}
      />
      INSIDE / YOU
    </div>
    <div>PILOT 01 · {String(Math.min(38, Math.floor(time))).padStart(2, '0')} SEC</div>
  </div>
);

const GasCard = ({
  kind,
  progress,
  opacity,
}: {
  kind: 'oxygen' | 'carbon';
  progress: number;
  opacity: number;
}) => {
  const oxygen = kind === 'oxygen';
  const activeCount = oxygen ? Math.max(2, 6 - Math.floor(progress * 4)) : Math.min(6, 1 + Math.floor(progress * 6));
  return (
    <div
      style={{
        position: 'absolute',
        top: 675,
        [oxygen ? 'left' : 'right']: 56,
        width: 248,
        boxSizing: 'border-box',
        padding: '22px 22px 20px',
        borderRadius: 26,
        border: `2px solid ${oxygen ? 'rgba(88,230,245,0.3)' : 'rgba(255,189,89,0.34)'}`,
        background: 'rgba(5, 23, 35, 0.84)',
        boxShadow: '0 18px 45px rgba(0,0,0,0.24)',
        opacity,
        fontFamily: font,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div
          style={{
            fontFamily: display,
            fontSize: 44,
            fontWeight: 750,
            letterSpacing: '-0.04em',
            color: oxygen ? '#68eaf4' : '#ffca6c',
          }}
        >
          {oxygen ? 'O₂' : 'CO₂'}
        </div>
        <div style={{ fontSize: 45, lineHeight: 1, color: oxygen ? '#68eaf4' : '#ffca6c' }}>
          {oxygen ? '↓' : '↑'}
        </div>
      </div>
      <div
        style={{
          marginTop: 4,
          color: '#e9f8f6',
          fontSize: 26,
          lineHeight: 1.12,
          fontWeight: 700,
        }}
      >
        {oxygen ? 'being used' : 'building up'}
      </div>
      <div style={{ display: 'flex', gap: 7, marginTop: 18 }}>
        {Array.from({ length: 6 }, (_, index) => (
          <span
            key={index}
            style={{
              height: 12,
              flex: 1,
              borderRadius: 99,
              background: oxygen ? '#68eaf4' : '#ffca6c',
              opacity: index < activeCount ? 0.95 : 0.12,
            }}
          />
        ))}
      </div>
    </div>
  );
};

const ChemistryHud = ({ time }: { time: number }) => {
  const opacity = range(time, 3.5, 3.85) * (1 - range(time, 20.65, 21));
  const progress = range(time, 3.5, 10.15);
  return (
    <>
      <GasCard kind="oxygen" progress={progress} opacity={opacity * (1 - range(time, 16.6, 17.2) * 0.55)} />
      <GasCard kind="carbon" progress={progress} opacity={opacity} />
      <div
        style={{
          position: 'absolute',
          top: 1160,
          left: 180,
          width: 720,
          padding: '12px 18px',
          borderRadius: 16,
          background: 'rgba(5, 23, 35, 0.76)',
          textAlign: 'center',
          opacity: range(time, 3.6, 4) * (1 - range(time, 10.1, 10.4)),
          fontFamily: font,
          fontWeight: 650,
          fontSize: 25,
          color: 'rgba(221,246,244,0.9)',
          letterSpacing: '0.02em',
        }}
      >
        NO FRESH AIR IN · NO CO₂ EXHALED
      </div>
    </>
  );
};

const BrainHud = ({ time }: { time: number }) => {
  const opacity = stageWindow(time, 10.4, 16.6);
  const urgent = range(time, 13.5, 14.1);
  const beat = 0.5 + 0.5 * Math.sin(time * Math.PI * 4);
  return (
    <div style={{ opacity }}>
      <div
        style={{
          position: 'absolute',
          top: 442,
          left: 640,
          width: 328,
          padding: '16px 20px',
          borderLeft: '4px solid #ff85aa',
          borderRadius: '0 18px 18px 0',
          background: 'rgba(25, 23, 40, 0.82)',
          fontFamily: font,
          color: '#ffd7e5',
          fontSize: 26,
          fontWeight: 700,
          lineHeight: 1.16,
        }}
      >
        BRAINSTEM
        <br />
        <span style={{ opacity: 0.72, fontSize: 23 }}>breathing network</span>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 540,
          left: 300,
          width: 480,
          boxSizing: 'border-box',
          padding: '20px 26px',
          textAlign: 'center',
          borderRadius: 24,
          border: `3px solid rgba(255, 202, 98, ${0.5 + beat * 0.4 * urgent})`,
          background: 'rgba(70, 44, 23, 0.9)',
          boxShadow: `0 0 ${25 + beat * 25}px rgba(255, 172, 64, ${0.12 + urgent * 0.15})`,
          color: '#ffcf67',
          fontFamily: display,
          fontWeight: 800,
          fontSize: 48,
          letterSpacing: '0.04em',
          scale: String(0.92 + urgent * 0.08),
        }}
      >
        BREATHE NOW
      </div>
      <div
        style={{
          position: 'absolute',
          top: 1230,
          left: 220,
          width: 640,
          padding: '12px 18px',
          borderRadius: 16,
          background: 'rgba(29, 28, 29, 0.78)',
          textAlign: 'center',
          color: '#f5e5bd',
          fontFamily: font,
          fontWeight: 650,
          fontSize: 27,
          lineHeight: 1.2,
        }}
      >
        Chemical sensors strengthen
        <br />the drive to breathe.
      </div>
    </div>
  );
};

const TriggerHud = ({ time }: { time: number }) => {
  const opacity = stageWindow(time, 16.6, 21);
  const enter = easeOut(range(time, 16.7, 17.15));
  return (
    <div
      style={{
        position: 'absolute',
        top: 1160,
        left: 150,
        width: 780,
        opacity,
        scale: String(0.94 + enter * 0.06),
        padding: '26px 32px',
        boxSizing: 'border-box',
        borderRadius: 28,
        background: 'rgba(54, 38, 20, 0.88)',
        border: '2px solid rgba(255, 202, 103, 0.38)',
        color: '#ffdc94',
        textAlign: 'center',
        fontFamily: font,
      }}
    >
      <div style={{ fontFamily: display, fontWeight: 800, fontSize: 45, letterSpacing: '-0.02em' }}>
        CO₂ ↑ <span style={{ opacity: 0.45, margin: '0 12px' }}>→</span> BREATHING DRIVE ↑
      </div>
      <div style={{ marginTop: 10, fontSize: 27, fontWeight: 600, color: '#f4eee1' }}>
        the main early trigger in a typical hold
      </div>
    </div>
  );
};

const DiaphragmHud = ({ time }: { time: number }) => {
  const opacity = stageWindow(time, 21, 28.4);
  const contraction = clamp(
    [22.8, 24.05, 25.3, 26.55, 27.7].reduce((sum, center) => sum + pulseAt(time, center, 0.13), 0),
  );
  return (
    <div style={{ opacity }}>
      <div
        style={{
          position: 'absolute',
          top: 1120,
          left: 655,
          width: 330,
          fontFamily: font,
          color: '#ffda8c',
        }}
      >
        <div style={{ width: 90, height: 3, background: '#ffca62', marginBottom: 14 }} />
        <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: '0.06em' }}>DIAPHRAGM</div>
        <div style={{ fontSize: 25, lineHeight: 1.2, marginTop: 6, color: '#f4eee2' }}>
          may begin contracting
          <br />on its own
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 1330,
          left: 190,
          width: 700,
          padding: '13px 18px',
          borderRadius: 17,
          background: 'rgba(36, 29, 19, 0.86)',
          textAlign: 'center',
          fontFamily: display,
          fontSize: 35,
          fontWeight: 800,
          letterSpacing: '0.025em',
          color: '#ffcf67',
          textShadow: `0 0 ${20 + contraction * 35}px rgba(255, 183, 70, ${0.2 + contraction * 0.35})`,
          scale: String(1 + contraction * 0.055),
        }}
      >
        INVOLUNTARY CONTRACTION
      </div>
    </div>
  );
};

const ProtectionHud = ({ time }: { time: number }) => {
  const opacity = stageWindow(time, 28.4, 36);
  const release = range(time, 33.35, 33.75);
  return (
    <div style={{ opacity }}>
      <div
        style={{
          position: 'absolute',
          top: 560,
          left: 66,
          width: 320,
          textAlign: 'left',
          opacity: 1 - release,
          fontFamily: font,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            width: 76,
            height: 76,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '48% 48% 55% 55%',
            background: 'rgba(70, 225, 198, 0.14)',
            border: '3px solid #63e6c9',
            color: '#9affdf',
            fontSize: 42,
            fontWeight: 900,
          }}
        >
          ✓
        </div>
        <div
          style={{
            marginTop: 18,
            color: '#b9fff0',
            fontFamily: display,
            fontSize: 32,
            lineHeight: 1.08,
            maxWidth: 290,
            fontWeight: 750,
            letterSpacing: '-0.025em',
          }}
        >
          A REFLEX,<br />NOT A FAILURE
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 1170,
          left: 140,
          width: 800,
          padding: '15px 20px',
          borderRadius: 18,
          background: 'rgba(7, 35, 45, 0.86)',
          textAlign: 'center',
          opacity: release,
          fontFamily: display,
          fontWeight: 780,
          fontSize: 43,
          lineHeight: 1.06,
          letterSpacing: '-0.03em',
          color: '#b8fbff',
          textShadow: '0 0 30px rgba(88,230,245,0.2)',
        }}
      >
        LET YOUR BODY BREATHE
      </div>
      <div
        style={{
          position: 'absolute',
          top: 1340,
          left: 155,
          width: 770,
          boxSizing: 'border-box',
          padding: '18px 24px',
          borderRadius: 20,
          background: 'rgba(6, 28, 39, 0.88)',
          border: '2px solid rgba(137, 230, 224, 0.22)',
          color: '#d9f3ef',
          fontFamily: font,
          fontWeight: 650,
          fontSize: 27,
          textAlign: 'center',
        }}
      >
        Never practice breath-holding in water.
      </div>
    </div>
  );
};

const NextHud = ({ time }: { time: number }) => {
  const opacity = range(time, 36, 36.18);
  const beat = pulseAt(time % 0.72, 0.08, 0.07);
  return (
    <div style={{ opacity }}>
      {[0, 1].map((ring) => (
        <div
          key={ring}
          style={{
            position: 'absolute',
            top: 920 - ring * 35,
            left: 390 - ring * 35,
            width: 300 + ring * 70,
            height: 300 + ring * 70,
            borderRadius: '50%',
            border: '3px solid rgba(255, 87, 116, 0.32)',
            opacity: 0.35 + beat * 0.5,
            scale: String(0.92 + beat * 0.12),
          }}
        />
      ))}
      <div
        style={{
          position: 'absolute',
          top: 1340,
          left: 180,
          width: 720,
          padding: '12px 18px',
          borderRadius: 16,
          background: 'rgba(42, 20, 31, 0.8)',
          textAlign: 'center',
          fontFamily: font,
          fontWeight: 700,
          fontSize: 27,
          color: '#ffd5dd',
          letterSpacing: '0.04em',
        }}
      >
        SAME BODY. A DIFFERENT ALARM.
      </div>
    </div>
  );
};

const Progress = ({ time }: { time: number }) => (
  <div
    style={{
      position: 'absolute',
      bottom: 62,
      left: 68,
      width: 944,
      display: 'flex',
      gap: 10,
      alignItems: 'center',
    }}
  >
    {TIMELINE.stages.map((stage) => {
      const progress = clamp((time - stage.start) / (stage.end - stage.start));
      return (
        <div
          key={stage.id}
          style={{
            height: 8,
            flex: stage.end - stage.start,
            borderRadius: 99,
            background: 'rgba(172, 226, 225, 0.15)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${progress * 100}%`,
              height: '100%',
              borderRadius: 99,
              background: stage.id === 'next' ? '#ff7189' : '#6de7e0',
            }}
          />
        </div>
      );
    })}
  </div>
);

export const Hud = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;

  return (
    <>
      <TopMeta time={time} />
      <StageTitle time={time} />
      <ChemistryHud time={time} />
      <BrainHud time={time} />
      <TriggerHud time={time} />
      <DiaphragmHud time={time} />
      <ProtectionHud time={time} />
      <NextHud time={time} />
      <Progress time={time} />
    </>
  );
};
