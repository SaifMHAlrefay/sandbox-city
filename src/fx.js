// Atmosphere: shader sky (sunset gradient, sun, clouds, stars), reflections, water ripples, glowing dust and bloom.
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

export const SUN_DIR = new THREE.Vector3(-0.72, 0.09, 0.69).normalize();

const SKY_VS = `varying vec3 vDir;
void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`;
const SKY_FS = `uniform vec3 sunDir; uniform float time; varying vec3 vDir;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
void main(){
  vec3 d = normalize(vDir); float h = d.y;
  vec3 zen = vec3(0.035, 0.09, 0.13), mid = vec3(0.10, 0.26, 0.31), hor = vec3(0.96, 0.55, 0.34), low = vec3(0.99, 0.74, 0.46);
  vec3 c = mix(hor, mid, smoothstep(0.0, 0.28, h));
  c = mix(c, zen, smoothstep(0.28, 0.85, h));
  c = mix(low, c, smoothstep(-0.04, 0.05, h));
  float az = max(dot(normalize(vec3(d.x, 0.0, d.z)), normalize(vec3(sunDir.x, 0.0, sunDir.z))), 0.0);
  c = mix(c, vec3(1.0, 0.62, 0.38), pow(az, 4.0) * (1.0 - smoothstep(0.0, 0.35, h)) * 0.55);
  vec2 uv = d.xz / (h + 0.12) * 1.3 + vec2(time * 0.004, 0.0);
  float cl = smoothstep(0.5, 0.85, fbm(uv)) * smoothstep(0.02, 0.1, h) * (1.0 - smoothstep(0.32, 0.6, h));
  vec3 cloudCol = mix(vec3(1.0, 0.62, 0.48), vec3(0.32, 0.30, 0.40), smoothstep(0.04, 0.3, h));
  cloudCol = mix(cloudCol, vec3(1.0, 0.75, 0.55), pow(az, 6.0) * 0.6);
  c = mix(c, cloudCol, cl * 0.8);
  c = pow(c, vec3(2.2));
  float sd = max(dot(d, sunDir), 0.0);
  c += vec3(1.0, 0.45, 0.18) * pow(sd, 12.0) * 0.35 + vec3(1.0, 0.75, 0.45) * smoothstep(0.9993, 0.9997, sd) * 6.0;
  vec2 g = floor(vec2(atan(d.z, d.x) * 260.0, asin(clamp(h, -1.0, 1.0)) * 260.0));
  float s = hash(g);
  float tw = 0.55 + 0.45 * sin(time * 1.7 + s * 60.0);
  c += vec3(0.9, 0.95, 1.0) * step(0.9975, s) * smoothstep(0.22, 0.6, h) * tw * (1.0 - cl) * 1.6;
  gl_FragColor = vec4(c, 1.0);
}`;

export function makeSky() {
  const mat = new THREE.ShaderMaterial({ vertexShader: SKY_VS, fragmentShader: SKY_FS, uniforms: { sunDir: { value: SUN_DIR }, time: { value: 0 } }, side: THREE.BackSide, depthWrite: false, fog: false });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1000, 48, 24), mat);
  mesh.frustumCulled = false; mesh.renderOrder = -1;
  return mesh;
}

export function makeEnvironment(renderer) {
  const s = new THREE.Scene(); s.add(makeSky());
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(s, 0.02).texture; pm.dispose();
  return env;
}

// A tileable ripple normal map, scrolled every frame for the marina and island water.
export function waterNormal() {
  const N = 256, c = document.createElement("canvas"); c.width = c.height = N;
  const g = c.getContext("2d"), img = g.createImageData(N, N), H = new Float32Array(N * N);
  const waves = [[3, 1, .9, .3], [1, 4, .7, 1.7], [5, 2, .5, 2.4], [2, 7, .35, .8], [9, 3, .25, 4.1], [6, 11, .15, 2.9]];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let h = 0; for (const [a, b, amp, ph] of waves) h += amp * Math.sin((a * x + b * y) / N * Math.PI * 2 + ph);
    H[y * N + x] = h;
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = H[y * N + (x + 1) % N] - H[y * N + (x - 1 + N) % N], dy = H[((y + 1) % N) * N + x] - H[((y - 1 + N) % N) * N + x];
    const v = new THREE.Vector3(-dx * 2.2, -dy * 2.2, 1).normalize(), i = (y * N + x) * 4;
    img.data[i] = (v.x * .5 + .5) * 255; img.data[i + 1] = (v.y * .5 + .5) * 255; img.data[i + 2] = (v.z * .5 + .5) * 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function glowSprite() {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(.25, "rgba(255,255,255,.6)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

// Glowing dust and fireflies drifting around the player.
export function makeMotes(count = 260) {
  const pos = new Float32Array(count * 3), seed = new Float32Array(count);
  for (let i = 0; i < count; i++) { pos[i * 3] = (Math.random() - .5) * 50; pos[i * 3 + 1] = Math.random() * 9 + .3; pos[i * 3 + 2] = (Math.random() - .5) * 60; seed[i] = Math.random() * 100; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ size: .22, map: glowSprite(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  mat.color.setRGB(2.4, 1.6, .8);
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false;
  pts.userData.update = (t, dt, px, pz) => {
    const a = geo.attributes.position.array;
    for (let i = 0; i < count; i++) {
      let x = a[i * 3], y = a[i * 3 + 1], z = a[i * 3 + 2];
      x += Math.sin(t * .6 + seed[i]) * dt * .4; y += dt * (.15 + Math.sin(seed[i]) * .1); z += Math.cos(t * .5 + seed[i]) * dt * .4;
      if (y > 9.5) y = .3;
      if (x - px > 25) x -= 50; if (px - x > 25) x += 50;
      if (z - pz > 30) z -= 60; if (pz - z > 30) z += 60;
      a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z;
    }
    geo.attributes.position.needsUpdate = true;
  };
  return pts;
}

export function makeComposer(renderer, scene, camera, coarse) {
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const res = new THREE.Vector2(innerWidth, innerHeight).multiplyScalar(coarse ? .5 : 1);
  const bloom = new UnrealBloomPass(res, coarse ? .4 : .5, .5, .86);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(innerWidth, innerHeight);
  return { composer, bloom };
}
