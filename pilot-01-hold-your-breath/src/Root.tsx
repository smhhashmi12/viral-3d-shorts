import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import { Composition } from 'remotion';
import { HoldYourBreath } from './HoldYourBreath';
import timeline from './lib/timeline.json';

export const RemotionRoot = () => {
  return (
    <Composition
      id="HoldYourBreath"
      component={HoldYourBreath}
      durationInFrames={timeline.durationSeconds * timeline.fps}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
    />
  );
};
