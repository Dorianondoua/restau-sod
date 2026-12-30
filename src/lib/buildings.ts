import * as THREE from "three";

/** Seeded random, so every scene is identical on each load and on each rendered frame. */
export function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

/** Dark wall with a grid of windows, a few of them lit. Drawn in the shader, so it costs no geometry. */
export function buildingMaterial(color: string, lit = 0.1) {
  const material = new THREE.MeshLambertMaterial({ color });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vCity;\nvarying vec3 vFace;\nvarying float vTop;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvCity = (instanceMatrix * vec4(position, 1.0)).xyz;\nvFace = normal;\nvTop = instanceMatrix[1][1];");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vCity;\nvarying vec3 vFace;\nvarying float vTop;\nfloat cityHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }")
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        if (abs(vFace.y) < 0.5 && vTop > 1.0) {
          vec2 wall = vec2(abs(vFace.x) > 0.5 ? vCity.z : vCity.x, vCity.y) * vec2(3.2, 2.6);
          vec2 cell = floor(wall);
          vec2 p = fract(wall);
          // Fades the pattern out when a window gets smaller than a pixel, to avoid shimmering.
          float sharpness = 1.0 - smoothstep(0.35, 0.9, max(fwidth(wall.x), fwidth(wall.y)));
          float pane = step(0.24, p.x) * step(p.x, 0.76) * step(0.22, p.y) * step(p.y, 0.74) * sharpness;
          float r = cityHash(cell + floor(vCity.xz * 0.4) + vFace.xz * 7.0);
          diffuseColor.rgb *= 1.0 - pane * 0.55;
          totalEmissiveRadiance += pane * step(${(1 - lit).toFixed(3)}, r) * mix(vec3(1.0, 0.62, 0.3), vec3(0.75, 0.85, 1.0), step(0.7, fract(r * 91.7))) * (0.35 + 0.65 * fract(r * 37.0));
        }`,
      );
  };
  return material;
}

export function instanced(geometry: THREE.BufferGeometry, material: THREE.Material, matrices: THREE.Matrix4[]) {
  const mesh = new THREE.InstancedMesh(geometry, material, matrices.length);
  matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
  return mesh;
}

export const box = (x: number, y: number, z: number, w: number, h: number, d: number) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y + h / 2, z), new THREE.Quaternion(), new THREE.Vector3(w, h, d));

/** Soft round glow, for lamps and headlights. */
export function glowTexture() {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const d = Math.hypot((i % size) - 63.5, Math.floor(i / size) - 63.5) / 63.5;
    data.set([255, 255, 255, 255 * Math.max(0, 1 - d) ** 2], i * 4);
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.needsUpdate = true;
  return texture;
}
