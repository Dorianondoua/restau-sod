import { AbsoluteFill, Composition, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Delivery } from "./Delivery";
import { Hero } from "./Hero";

const img = (name: string) => staticFile(`images/${name}.webp`);
const SHOTS: [string, number, number][] = [["chef", 1, -2], ["bowl-chicken", 0, 0], ["pro", -1, 1], ["family", 1, 1], ["bowl-southwest", 0, 0], ["athlete", -1, -1]];
const SHOT = 75;
const FADE = 15;

function Shot({ name, dx, dy }: { name: string; dx: number; dy: number }) {
  const frame = useCurrentFrame();
  const bowl = name.startsWith("bowl");
  const opacity = interpolate(frame, [0, FADE], [0, 1], { extrapolateRight: "clamp" });
  const p = frame / (SHOT + FADE);
  return (
    <AbsoluteFill style={{ opacity, background: "#0b0b0b", overflow: "hidden" }}>
      <Img src={img(name)} style={{ width: "100%", height: "100%", objectFit: bowl ? "contain" : "cover", transform: bowl ? `scale(${1.5 + p * 0.15}) rotate(${p * 22}deg)` : `scale(${1.08 + p * 0.09}) translate(${dx * p * 2}%, ${dy * p * 1.5}%)` }} />
    </AbsoluteFill>
  );
}

function Showreel() {
  return (
    <AbsoluteFill style={{ background: "#0b0b0b" }}>
      {[...SHOTS, SHOTS[0]].map(([name, dx, dy], i) => (
        <Sequence key={i} from={i * SHOT} durationInFrames={SHOT + FADE}>
          <Shot name={name} dx={dx} dy={dy} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}

export function Root() {
  return (
    <>
      <Composition id="hero" component={Hero} width={1440} height={1080} fps={30} durationInFrames={270} />
      <Composition id="delivery" component={Delivery} width={1920} height={1080} fps={30} durationInFrames={240} />
      <Composition id="showreel" component={Showreel} width={1280} height={720} fps={30} durationInFrames={SHOTS.length * SHOT + FADE} />
    </>
  );
}
