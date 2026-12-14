// Townsfolk strolling up and down the boulevard so the city feels lived in.
import * as THREE from "three";
import { DISTRICTS } from "./data.js";
import { L } from "./world.js";

const SKIN = ["#c68863", "#8d5a3b", "#e0b48f", "#a86f4c", "#f0c9a0", "#6b4430"];
const TOPS = ["#2f7fc1", "#e0a422", "#13897f", "#d9603b", "#f4efe4", "#6d5bd0", "#2b3540", "#c2410c", "#86913a"];
const BOTTOMS = ["#2b3a52", "#3b2a22", "#1d1b26", "#5b5348", "#e7dcc8"];

export function makePeople(scene, world, perDistrict = 4) {
  const std = c => new THREE.MeshStandardMaterial({ color: c, roughness: .7 });
  const walkers = [];
  DISTRICTS.forEach((d, i) => {
    for (let k = 0; k < perDistrict; k++) {
      const pick = a => a[Math.floor(Math.random() * a.length)];
      const g = new THREE.Group(), top = std(pick(TOPS));
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(.28, .5, 4, 10), top); body.position.y = 1.1; g.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(.22, 14, 10), std(pick(SKIN))); head.position.y = 1.72; g.add(head);
      if (Math.random() < .6) { const hair = new THREE.Mesh(new THREE.SphereGeometry(.23, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2.1), std(pick(["#1d1410", "#3a2616", "#6b4a2a", "#c9c2b5"]))); hair.position.y = 1.75; g.add(hair); }
      else { const hat = new THREE.Mesh(new THREE.CylinderGeometry(.2, .24, .16, 12), std(pick(TOPS))); hat.position.y = 1.9; g.add(hat); }
      const legs = [], arms = [], bottom = std(pick(BOTTOMS));
      for (const s of [-1, 1]) {
        const hip = new THREE.Group(); hip.position.set(s * .12, .72, 0);
        const leg = new THREE.Mesh(new THREE.CapsuleGeometry(.095, .45, 4, 8), bottom); leg.position.y = -.33; hip.add(leg); g.add(hip); legs.push(hip);
        const sh = new THREE.Group(); sh.position.set(s * .35, 1.36, 0);
        const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.07, .4, 4, 8), top); arm.position.y = -.25; sh.add(arm); g.add(sh); arms.push(sh);
      }
      if (Math.random() < .35) { const bag = new THREE.Mesh(new THREE.BoxGeometry(.3, .32, .12), std(pick(TOPS))); bag.position.set(.38, .85, 0); g.add(bag); }
      g.traverse(o => { if (o.isMesh) o.castShadow = true; });
      const lane = (Math.random() < .5 ? -1 : 1) * (2.2 + Math.random() * 2.4);
      const w = { g, legs, arms, x: lane, z: i * L + 6 + Math.random() * (L - 12), dir: Math.random() < .5 ? 1 : -1, speed: 1.1 + Math.random() * .7,
        z0: i * L + 6, z1: (i + 1) * L - 6, phase: Math.random() * 6, pause: 0, col: { x: lane, z: 0, r: .45 } };
      scene.add(g); world.colliders.push(w.col); walkers.push(w);
    }
  });
  return {
    update(dt, px, pz) {
      for (const w of walkers) {
        const near = Math.hypot(w.x - px, w.z - pz) < 1.6 && Math.sign(pz - w.z) === w.dir;
        if (w.pause > 0) w.pause -= dt;
        const moving = !near && w.pause <= 0;
        if (moving) {
          w.z += w.dir * w.speed * dt;
          if (w.z > w.z1 || w.z < w.z0) { w.dir *= -1; w.z = Math.max(w.z0, Math.min(w.z1, w.z)); if (Math.random() < .5) w.pause = 1 + Math.random() * 3; }
          w.phase += dt * w.speed * 3.2;
        }
        const sw = moving ? Math.sin(w.phase) * .6 : 0;
        w.legs.forEach((l, k) => { l.rotation.x = sw * (k ? 1 : -1); });
        w.arms.forEach((a, k) => { a.rotation.x = -sw * (k ? 1 : -1) * .8; });
        w.g.position.set(w.x, moving ? Math.abs(Math.sin(w.phase)) * .05 : 0, w.z);
        w.g.rotation.y = w.dir > 0 ? 0 : Math.PI;
        w.col.x = w.x; w.col.z = w.z;
      }
    }
  };
}
