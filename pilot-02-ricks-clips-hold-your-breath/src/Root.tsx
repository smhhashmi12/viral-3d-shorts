import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import { Composition } from "remotion";
import { HoldYourBreath } from "./HoldYourBreath";
import { TOTAL, FPS, WIDTH, HEIGHT } from "./lib/story";

export const RemotionRoot = () => {
  return (
    <Composition
      id="HoldYourBreath"
      component={HoldYourBreath}
      durationInFrames={TOTAL}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};
