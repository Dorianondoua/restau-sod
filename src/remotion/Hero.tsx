import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { rng } from "../lib/buildings";

const img = (name: string) => staticFile(`images/${name}.webp`);
const KINDS = ["cucumber", "tomato", "pepper", "basil", "radish", "spinach", "cucumber-2", "cherry", "basil", "onion", "pepper", "radish"];
const TAU = Math.PI * 2;

/** Every slice leaves the box, hovers in slow motion while tumbling, then falls back in before the loop ends. */
const SLICES = (() => {
  const random = rng(4242);
  return Array.from({ length: 34 }, (_, i) => {
    const angle = -Math.PI / 2 + ((i / 33) * 2 - 1) * 1.12 + (random() - 0.5) * 0.25;
    const front = random() > 0.4;
    // Slices behind the glass start further out, so they never show through the ones in the box.
    const reach = (front ? 0.42 : 0.66) + (((i * 7) % 10) / 10) * (front ? 0.58 : 0.34);
    return {
      kind: KINDS[i % KINDS.length],
      x: Math.cos(angle) * reach * 470,
      y: Math.sin(angle) * reach * 640,
      size: 92 + random() * 82,
      delay: random() * 9,
      turns: random() > 0.5 ? 1 : -1,
      tilt: [random() * 360, random() * 360, random() * 360],
      front,
      blur: random() > 0.86 ? 3 : 0,
      phase: random() * TAU,
    };
  });
})();

function Slices({ front }: { front: boolean }) {
  const frame = useCurrentFrame();
  const { durationInFrames: end } = useVideoConfig();
  return SLICES.filter((s) => s.front === front).map((s, i) => {
    const up = interpolate(frame, [4 + s.delay, 44 + s.delay], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.exp) });
    const down = interpolate(frame, [end - 34 - s.delay, end - 8 - s.delay], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
    const out = up - down;
    const t = frame / end;
    const drift = Math.sin(t * TAU + s.phase);
    const [rx, ry, rz] = s.tilt;
    const spin = t * 360 * s.turns;
    return (
      <Img
        key={i}
        src={img(`slice-${s.kind}`)}
        style={{
          position: "absolute", left: 720, top: 720, width: s.size, height: s.size, marginLeft: -s.size / 2, marginTop: -s.size / 2,
          opacity: interpolate(out, [0.04, 0.16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          transform: `perspective(1400px) translate3d(${s.x * out + drift * 10}px, ${s.y * out + drift * 16}px, 0) rotateZ(${rz + spin * 0.5 + (1 - out) * 90}deg) rotateX(${Math.sin((rx / 360) * TAU + t * TAU) * 44}deg) rotateY(${Math.sin((ry / 360) * TAU + t * TAU) * 44}deg)`,
          filter: `brightness(${front ? 1.05 : 0.72}) blur(${s.blur}px)`,
        }}
      />
    );
  });
}

export function Hero() {
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Slices front={false} />
      {/* Black disappears with "lighten", so the slices behind the glass show through it. */}
      <Img src={img("box")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", mixBlendMode: "lighten", maskImage: "radial-gradient(ellipse 30% 26% at 50% 62%, #000 70%, transparent), linear-gradient(transparent 56%, #000 76%)" }} />
      <Slices front />
    </AbsoluteFill>
  );
}
