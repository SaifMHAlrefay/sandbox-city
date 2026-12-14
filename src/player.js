// The player character, third-person camera and controls (keyboard, mouse, touch).
import * as THREE from "three";
import { BOUND, CURB, KERB_H } from "./world.js";

export function makePlayer(scene) {
  const std = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .65 }, o));
  const g = new THREE.Group(), rig = new THREE.Group(); g.add(rig);
  const hoodie = std("#ff6a3d"), jeans = std("#2b3a52"), skin = std("#c68863"), shoe = std("#f4f1ea"), dark = std("#1d1b26");
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.3, .46, 6, 14), hoodie); torso.position.y = 1.12; torso.scale.set(1.05, 1, .82); rig.add(torso);
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(.36, .14, .05), std("#e85a30")); pocket.position.set(0, .98, .24); rig.add(pocket);
  const hood = new THREE.Mesh(new THREE.TorusGeometry(.17, .07, 8, 18), hoodie); hood.position.set(0, 1.48, -.08); hood.rotation.x = 1.2; rig.add(hood);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.08, .09, .12, 10), skin); neck.position.y = 1.55; rig.add(neck);
  const headG = new THREE.Group(); headG.position.y = 1.78; rig.add(headG);
  headG.add(new THREE.Mesh(new THREE.SphereGeometry(.24, 24, 18), skin));
  const hair = new THREE.Mesh(new THREE.SphereGeometry(.25, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.05), dark); hair.position.y = .03; hair.rotation.x = -.18; headG.add(hair);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(.262, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2.6), std("#13897f")); cap.position.y = .05; headG.add(cap);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .03, 20, 1, false, -Math.PI / 2, Math.PI), std("#13897f")); brim.position.set(0, .1, .16); brim.scale.z = 1.25; headG.add(brim);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), std("#120d0d", { roughness: .2 })); eye.position.set(s * .085, .0, .215); headG.add(eye);
    const ear = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), skin); ear.position.set(s * .235, -.01, 0); headG.add(ear);
  }
  const pack = new THREE.Mesh(new THREE.BoxGeometry(.44, .5, .22), std("#13897f")); pack.position.set(0, 1.15, -.3); rig.add(pack);
  const packTop = new THREE.Mesh(new THREE.CapsuleGeometry(.11, .22, 4, 8), std("#0f6f67")); packTop.rotation.z = Math.PI / 2; packTop.position.set(0, 1.42, -.3); rig.add(packTop);
  const limbs = [];
  for (const s of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(s * .14, .74, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(.105, .48, 4, 10), jeans); leg.position.y = -.33; hip.add(leg);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(.17, .11, .32), shoe); foot.position.set(0, -.66, .06); hip.add(foot);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(.18, .03, .33), dark); sole.position.set(0, -.72, .06); hip.add(sole);
    rig.add(hip);
    const sh = new THREE.Group(); sh.position.set(s * .38, 1.4, 0);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.085, .42, 4, 10), hoodie); arm.position.y = -.27; sh.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(.075, 10, 8), skin); hand.position.y = -.55; sh.add(hand);
    sh.rotation.z = s * .08; rig.add(sh);
    limbs.push({ hip, sh, s });
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  scene.add(g);
  return { g, rig, headG, limbs, x: 0, z: -6, y: 0, face: 0, phase: 0, speed: 0, t: 0 };
}

export function makeControls(dom, camera) {
  const keys = new Set();
  const c = { yaw: 0, pitch: .3, dist: 9, joy: { x: 0, y: 0 }, enabled: true, keys };
  const typing = e => e.target.closest && e.target.closest(".CodeMirror, textarea, input, select, [contenteditable]");
  addEventListener("keydown", e => { if (!typing(e)) keys.add(e.code); });
  addEventListener("keyup", e => keys.delete(e.code));
  addEventListener("blur", () => keys.clear());

  let look = null, joyId = null, joyO = null;
  const base = document.getElementById("joy"), knob = document.getElementById("knob");
  dom.addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse" && e.clientX < innerWidth * .45 && joyId === null) {
      joyId = e.pointerId; joyO = { x: e.clientX, y: e.clientY };
      base.style.display = "block"; base.style.left = e.clientX + "px"; base.style.top = e.clientY + "px"; knob.style.transform = "translate(-50%,-50%)";
    } else look = { id: e.pointerId, x: e.clientX, y: e.clientY };
    dom.setPointerCapture(e.pointerId);
  });
  dom.addEventListener("pointermove", e => {
    if (e.pointerId === joyId) {
      let dx = e.clientX - joyO.x, dy = e.clientY - joyO.y; const m = Math.hypot(dx, dy), R = 55;
      if (m > R) { dx *= R / m; dy *= R / m; }
      c.joy.x = dx / R; c.joy.y = -dy / R;
      knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    } else if (look && e.pointerId === look.id) {
      c.yaw -= (e.clientX - look.x) * .006; c.pitch = Math.max(.06, Math.min(1.1, c.pitch + (e.clientY - look.y) * .004));
      look.x = e.clientX; look.y = e.clientY;
    }
  });
  const end = e => {
    if (e.pointerId === joyId) { joyId = null; c.joy.x = c.joy.y = 0; base.style.display = "none"; }
    if (look && e.pointerId === look.id) look = null;
  };
  dom.addEventListener("pointerup", end); dom.addEventListener("pointercancel", end);
  dom.addEventListener("wheel", e => { c.dist = Math.max(4, Math.min(18, c.dist + e.deltaY * .01)); e.preventDefault(); }, { passive: false });
  return c;
}

const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
let camInit = false;
export function snapCamera() { camInit = false; }

export function stepPlayer(p, c, dt, world, zMax, camera) {
  const k = c.keys;
  let ix = 0, iz = 0;
  if (c.enabled) {
    if (k.has("KeyW") || k.has("ArrowUp")) iz += 1;
    if (k.has("KeyS") || k.has("ArrowDown")) iz -= 1;
    if (k.has("KeyD") || k.has("ArrowRight")) ix += 1;
    if (k.has("KeyA") || k.has("ArrowLeft")) ix -= 1;
    if (k.has("KeyQ")) c.yaw += dt * 1.8;
    if (k.has("KeyR")) c.yaw -= dt * 1.8;
    ix += c.joy.x; iz += c.joy.y;
  }
  const mag = Math.min(1, Math.hypot(ix, iz));
  const run = k.has("ShiftLeft") || k.has("ShiftRight") || Math.hypot(c.joy.x, c.joy.y) > .92;
  const target = mag > .05 ? (run ? 10 : 6) * mag : 0;
  p.speed += (target - p.speed) * Math.min(1, dt * 10);
  if (mag > .05) {
    const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), rx = -fz, rz = fx;
    const mx = fx * iz + rx * ix, mz = fz * iz + rz * ix, n = Math.hypot(mx, mz) || 1;
    p.x += mx / n * p.speed * dt; p.z += mz / n * p.speed * dt;
    const want = Math.atan2(mx, mz);
    let dA = want - p.face; dA = Math.atan2(Math.sin(dA), Math.cos(dA)); p.face += dA * Math.min(1, dt * 12);
  }
  p.x = Math.max(-BOUND, Math.min(BOUND, p.x));
  p.z = Math.max(-12, Math.min(zMax, p.z));
  for (const o of world.colliders) {
    const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), r = o.r + .45;
    if (d < r && d > 1e-4) { p.x = o.x + dx / d * r; p.z = o.z + dz / d * r; }
  }
  p.x = Math.max(-BOUND, Math.min(BOUND, p.x));
  // animation: walk cycle, a little lean when running, breathing when idle
  p.t += dt;
  const gy = Math.abs(p.x) > CURB ? KERB_H : 0;
  p.y += (gy - p.y) * Math.min(1, dt * 14);
  p.phase += dt * p.speed * 1.55;
  const amt = Math.min(1, p.speed / 6), sw = Math.sin(p.phase) * amt * .75;
  p.limbs.forEach(l => { l.hip.rotation.x = sw * l.s; l.sh.rotation.x = -sw * l.s * .9; });
  p.rig.rotation.x = Math.min(.18, p.speed * .014);
  p.rig.position.y = Math.abs(Math.sin(p.phase)) * .07 * amt + (1 - amt) * Math.sin(p.t * 2.2) * .012;
  p.headG.rotation.y = Math.sin(p.t * .5) * .15 * (1 - amt);
  p.g.position.set(p.x, p.y, p.z);
  p.g.rotation.y = p.face;
  // camera: smooth follow with a guard against clipping into shopfronts; widen the view when running
  const tx = p.x, ty = 1.6 + p.y, tz = p.z;
  let ox = -Math.sin(c.yaw) * Math.cos(c.pitch) * c.dist, oz = -Math.cos(c.yaw) * Math.cos(c.pitch) * c.dist, oy = Math.sin(c.pitch) * c.dist;
  const lim = 9.6;
  if (Math.abs(tx + ox) > lim) { const kk = Math.max(.15, (Math.sign(ox) * lim - tx) / ox); ox *= kk; oz *= kk; oy *= Math.max(.5, kk); }
  const want = new THREE.Vector3(tx + ox, ty + oy, tz + oz), wantLook = new THREE.Vector3(tx, ty, tz);
  if (!camInit) { camPos.copy(want); camLook.copy(wantLook); camInit = true; }
  const a = 1 - Math.exp(-dt * 12);
  camPos.lerp(want, a); camLook.lerp(wantLook, a);
  camera.position.copy(camPos); camera.lookAt(camLook);
  const fov = 58 + (p.speed > 7 ? 6 : 0);
  if (Math.abs(camera.fov - fov) > .05) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 4); camera.updateProjectionMatrix(); }
}
