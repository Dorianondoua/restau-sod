import * as THREE from "three";
import { PARTNERS } from "./content";

/** Camera stops along the scroll: overview, then one per partner. `f` runs from 0 to 4. */
const TARGETS = [[0, 0, 0], [-15, 3, -9], [13, 3, -14], [17, 3, 11], [-9, 3, 14]].map((p) => new THREE.Vector3(...(p as [number, number, number])));
const DISTANCE = [48, 25, 25, 25, 25];
const ANGLE = [0.78, 0.55, 0.95, 0.7, 1.1];
/** Moves the landmark aside (share of the width) to leave room for the card, in landscape only. */
const SHIFT = [0, -0.05, 0.12, -0.15, -0.15];

/** Seeded random, so the city is the same on every load. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

function landmark(index: number) {
  const group = new THREE.Group();
  const color = new THREE.Color(PARTNERS[index].color);
  const glow = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.3, roughness: 0.5 });
  const wall = new THREE.MeshStandardMaterial({ color: "#2b2e36", roughness: 0.8 });
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  if (index === 0) {
    add(new THREE.BoxGeometry(4.6, 4.4, 4.6), wall, 0, 2.2);
    const shape = new THREE.Shape([new THREE.Vector2(-1.2, -1.6), new THREE.Vector2(1.7, 0), new THREE.Vector2(-1.2, 1.6)]);
    const play = add(new THREE.ExtrudeGeometry(shape, { depth: 0.6, bevelSize: 0.12, bevelThickness: 0.12 }), glow, 0, 6.3);
    play.rotation.y = 0.55;
  } else if (index === 1) {
    add(new THREE.BoxGeometry(6.4, 0.6, 5), wall, 0, 0.3);
    add(new THREE.BoxGeometry(5, 3, 3.6), wall, 0, 2);
    for (let i = 0; i < 6; i++) add(new THREE.CylinderGeometry(0.22, 0.22, 3, 12), glow, -2.5 + i, 2.1, 2.2);
    const roof = add(new THREE.CylinderGeometry(0.1, 3.9, 1.5, 4), glow, 0, 4.3);
    roof.rotation.y = Math.PI / 4;
    roof.scale.z = 0.8;
  } else if (index === 2) {
    add(new THREE.BoxGeometry(6, 3, 4.6), wall, 0, 1.5);
    add(new THREE.CylinderGeometry(0.18, 0.18, 4.4, 12), glow, 0, 4.4).rotation.z = Math.PI / 2;
    for (const [x, r] of [[-1.9, 0.75], [-1.45, 1.05], [1.45, 1.05], [1.9, 0.75]]) add(new THREE.CylinderGeometry(r, r, 0.36, 28), glow, x, 4.4).rotation.z = Math.PI / 2;
  } else {
    add(new THREE.BoxGeometry(5.4, 2.8, 4.4), glow, 0, 1.4);
    add(new THREE.BoxGeometry(6, 0.4, 5), wall, 0, 3);
    for (let i = 0; i < 7; i++) add(new THREE.SphereGeometry(0.75, 18, 14), glow, -1.8 + (i % 4) * 1.2, 3.7, i < 4 ? -0.7 : 0.7);
  }
  const light = new THREE.PointLight(color, 60, 14);
  light.position.set(0, 6.5, 3);
  group.add(light);
  return group;
}

export function createCity(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0b0b0b");
  scene.fog = new THREE.Fog("#0b0b0b", 30, 78);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 160);

  scene.add(new THREE.HemisphereLight("#a3a7b0", "#0b0b0b", 1.1));
  const sun = new THREE.DirectionalLight("#e8ebf2", 1.9);
  sun.position.set(-22, 34, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006;
  Object.assign(sun.shadow.camera, { left: -46, right: 46, top: 46, bottom: -46, far: 100 });
  scene.add(sun);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: "#14161b", roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const random = rng(20260);
  const boxes: THREE.Matrix4[] = [];
  const put = (x: number, y: number, z: number, w: number, h: number, d: number) =>
    boxes.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y + h / 2, z), new THREE.Quaternion(), new THREE.Vector3(w, h, d)));
  for (let x = -46; x <= 46; x += 2.3) {
    for (let z = -46; z <= 46; z += 2.3) {
      const street = Math.abs(((x + 200) % 13.8) - 6.9) < 1.1 || Math.abs(((z + 200) % 16.1) - 8) < 1.1;
      const reserved = TARGETS.slice(1).some((t) => Math.abs(t.x - x) < 4.6 && Math.abs(t.z - z) < 4.4);
      if (street || reserved) continue;
      const h = 0.7 + random() ** 2.4 * 5.4;
      const w = 1.4 + random() * 0.6;
      const d = 1.4 + random() * 0.6;
      put(x, 0, z, w, h, d);
      if (random() > 0.45) put(x + (random() - 0.5) * 0.6, h, z + (random() - 0.5) * 0.6, w * 0.35, 0.2 + random() * 0.5, d * 0.35);
    }
  }
  const city = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: "#33353a", roughness: 0.82 }), boxes.length);
  boxes.forEach((m, i) => city.setMatrixAt(i, m));
  city.castShadow = city.receiveShadow = true;
  scene.add(city);

  PARTNERS.forEach((_, i) => {
    const mark = landmark(i);
    mark.position.set(TARGETS[i + 1].x, 0, TARGETS[i + 1].z);
    scene.add(mark);
  });
  sun.shadow.autoUpdate = false;
  sun.shadow.needsUpdate = true;

  const look = new THREE.Vector3();
  let current = 0;
  let queued = 0;
  const render = () => {
    queued = 0;
    const i = Math.min(3, Math.floor(current));
    const t = THREE.MathUtils.smoothstep(current - i, 0, 1);
    look.lerpVectors(TARGETS[i], TARGETS[i + 1], t);
    // Pull back between two stops, so the camera flies over the city.
    const lift = i > 0 ? Math.sin(t * Math.PI) * 9 : 0;
    const distance = THREE.MathUtils.lerp(DISTANCE[i], DISTANCE[i + 1], t) + lift;
    const angle = THREE.MathUtils.lerp(ANGLE[i], ANGLE[i + 1], t);
    camera.position.set(look.x + Math.sin(angle) * distance * 0.72, look.y + distance * 0.7, look.z + Math.cos(angle) * distance * 0.72);
    camera.lookAt(look);
    const { clientWidth: w, clientHeight: h } = canvas;
    if (w > h) camera.setViewOffset(w, h, THREE.MathUtils.lerp(SHIFT[i], SHIFT[i + 1], t) * w, 0, w, h);
    else camera.clearViewOffset();
    renderer.render(scene, camera);
  };
  const request = () => {
    if (!queued) queued = requestAnimationFrame(render);
  };
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < h ? 46 : 30;
    camera.updateProjectionMatrix();
    request();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  return {
    set(f: number) {
      current = THREE.MathUtils.clamp(f, 0, 4);
      request();
    },
    dispose() {
      cancelAnimationFrame(queued);
      observer.disconnect();
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
      renderer.dispose();
    },
  };
}
