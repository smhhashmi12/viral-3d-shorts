import { Player, type PlayerRef } from '@remotion/player';
import { useEffect, useRef, useState } from 'react';
import { HoldYourBreath } from '../HoldYourBreath';
import { DURATION_IN_FRAMES, FPS, HEIGHT, TIMELINE, WIDTH, formatTime } from '../lib/timeline';

const REPO_URL = 'https://github.com/smhhashmi12/viral-3d-shorts';

export const App = () => {
  const playerRef = useRef<PlayerRef>(null);
  const playerContainer = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(false);
  const currentTime = frame / FPS;
  const activeStage =
    TIMELINE.stages.find((stage) => currentTime >= stage.start && currentTime < stage.end) ??
    TIMELINE.stages[0];

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    const onFrame = (event: { detail: { frame: number } }) => setFrame(event.detail.frame);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    player.addEventListener('frameupdate', onFrame);
    player.addEventListener('play', onPlay);
    player.addEventListener('pause', onPause);
    return () => {
      player.removeEventListener('frameupdate', onFrame);
      player.removeEventListener('play', onPlay);
      player.removeEventListener('pause', onPause);
    };
  }, []);

  const togglePlayback = () => playerRef.current?.toggle();
  const seekTo = (seconds: number) => {
    playerRef.current?.seekTo(Math.round(seconds * FPS));
    playerRef.current?.play();
  };

  return (
    <div className="site-shell">
      <header className="topbar">
        <a className="wordmark" href={REPO_URL} target="_blank" rel="noreferrer">
          <span className="wordmark-mark">V3</span>
          <span>
            VIRAL 3D SHORTS
            <small>SCIENCE, FROM THE INSIDE</small>
          </span>
        </a>
        <div className="topbar-meta">
          <span className="status-dot" />
          PILOT 01 · FINAL CUT
        </div>
      </header>

      <main className="main-grid">
        <section className="intro-column">
          <div className="eyebrow">BODY SYSTEMS / 001</div>
          <h1>
            Hold your breath.
            <span>Look inside.</span>
          </h1>
          <p className="intro-copy">
            A 38-second, code-rendered journey from paused airflow to the reflex that fights to restart it.
          </p>
          <div className="spec-row" aria-label="Video specifications">
            <span>38 SEC</span>
            <span>9:16</span>
            <span>1080 × 1920</span>
            <span>30 FPS</span>
          </div>
          <div className="fact-card">
            <div className="fact-card-label">THE ONE-MINUTE MECHANISM</div>
            <ol>
              <li>
                <span className="fact-icon oxygen">O₂</span>
                <div><strong>Oxygen is used</strong><small>Your cells keep working.</small></div>
              </li>
              <li>
                <span className="fact-icon carbon">CO₂</span>
                <div><strong>Carbon dioxide builds up</strong><small>The main early trigger for the urge.</small></div>
              </li>
              <li>
                <span className="fact-icon signal">↯</span>
                <div><strong>Your brainstem responds</strong><small>Breathing drive intensifies.</small></div>
              </li>
              <li>
                <span className="fact-icon muscle">≈</span>
                <div><strong>The diaphragm may contract</strong><small>The urge becomes physical.</small></div>
              </li>
            </ol>
          </div>
          <a
            className="science-link"
            href="https://journals.physiology.org/doi/full/10.1152/advan.00030.2015"
            target="_blank"
            rel="noreferrer"
          >
            <span>SCIENCE CHECKED</span>
            Read the respiratory physiology source ↗
          </a>
        </section>

        <section className="preview-column" aria-label="Video preview">
          <div className="preview-heading">
            <span>PLAY THE PILOT</span>
            <span className="preview-time">{formatTime(currentTime)} / 0:38</span>
          </div>
          <div className="player-wrap" ref={playerContainer}>
            <Player
              ref={playerRef}
              component={HoldYourBreath}
              durationInFrames={DURATION_IN_FRAMES}
              compositionWidth={WIDTH}
              compositionHeight={HEIGHT}
              fps={FPS}
              controls
              loop
              clickToPlay={false}
              doubleClickToFullscreen
              showVolumeControls
              spaceKeyToPlayOrPause
              style={{ width: '100%', aspectRatio: '9 / 16', display: 'block' }}
            />
            {!playing && (
              <button className="center-play" onClick={togglePlayback} aria-label="Play pilot video">
                <span>▶</span>
              </button>
            )}
          </div>
          <div className="preview-actions">
            <button onClick={togglePlayback}>{playing ? '❚❚  PAUSE' : '▶  PLAY PILOT'}</button>
            <button
              className="icon-button"
              aria-label="Toggle fullscreen"
              onClick={() => {
                if (document.fullscreenElement) document.exitFullscreen();
                else playerContainer.current?.requestFullscreen();
              }}
            >
              ⛶
            </button>
          </div>
          <p className="audio-note">SOUND ON · English narration + original motion-linked sound design</p>
        </section>

        <aside className="chapters-column">
          <div className="eyebrow">ONE CONTINUOUS CUTAWAY</div>
          <h2>Inside the hold</h2>
          <p className="chapter-intro">Jump to a beat. The character, camera, lighting, and caption system stay consistent.</p>
          <nav className="chapter-list" aria-label="Video chapters">
            {TIMELINE.stages.map((stage, index) => (
              <button
                key={stage.id}
                className={activeStage.id === stage.id ? 'active' : ''}
                onClick={() => seekTo(stage.start)}
              >
                <span className="chapter-number">{String(index + 1).padStart(2, '0')}</span>
                <span className="chapter-copy">
                  <strong>{stage.shortTitle}</strong>
                  <small>{formatTime(stage.start)} — {formatTime(stage.end)}</small>
                </span>
                <span className="chapter-arrow">›</span>
              </button>
            ))}
          </nav>
          <div className="build-note">
            <span className="build-icon">⌘</span>
            <div>
              <strong>NO STOCK. NO FACECAM.</strong>
              <p>Original procedural meshes, script, narration timing, music, and SFX.</p>
            </div>
          </div>
          <div className="engine-note">
            <span>RENDER ENGINE</span>
            <strong>REMOTION + THREE.JS</strong>
            <small>Deterministic frames · React 19 · WebGL</small>
          </div>
        </aside>
      </main>

      <footer>
        <span>ORIGINAL PILOT · SCIENCE / HOW-IT-WORKS</span>
        <a href={`${REPO_URL}/tree/arena/22e2bff8-viral-3d-shorts/pilot-01-hold-your-breath`} target="_blank" rel="noreferrer">
          VIEW SOURCE ON GITHUB ↗
        </a>
      </footer>
    </div>
  );
};
