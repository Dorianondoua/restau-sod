import { AbsoluteFill, Composition, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

const img = (name: string) => staticFile(`images/${name}.webp`);
const TAU = Math.PI * 2;

/** [sprite, x %, y %, size %, turns, phase]. Every motion is periodic, so the video loops without a cut. */
const FLOATERS: [string, number, number, number, number, number][] = [
  ["veg-basil", 14, 30, 11, 9, 0], ["veg-spinach", 80, 24, 12, -12, 0.3], ["veg-tomato", 87, 47, 8, 10, 0.6],
  ["veg-onion-slice", 9, 52, 8, -14, 0.8], ["veg-pea-shoot", 73, 8, 9, 16, 0.45], ["veg-rosemary", 24, 10, 10, -10, 0.15],
];

function Hero() {
  const t = useCurrentFrame() / useVideoConfig().durationInFrames;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `translateY(${Math.sin(t * TAU) * 7}px) scale(${1.02 + Math.sin(t * TAU + 1) * 0.008})` }}>
        <Img src={img("hero")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      {FLOATERS.map(([name, x, y, size, turn, phase]) => {
        const a = (t + phase) * TAU;
        return (
          <Img key={name} src={img(name)} style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: `${size}%`, transform: `translate(-50%,-50%) translate(${Math.cos(a) * 14}px, ${Math.sin(a) * 26}px) rotate(${Math.sin(a) * turn}deg)`, filter: `blur(${size > 10 ? 0 : 2}px)` }} />
        );
      })}
    </AbsoluteFill>
  );
}

function Delivery() {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = interpolate(frame, [0, durationInFrames - 1], [0, 1], { easing: Easing.out(Easing.cubic) });
  const beam = 0.5 + Math.sin(frame * 0.35) * 0.04 + interpolate(frame, [0, 25], [-0.5, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#050a14", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${(1 - p) * 9}%, ${(1 - p) * -6}%) scale(${1.32 - p * 0.22}) translateY(${Math.sin(frame * 0.9) * 0.6}px)` }}>
        <Img src={img("delivery")} style={{ width: "100%", height: "100%" }} />
        <div style={{ position: "absolute", left: "22%", top: "64%", width: "24%", height: "28%", opacity: beam, mixBlendMode: "screen", background: "radial-gradient(closest-side, #ffb06b88, transparent)", transform: "rotate(-30deg)" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 45%, #0b0b0bcc 100%)" }} />
    </AbsoluteFill>
  );
}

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
      <Composition id="hero" component={Hero} width={1440} height={1080} fps={30} durationInFrames={180} />
      <Composition id="delivery" component={Delivery} width={1920} height={1080} fps={30} durationInFrames={180} />
      <Composition id="showreel" component={Showreel} width={1920} height={1080} fps={30} durationInFrames={SHOTS.length * SHOT + FADE} />
    </>
  );
}
