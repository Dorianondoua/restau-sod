import * as THREE from "three";
import { box, buildingMaterial, glowTexture, instanced, rng } from "./buildings";
import { PARTNERS } from "./content";

/** Camera stops along the scroll: overview, then one per partner. `f` runs from 0 to 4. */
const TARGETS = [[0, 0, 0], [-15, 3, -9], [13, 3, -14], [17, 3, 11], [-9, 3, 14]].map((p) => new THREE.Vector3(...(p as [number, number, number])));
const DISTANCE = [48, 25, 25, 25, 25];
const ANGLE = [0.78, 0.55, 0.95, 0.7, 1.1];
/** Moves the landmark aside (share of the width) to leave room for the card, in landscape only. */
const SHIFT = [0, -0.05, 0.12, -0.15, -0.15];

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

/** Has no access to the page, so it can run in a worker: `city-view.ts` passes the size and visibility. */
export function createCity(canvas: HTMLCanvasElement | OffscreenCanvas, animated = true) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0b0b0b");
  scene.fog = new THREE.Fog("#0b0b0b", 30, 78);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 160);

  scene.add(new THREE.HemisphereLight("#a3a7b0", "#30343f", 1.2));
  const sun = new THREE.DirectionalLight("#e8ebf2", 1.9);
  sun.position.set(-22, 34, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006;
  Object.assign(sun.shadow.camera, { left: -46, right: 46, top: 46, bottom: -46, far: 100 });
  scene.add(sun);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshLambertMaterial({ color: "#14161b" }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const random = rng(20260);
  const isReserved = (x: number, z: number, w: number, d: number) => TARGETS.slice(1).some((t) => Math.abs(t.x - x) < w && Math.abs(t.z - z) < d);
  const boxes: THREE.Matrix4[] = [];
  for (let x = -46; x <= 46; x += 2.3) {
    for (let z = -46; z <= 46; z += 2.3) {
      const street = Math.abs(((x + 200) % 13.8) - 6.9) < 1.1 || Math.abs(((z + 200) % 16.1) - 8) < 1.1;
      if (street || isReserved(x, z, 4.6, 4.4)) continue;
      const h = 0.7 + random() ** 2.4 * 5.4;
      const w = 1.4 + random() * 0.6;
      const d = 1.4 + random() * 0.6;
      boxes.push(box(x, 0, z, w, h, d), box(x, h, z, w + 0.06, 0.07, d + 0.06));
      if (random() > 0.35) boxes.push(box(x + (random() - 0.5) * 0.6, h, z + (random() - 0.5) * 0.6, w * 0.35, 0.25 + random() * 0.5, d * 0.35));
      if (h > 4) boxes.push(box(x, h, z, 0.05, 1.3, 0.05));
    }
  }
  const city = instanced(new THREE.BoxGeometry(1, 1, 1), buildingMaterial("#383b42", 0.09), boxes);
  city.castShadow = city.receiveShadow = true;
  scene.add(city);

  // Traffic: soft white and red lights that run along the streets.
  const lanes = [-27.5, -13.7, 0.1, 13.9, 27.7].map((at) => ({ at, alongX: false })).concat([-30.9, -14.9, 1.2, 17.3, 33.4].map((at) => ({ at, alongX: true })));
  const cars = Array.from({ length: 90 }, (_, i) => {
    const direction = random() > 0.5 ? 1 : -1;
    return { ...lanes[i % lanes.length], direction, start: random() * 92, speed: 2.4 + random() * 2.2 };
  });
  const glow = glowTexture();
  const traffic = instanced(
    new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }),
    cars.map(() => new THREE.Matrix4()),
  );
  traffic.frustumCulled = false;
  cars.forEach((car, i) => traffic.setColorAt(i, new THREE.Color(car.direction > 0 ? "#ffe0b0" : "#ff4a30")));
  scene.add(traffic);
  const matrix = new THREE.Matrix4();
  const drive = (seconds: number) => {
    cars.forEach((car, i) => {
      const run = ((((car.start + car.direction * car.speed * seconds) % 92) + 92) % 92) - 46;
      const side = car.at + car.direction * 0.45;
      const x = car.alongX ? run : side;
      const z = car.alongX ? side : run;
      // Two streets cross a landmark: the car disappears while it is inside.
      const size = isReserved(x, z, 3.6, 3) ? 0 : 1;
      matrix.makeScale((car.alongX ? 1.9 : 0.75) * size, 1, (car.alongX ? 0.75 : 1.9) * size).setPosition(x, 0.12, z);
      traffic.setMatrixAt(i, matrix);
    });
    traffic.instanceMatrix.needsUpdate = true;
  };
  drive(0);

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
  let ready = false;
  let w = 0;
  let h = 0;
  let density = 1;
  const render = () => {
    queued = 0;
    if (!ready || !w || !h) return;
    const i = Math.min(3, Math.floor(current));
    const t = THREE.MathUtils.smoothstep(current - i, 0, 1);
    look.lerpVectors(TARGETS[i], TARGETS[i + 1], t);
    // Pull back between two stops, so the camera flies over the city.
    const lift = i > 0 ? Math.sin(t * Math.PI) * 9 : 0;
    const distance = THREE.MathUtils.lerp(DISTANCE[i], DISTANCE[i + 1], t) + lift;
    const angle = THREE.MathUtils.lerp(ANGLE[i], ANGLE[i + 1], t);
    camera.position.set(look.x + Math.sin(angle) * distance * 0.72, look.y + distance * 0.7, look.z + Math.cos(angle) * distance * 0.72);
    camera.lookAt(look);
    if (w > h) camera.setViewOffset(w, h, THREE.MathUtils.lerp(SHIFT[i], SHIFT[i + 1], t) * w, 0, w, h);
    else camera.clearViewOffset();
    renderer.render(scene, camera);
  };
  const request = () => {
    if (!queued) queued = requestAnimationFrame(render);
  };
  // Shaders compile in the background, so the page does not freeze.
  let disposed = false;
  renderer.compileAsync(scene, camera).then(() => {
    if (disposed) return;
    ready = true;
    request();
  });
  // The traffic only runs while the section is on screen.
  let visible = false;
  let loop = 0;
  let quality = 1;
  let last = 0;
  let average = 16;
  const tick = (time: number) => {
    loop = visible ? requestAnimationFrame(tick) : 0;
    // Lowers the resolution step by step when the device cannot keep up. Long gaps are pauses, not slow frames.
    const gap = time - last;
    last = time;
    if (gap < 250) average += (gap - average) * 0.05;
    if (average > 19.5 && quality > 0.55) {
      quality -= 0.15;
      average = 16;
      resize();
    }
    drive(time / 1000);
    cancelAnimationFrame(queued);
    render();
  };
  const resize = () => {
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(density, 1.75) * quality);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < h ? 46 : 30;
    camera.updateProjectionMatrix();
    request();
  };

  return {
    resize(width: number, height: number, pixelRatio: number) {
      [w, h, density] = [width, height, pixelRatio];
      resize();
    },
    show(value: boolean) {
      visible = animated && value;
      if (visible && !loop) loop = requestAnimationFrame(tick);
    },
    set(f: number) {
      current = THREE.MathUtils.clamp(f, 0, 4);
      request();
    },
    dispose() {
      disposed = true;
      ready = false;
      visible = false;
      cancelAnimationFrame(loop);
      cancelAnimationFrame(queued);
      glow.dispose();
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
