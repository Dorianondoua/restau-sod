import { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { box, buildingMaterial, glowTexture, instanced, rng } from "../lib/buildings";

/** The street repeats every LENGTH units and moves by exactly that much per loop, so the video never jumps. */
const LENGTH = 60;
const ROAD = 3.3;
/** Moves the whole scene down, to leave room for the title. In world units. */
const DROP = 1.9;

function createStreet(canvas: HTMLCanvasElement, width: number, height: number) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(width, height, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#04070d");
  const view = 9.2;
  const aspect = width / height;
  const camera = new THREE.OrthographicCamera(-view * aspect, view * aspect, view + DROP, -view + DROP, 0.1, 200);
  camera.position.set(50, 40.8, 50);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight("#7d92c4", "#05070c", 1.7));
  const moon = new THREE.DirectionalLight("#b9caff", 1.5);
  moon.position.set(-18, 30, 10);
  moon.castShadow = true;
  moon.shadow.mapSize.set(4096, 4096);
  moon.shadow.bias = -0.0008;
  Object.assign(moon.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, far: 110 });
  scene.add(moon);

  const world = new THREE.Group();
  scene.add(world);
  const plane = (w: number, color: string, x: number, y: number) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, LENGTH * 3), new THREE.MeshStandardMaterial({ color, roughness: 0.95 }));
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, 0);
    mesh.receiveShadow = true;
    world.add(mesh);
  };
  plane(140, "#10151f", 0, -0.02);
  plane(ROAD * 2, "#1a2130", 0, 0);

  const random = rng(77);
  const towers: THREE.Matrix4[] = [];
  const kerbs: THREE.Matrix4[] = [];
  const dashes: THREE.Matrix4[] = [];
  const lamps: THREE.Matrix4[] = [];
  const pools: THREE.Matrix4[] = [];
  const flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  const repeat = (add: (z: number) => void) => [-LENGTH, 0, LENGTH].forEach(add);
  for (const side of [-1, 1]) repeat((o) => kerbs.push(box(side * (ROAD + 0.75), 0, o, 1.3, 0.14, LENGTH)));
  for (let z = 0; z < LENGTH; z += 3) repeat((o) => dashes.push(box(-2.1, 0, z + o - LENGTH / 2, 0.09, 0.012, 1.4)));
  for (let z = 0; z < LENGTH; z += 10) {
    for (const side of [-1, 1]) {
      repeat((o) => {
        const at = z + o - LENGTH / 2 + (side > 0 ? 5 : 0);
        lamps.push(box(side * (ROAD + 0.4), 0, at, 0.07, 2.1, 0.07));
        pools.push(new THREE.Matrix4().compose(new THREE.Vector3(side * (ROAD - 0.2), 0.16, at), flat, new THREE.Vector3(5, 5, 1)));
      });
    }
  }
  for (let column = 0; column < 7; column++) {
    for (let z = 0; z < LENGTH; z += 3.75) {
      for (const side of [-1, 1]) {
        const x = side * (ROAD + 3.4 + column * 3.5);
        // On the camera side, a tower must stay short enough not to hide the road.
        const limit = side > 0 ? Math.max(0.6, x - ROAD - 2.2) : 7;
        const h = Math.min(limit, 1 + random() ** 1.7 * 7);
        const w = 2.3 + random() * 0.8;
        const d = 2.5 + random() * 0.8;
        const roof = random();
        repeat((o) => {
          const at = z + o - LENGTH / 2;
          towers.push(box(x, 0, at, w, h, d), box(x, h, at, w + 0.08, 0.1, d + 0.08));
          if (roof > 0.3) towers.push(box(x + (roof - 0.6) * 1.4, h + 0.1, at + (roof - 0.6), 0.7, 0.35 + roof * 0.4, 0.8));
        });
      }
    }
  }
  const shadowed = (mesh: THREE.InstancedMesh) => {
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    world.add(mesh);
  };
  const cube = new THREE.BoxGeometry(1, 1, 1);
  shadowed(instanced(cube, buildingMaterial("#272d3b", 0.1), towers));
  shadowed(instanced(cube, new THREE.MeshStandardMaterial({ color: "#2a3346", roughness: 0.9 }), kerbs));
  shadowed(instanced(cube, new THREE.MeshStandardMaterial({ color: "#3a4356" }), lamps));
  shadowed(instanced(cube, new THREE.MeshStandardMaterial({ color: "#8d97ad", emissive: "#59627a", emissiveIntensity: 0.5 }), dashes));

  const map = glowTexture();
  const glow = (color: string, opacity: number) => new THREE.MeshBasicMaterial({ map, color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const lights = instanced(new THREE.PlaneGeometry(1, 1), glow("#ff9a55", 0.32), pools);
  lights.frustumCulled = false;
  world.add(lights);
  // Headlights stay with the truck.
  for (const x of [-0.7, 0.8]) {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 8), glow("#ffc890", 0.6));
    beam.rotation.x = -Math.PI / 2;
    beam.position.set(x, 0.18, 6.4);
    scene.add(beam);
  }
  return (progress: number) => {
    world.position.z = -progress * LENGTH;
    renderer.render(scene, camera);
  };
}

/** Wheels of the cut-out: centre and radii in % of the picture, measured on the image. */
const WHEELS = [[29.7, 88.5], [73.2, 62.3], [83.5, 54.0], [93.3, 45.5]];

export function Delivery() {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();
  const canvas = useRef<HTMLCanvasElement>(null);
  const draw = useRef<((p: number) => void) | null>(null);
  useLayoutEffect(() => {
    draw.current ??= createStreet(canvas.current!, width, height);
    draw.current(frame / durationInFrames);
  }, [frame, durationInFrames, width, height]);

  const t = (frame / durationInFrames) * Math.PI * 2;
  const bump = Math.sin(t * 24) * 1.1 + Math.sin(t * 37) * 0.7;
  const sway = Math.sin(t) * 10;
  return (
    <AbsoluteFill style={{ background: "#04070d" }}>
      <canvas ref={canvas} width={width} height={height} style={{ width: "100%", height: "100%" }} />
      <div style={{ position: "absolute", left: "50%", top: "51.5%", width: 560, transform: `translate(-50%, -50%) translate(${sway}px, ${-sway * 0.577}px)` }}>
        <div style={{ position: "absolute", inset: "30% -4% -8% -2%", background: "radial-gradient(closest-side, #000000d0, transparent)", transform: "rotate(-30deg) scaleY(0.62)" }} />
        <div style={{ position: "relative", transform: `translateY(${bump}px)` }}>
          <Img src={staticFile("images/truck.webp")} style={{ display: "block", width: "100%", filter: "brightness(1.18) saturate(1.05)" }} />
          {WHEELS.map(([x, y]) => (
            <div key={x} style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: "4.6%", aspectRatio: "0.72", transform: "translate(-50%, -50%) rotate(12deg)", borderRadius: "50%", overflow: "hidden" }}>
              <div style={{ position: "absolute", inset: "-20%", transform: `rotate(${-frame * 47}deg)`, background: "repeating-conic-gradient(#0a0d14 0 26deg, #8e99ad 34deg 38deg, #0a0d14 46deg 72deg)", opacity: 0.75, filter: "blur(1.4px)" }} />
            </div>
          ))}
        </div>
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(#0b0b0bb0, transparent 34%), radial-gradient(ellipse at 50% 55%, transparent 42%, #0b0b0bd9 100%)" }} />
    </AbsoluteFill>
  );
}
