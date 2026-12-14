// Builds Sandbox City: one long boulevard, six districts that rise from a low souk to a skyline.
import * as THREE from "three";
import { DISTRICTS, PLACES } from "./data.js";
import * as TX from "./textures.js";
import { waterNormal, glowSprite } from "./fx.js";
const { rr, rnd } = TX;

export const L = 80;            // length of each district along the boulevard (z)
export const WALK = 10;         // shop facades sit at x = +/-WALK
export const BOUND = 9.3;       // how far from the centre line the player may walk
export const CURB = 7.05;       // sidewalks start here and are raised slightly
export const KERB_H = .12;
const SLOTS = [[-1, 22], [1, 22], [-1, 54], [1, 54]];

const STYLE = {
  souk:     { shopH: 8,  fill: [6, 12],   faces: [["#d39a62", "#b97c48", "#5a3524", .35, "arch"], ["#c98458", "#a86a3e", "#4e2c1e", .4, "arch"], ["#e0b07a", "#c08d55", "#5a3524", .3, "arch"]], roof: "#b8804e", walk: ["#d8b98a", "#cfae7c"], neon: "#ffb347" },
  marina:   { shopH: 12, fill: [10, 26],  faces: [["#eef2f2", "#cfd8dc", "#2e5a6e", .3], ["#dfe9ee", "#bccbd2", "#27506a", .35], ["#e8e2d6", "#cdc4b3", "#2e5a6e", .3]], roof: "#b9c4c7", walk: ["#cfd5d4", "#c4cbca"], neon: "#5cc8ff" },
  downtown: { shopH: 34, fill: [30, 80],  faces: [["#3d4f63", "#2a3646", "#1c2a38", .45], ["#4a4f5c", "#33363f", "#1e2230", .5], ["#2f5560", "#22404a", "#15303a", .4]], roof: "#252f3c", walk: ["#b9b2a6", "#aea79b"], neon: "#ffd23f" },
  factory:  { shopH: 13, fill: [8, 20],   faces: [["#8b8676", "#5e5a4f", "#2f3a3a", .3], ["#7d6f5e", "#594c3f", "#2b3333", .35], ["#96907f", "#6a6556", "#2f3a3a", .25]], roof: "#55513f", walk: ["#a7a294", "#9c978a"], neon: "#c6e24a" },
  island:   { shopH: 10, fill: [6, 14],   faces: [["#f4f1ea", "#d8e6e3", "#2c6d70", .35], ["#eae4d6", "#cfe0dc", "#2c6d70", .3], ["#f1ece4", "#d4e8e4", "#25605f", .4]], roof: "#ddd5c4", walk: ["#e9dfcc", "#dfd4bf"], neon: "#4ff0d8" },
  skyline:  { shopH: 70, fill: [70, 170], faces: [["#22202c", "#3a3446", "#141320", .5], ["#2a2533", "#463c52", "#171424", .55], ["#1c2230", "#313a4c", "#121826", .5]], roof: "#1a1822", walk: ["#3a3742", "#34313c"], neon: "#f2b632" }
};

function scaleUV(geo, w, h, d, tile = 16) {
  const uv = geo.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) {
    const i = f * 4 + v; uv.setXY(i, uv.getX(i) * dims[f][0] / tile, uv.getY(i) * dims[f][1] / tile);
  }
  return geo;
}

// Collects many small copies of one shape and draws them in a single call.
class Batch {
  constructor(geo, mat, colored = false) { this.geo = geo; this.mat = mat; this.items = []; this.colored = colored; }
  push(x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, color) { this.items.push([x, y, z, sx, sy, sz, ry, color]); }
  build(scene, shadow = true) {
    if (!this.items.length) return null;
    const m = new THREE.InstancedMesh(this.geo, this.mat, this.items.length);
    const o = new THREE.Object3D(), col = new THREE.Color();
    this.items.forEach((it, i) => {
      o.position.set(it[0], it[1], it[2]); o.scale.set(it[3], it[4], it[5]); o.rotation.set(0, it[6], 0); o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      if (this.colored) m.setColorAt(i, col.set(it[7] || "#ffffff"));
    });
    m.castShadow = shadow; m.receiveShadow = true; scene.add(m); return m;
  }
}

export function buildWorld(scene, opts = {}) {
  const mats = {}, colliders = [], doors = [], gates = [], spin = [], bob = [], pulse = [], waters = [];
  for (const id in STYLE) {
    mats[id] = {
      sides: STYLE[id].faces.map(([base, frame, glass, lit, style]) => {
        const [map, glow] = TX.facade(base, frame, glass, lit, style);
        return new THREE.MeshStandardMaterial({ map, emissiveMap: glow, emissive: 0xffffff, emissiveIntensity: .95, roughness: .7, metalness: id === "downtown" || id === "skyline" ? .35 : .05 });
      }),
      roof: new THREE.MeshStandardMaterial({ color: STYLE[id].roof, roughness: .9 })
    };
  }
  const std = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .8 }, o));
  const glowMat = (color, i = 1.4) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: i, roughness: .5 });
  const hdr = (color, k) => { const m = new THREE.MeshBasicMaterial({ color }); m.color.multiplyScalar(k); return m; };

  // batched details
  const B = {
    parapet: new Batch(new THREE.BoxGeometry(1, 1, 1), std("#ffffff", { roughness: .9 }), true),
    ac: new Batch(new THREE.BoxGeometry(1.4, .9, 1.1), std("#b8bcc0", { metalness: .4, roughness: .5 })),
    tank: new Batch(new THREE.CylinderGeometry(.8, .8, 1.6, 12), std("#d9d4c7", { roughness: .6 })),
    mast: new Batch(new THREE.CylinderGeometry(.08, .12, 1, 6), std("#3b3b44", { metalness: .6 })),
    redLight: new Batch(new THREE.SphereGeometry(.35, 8, 6), hdr("#ff3b2a", 4)),
    lampHead: new Batch(new THREE.SphereGeometry(.3, 12, 8), hdr("#ffd08a", 3.2)),
    lampPole: new Batch(new THREE.CylinderGeometry(.07, .1, 5, 8), std("#2b2b33", { metalness: .5 })),
    pool: new Batch(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glowSprite(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color("#ffb066").multiplyScalar(.4) })),
    lantern: new Batch(new THREE.SphereGeometry(.17, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 3, 3) }), true),
    pot: new Batch(new THREE.CylinderGeometry(.38, .3, .6, 12), std("#8a4b32")),
    bush: new Batch(new THREE.IcosahedronGeometry(.55, 1), std("#2f8a5a", { flatShading: true }))
  };

  function box(w, h, d, x, z, dist, y = 0, crown = true) {
    const sides = mats[dist].sides, side = sides[Math.floor(rnd() * sides.length)];
    const g = scaleUV(new THREE.BoxGeometry(w, h, d), w, h, d);
    const m = new THREE.Mesh(g, [side, side, mats[dist].roof, mats[dist].roof, side, side]);
    m.position.set(x, y + h / 2, z); m.castShadow = m.receiveShadow = true; scene.add(m);
    const top = y + h;
    B.parapet.push(x, top + .3, z, w + .3, .6, d + .3, 0, STYLE[dist].roof);
    const nAc = Math.floor(rr(0, 3));
    for (let k = 0; k < nAc; k++) B.ac.push(x + rr(-w / 3, w / 3), top + .45, z + rr(-d / 3, d / 3), 1, 1, 1, rr(0, 3));
    if (h < 22 && rnd() < .35) B.tank.push(x + rr(-w / 4, w / 4), top + .8, z + rr(-d / 4, d / 4));
    if (crown && (dist === "downtown" || dist === "skyline") && h > 30 && rnd() < .55) {
      box(w * .68, h * rr(.12, .22), d * .68, x, z, dist, top, false);
    } else if (h > 28 && rnd() < .7) {
      const mh = rr(4, 12); B.mast.push(x, top + mh / 2, z, 1, mh, 1); B.redLight.push(x, top + mh + .2, z);
    }
    return m;
  }
  function add(geo, mat, x, y, z, shadow = true) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; scene.add(m); return m; }
  function facePlane(w, h, mat, side, x, y, z) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z); m.rotation.y = -side * Math.PI / 2; scene.add(m); return m;
  }

  // ---------- ground, road, sidewalks, crossings ----------
  const total = DISTRICTS.length * L;
  const ground = add(new THREE.PlaneGeometry(1400, total + 900), std("#b99772", { roughness: 1 }), 0, -.01, total / 2, false);
  ground.rotation.x = -Math.PI / 2;
  const roadTex = TX.road(); roadTex.repeat.set(1, (total + 40) / 14);
  const road = add(new THREE.PlaneGeometry(14.1, total + 40), new THREE.MeshStandardMaterial({ map: roadTex, roughness: .55, metalness: .1 }), 0, .02, total / 2 - 10, false);
  road.rotation.x = -Math.PI / 2;
  DISTRICTS.forEach((d, i) => {
    const t = TX.curbTiles(...STYLE[d.id].walk); t.repeat.set(1.5, L / 2);
    const top = new THREE.MeshStandardMaterial({ map: t, roughness: .85 });
    const edge = d.id === "skyline" ? hdr("#f2b632", 2.2) : std("#e7dcc8", { roughness: .6 });
    for (const s of [-1, 1]) {
      const w = add(new THREE.BoxGeometry(3.6, KERB_H, L), [edge, edge, top, top, edge, edge], s * 8.85, KERB_H / 2, i * L + L / 2, false);
      w.receiveShadow = true;
      add(new THREE.BoxGeometry(.18, KERB_H + .02, L), edge, s * (CURB + .09), (KERB_H + .02) / 2, i * L + L / 2, false);
    }
    if (i > 0) for (const dz of [-4.5, 4.5]) {
      const cw = add(new THREE.PlaneGeometry(14, 3), new THREE.MeshBasicMaterial({ map: TX.crosswalk(), transparent: true, opacity: .8 }), 0, .03, i * L + dz, false);
      cw.rotation.x = -Math.PI / 2; cw.material.map.repeat.set(1.75, 1); cw.material.map.wrapS = THREE.RepeatWrapping;
    }
  });

  // ---------- start plaza ----------
  for (let x = -26; x <= 26; x += 13) box(12, rr(7, 11), 10, x, -22, "souk");
  for (const s of [-1, 1]) for (let z = -14; z < 0; z += 7) box(12, rr(6, 9), 6.5, s * 16, z, "souk");
  welcomeArch(2.5, "SANDBOX CITY", "Every till is broken · pay by fixing code", "#ff6a3d");

  function welcomeArch(z, title, sub, color) {
    const pm = std("#2a2230", { metalness: .3, roughness: .5 });
    for (const s of [-1, 1]) {
      add(new THREE.BoxGeometry(1.2, 10, 1.2), pm, s * 9.7, 5, z);
      add(new THREE.BoxGeometry(.16, 9.4, .16), hdr(color, 2.5), s * 9.7 - s * .62, 5, z - .62, false);
      add(new THREE.BoxGeometry(.16, 9.4, .16), hdr(color, 2.5), s * 9.7 - s * .62, 5, z + .62, false);
    }
    add(new THREE.BoxGeometry(20.6, 1.6, 1.3), pm, 0, 10.3, z);
    const sm = new THREE.MeshBasicMaterial({ map: TX.neon(title, sub, color) }); sm.color.multiplyScalar(1.1);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.5), sm);
    sg.position.set(0, 10.3, z - .67); sg.rotation.y = Math.PI; scene.add(sg);
    const back = sg.clone(); back.position.z = z + .67; back.rotation.y = 0; scene.add(back);
    for (const s of [-1, 1]) colliders.push({ x: s * 9.7, z, r: .95 });
  }

  // ---------- districts ----------
  DISTRICTS.forEach((d, i) => {
    const z0 = i * L, st = STYLE[d.id];
    if (i > 0) {
      welcomeArch(z0, d.name.toUpperCase(), `Tier ${d.tier} · ${d.lang}`, st.neon);
      const bm = new THREE.MeshBasicMaterial({ map: TX.barrier(""), transparent: true, side: THREE.DoubleSide, depthWrite: false });
      bm.color.multiplyScalar(1.4);
      const bar = new THREE.Mesh(new THREE.PlaneGeometry(18.8, 9.4), bm);
      bar.position.set(0, 4.7, z0); bar.rotation.y = Math.PI; scene.add(bar);
      gates.push({ d: d.id, z: z0, mesh: bar, mat: bm, open: false, prev: DISTRICTS[i - 1] });
    }

    // shops
    PLACES.filter(p => p.d === d.id).forEach((p, k) => {
      const [side, dz] = SLOTS[k];
      const zc = z0 + dz, h = st.shopH * rr(.92, 1.08);
      box(12, h, 14, side * (WALK + 6), zc, d.id);
      if (d.id === "souk") add(new THREE.SphereGeometry(4.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), std("#e2a06c", { roughness: .5 }), side * 16, h + .6, zc);
      if (d.id === "factory") for (let j = 0; j < 3; j++) { const r = add(new THREE.BoxGeometry(12, 2.2, 4.2), mats.factory.roof, side * 16, h + 1.7, zc - 4.6 + j * 4.6); r.rotation.x = .45; }
      const fx = side * (WALK - .05);
      // storefront frame, door, lit windows
      const frame = std("#231d24", { metalness: .4, roughness: .45 });
      facePlane(13.4, 3.9, frame, side, side * (WALK - .02), 1.95, zc);
      const doorM = hdr("#ffcf8a", 1.05);
      facePlane(2.2, 3.0, doorM, side, fx, 1.6, zc);
      const winTex = TX.shopWindow(st.neon);
      const glassM = new THREE.MeshStandardMaterial({ map: winTex, emissiveMap: winTex, emissive: 0xffffff, emissiveIntensity: .5, roughness: .15, metalness: .2 });
      facePlane(4, 2.7, glassM, side, fx, 1.95, zc - 4.35); facePlane(4, 2.7, glassM, side, fx, 1.95, zc + 4.35);
      // neon sign
      const sm = new THREE.MeshBasicMaterial({ map: TX.neon(p.name, p.kind, st.neon) }); sm.color.multiplyScalar(1.05);
      facePlane(9.6, 2.4, sm, side, side * (WALK - .08), 5.05, zc);
      // awning
      const aw = TX.stripes(d.id === "skyline" ? "#f2b632" : d.color, d.id === "skyline" ? "#2b2838" : "#fff6e6"); aw.repeat.set(3, 1);
      const awn = add(new THREE.BoxGeometry(2.6, .14, 12), new THREE.MeshStandardMaterial({ map: aw, roughness: .9 }), side * (WALK - 1.25), 3.7, zc);
      awn.rotation.z = side * .26;
      const scr = facePlane(.9, .56, new THREE.MeshBasicMaterial({ map: TX.screen("ERROR", "#ff6a3d", "#1b0d07") }), side, side * (WALK - .12), 1.35, zc + 1.8);
      scr.material.color.multiplyScalar(1.6);
      // warm light spilling onto the pavement, plants by the door
      B.pool.push(side * 8.4, KERB_H + .02, zc, 6, 1, 13, 0);
      for (const dzp of [-2, 2]) { B.pot.push(side * 9.35, KERB_H + .3, zc + dzp); B.bush.push(side * 9.35, KERB_H + .95, zc + dzp, 1, 1.1, 1, rnd() * 3); colliders.push({ x: side * 9.35, z: zc + dzp, r: .4 }); }
      // shopkeeper
      const npc = person(p.id.length, d.id === "skyline" ? "#f2b632" : d.color);
      npc.position.set(side * 8.85, KERB_H, zc + 3.4); npc.rotation.y = -side * Math.PI / 2; scene.add(npc);
      colliders.push({ x: side * 8.85, z: zc + 3.4, r: .55 });
      const mkm = new THREE.SpriteMaterial({ map: TX.marker("todo") }); mkm.color.multiplyScalar(1.5);
      const mk = new THREE.Sprite(mkm); mk.scale.set(.9, .9, .9); mk.position.set(side * 8.85, 3, zc + 3.4); scene.add(mk); bob.push(mk);
      const ringM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff6a3d").multiplyScalar(2), transparent: true, opacity: .85, side: THREE.DoubleSide, depthWrite: false });
      const ring = add(new THREE.RingGeometry(.9, 1.12, 48), ringM, side * 8.1, KERB_H + .03, zc, false);
      ring.rotation.x = -Math.PI / 2; pulse.push(ring);
      doors.push({ id: p.id, d: d.id, x: side * 8.2, z: zc, side, scr, mk, ring });
    });

    // street-front fillers between shops
    for (const s of [-1, 1]) for (const dz of [8, 38, 70]) {
      if (i === 0 && dz === 8) continue;
      if (d.id === "island" || d.id === "marina" && s === 1 && dz !== 38) continue;
      const h = rr(st.fill[0], Math.min(st.fill[1], st.shopH * 1.4));
      box(rr(8, 11), h, 10, s * (WALK + 6.5), z0 + dz, d.id);
    }
    // back rows or water
    const water = d.id === "island" ? [-1, 1] : d.id === "marina" ? [1] : [];
    for (const s of [-1, 1]) {
      if (water.includes(s)) {
        const n = waterNormal(); n.repeat.set(40, 10);
        const wm = add(new THREE.PlaneGeometry(320, L + .5), new THREE.MeshStandardMaterial({ color: "#16505a", roughness: .06, metalness: .35, normalMap: n, normalScale: new THREE.Vector2(.35, .35) }), s * 182, .05, z0 + L / 2, false);
        wm.rotation.x = -Math.PI / 2; waters.push(n);
        add(new THREE.BoxGeometry(1.2, 1, L), std("#d9cdb4"), s * 22.6, .3, z0 + L / 2);
        for (let k = 0; k < 6; k++) boat(s * rr(34, 90), z0 + rr(8, L - 8));
        continue;
      }
      for (let row = 0; row < 3; row++) for (let z = z0 + 4; z < z0 + L - 4; z += rr(12, 18)) {
        const h = rr(st.fill[0], st.fill[1]) * (1 + row * .35);
        box(rr(9, 14), h, rr(9, 14), s * (30 + row * 18 + rr(-2, 2)), z + rr(-2, 2), d.id);
      }
    }
    props(d, i, z0);
  });

  // ---------- landmarks ----------
  const zEnd = DISTRICTS.length * L;
  for (let x = -26; x <= 26; x += 13) box(12, rr(60, 90), 12, x, zEnd + 8, "skyline");
  const needle = new THREE.Group();
  const nm = mats.skyline.sides[0];
  const shaft = new THREE.Mesh(scaleUV(new THREE.BoxGeometry(18, 220, 18), 18, 220, 18), [nm, nm, mats.skyline.roof, nm, nm, nm]); shaft.position.y = 110; needle.add(shaft);
  for (const s of [-1, 1]) for (const t of [-1, 1]) { const strip = new THREE.Mesh(new THREE.BoxGeometry(.4, 220, .4), hdr("#f2b632", 2.6)); strip.position.set(s * 9.05, 110, t * 9.05); needle.add(strip); }
  const cone = new THREE.Mesh(new THREE.ConeGeometry(9, 60, 4), std("#2b2838", { metalness: .7, roughness: .25 })); cone.position.y = 250; cone.rotation.y = Math.PI / 4; needle.add(cone);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(1.6, 12, 8), hdr("#ff3b2a", 6)); tip.position.y = 282; needle.add(tip);
  needle.position.set(0, 0, zEnd + 40); scene.add(needle);
  const sail = new THREE.Shape(); sail.moveTo(0, 0); sail.lineTo(0, 90); sail.quadraticCurveTo(38, 60, 44, 0); sail.lineTo(0, 0);
  const sailM = new THREE.Mesh(new THREE.ExtrudeGeometry(sail, { depth: 14, bevelEnabled: false }), std("#e8f4f2", { emissive: "#7fd6cc", emissiveIntensity: .35, roughness: .3 }));
  const iz = DISTRICTS.findIndex(d => d.id === "island") * L;
  sailM.position.set(-70, 0, iz + 30); sailM.rotation.y = Math.PI / 2; sailM.castShadow = true; scene.add(sailM);

  function boat(x, z) {
    const g = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1, 7), std("#f4f1ea")); hull.position.y = .5; g.add(hull);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.6, .6, 2.6), std("#c9a77a")); deck.position.set(0, 1.3, -1); g.add(deck);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 9), std("#ddd")); mast.position.y = 5.4; g.add(mast);
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0, 7.5); sh.lineTo(3.6, 0); sh.lineTo(0, 0);
    const sl = new THREE.Mesh(new THREE.ShapeGeometry(sh), std("#fff8ec", { side: THREE.DoubleSide })); sl.position.set(0, 1.4, .1); sl.rotation.y = Math.PI / 2; g.add(sl);
    const light = new THREE.Mesh(new THREE.SphereGeometry(.15, 8, 6), hdr("#ffe1a0", 5)); light.position.y = 9.9; g.add(light);
    g.position.set(x, 0, z); g.rotation.y = rr(-.3, .3); g.traverse(o => { o.castShadow = true; }); scene.add(g);
    bob.push({ boat: g, base: 0, ph: rnd() * 6 });
  }

  function person(n, shirt) {
    const skins = ["#c68863", "#8d5a3b", "#e0b48f", "#a86f4c", "#f0c9a0"];
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(.3, .62, 4, 12), std(shirt)); body.position.y = 1.05; g.add(body);
    const apron = new THREE.Mesh(new THREE.CapsuleGeometry(.305, .3, 4, 12, ), std("#f4efe4")); apron.position.set(0, .9, .02); apron.scale.set(.95, 1, .9); g.add(apron);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.24, 18, 14), std(skins[n % 5])); head.position.y = 1.74; g.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(.25, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.2), std(n % 2 ? "#2a1d16" : "#4a3020")); hair.position.y = 1.78; g.add(hair);
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(.03, 6, 4), std("#1a1414")); eye.position.set(s * .08, 1.77, .22); g.add(eye);
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(.1, .45, 4, 8), std("#2b2b33")); leg.position.set(s * .13, .38, 0); g.add(leg);
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.075, .42, 4, 8), std(shirt)); arm.position.set(s * .4, 1.12, .05); arm.rotation.z = s * .12; g.add(arm);
    }
    g.traverse(o => { o.castShadow = true; });
    return g;
  }

  function lamp(x, z, color) {
    B.lampPole.push(x, KERB_H + 2.5, z);
    B.lampHead.push(x, KERB_H + 5.1, z);
    B.pool.push(x, KERB_H + .025, z, 7, 1, 7);
    colliders.push({ x, z, r: .35 });
  }

  function props(d, i, z0) {
    for (let z = z0 + 14; z < z0 + L - 2; z += 16) for (const s of [-1, 1]) if (d.id !== "island") lamp(s * 9.6, z + (s > 0 ? 8 : 0));
    if (d.id === "souk") {
      const cols = ["#ff6a3d", "#f2b632", "#e2483d", "#ffd08a"];
      for (const dz of [12, 32, 46, 66]) {
        for (let k = 0; k <= 14; k++) {
          const x = -9.4 + k * (18.8 / 14), y = 6.6 - 1.3 * (1 - (x / 9.4) ** 2);
          B.lantern.push(x, y, z0 + dz, 1, 1, 1, 0, cols[k % 4]);
        }
        B.pool.push(0, .03, z0 + dz, 16, 1, 5);
      }
    }
    if (d.id === "downtown") {
      for (let k = 0; k < 6; k++) {
        const s = k % 2 ? 1 : -1, z = z0 + 10 + k * 11;
        add(new THREE.BoxGeometry(1.7, 1.1, 3.8), std("#f2c230", { roughness: .3, metalness: .4 }), s * 6.1, .7, z);
        add(new THREE.BoxGeometry(1.5, .6, 2), std("#1d2630", { roughness: .1, metalness: .6 }), s * 6.1, 1.5, z);
        add(new THREE.BoxGeometry(.5, .16, .25), hdr("#fff6dd", 2), s * 6.1, 1.9, z, false);
        colliders.push({ x: s * 6.1, z: z - 1, r: 1 }, { x: s * 6.1, z: z + 1, r: 1 });
      }
      const ads = [["print('hi')", ">>> hi"], ["undefined is not", "a function"], ["git push --force", "# on a Friday"], ["it works on", "my machine"]];
      ads.forEach((a, k) => {
        const s = k % 2 ? 1 : -1;
        const bm = new THREE.MeshBasicMaterial({ map: TX.billboard(a, k % 2 ? "#e0a422" : "#0e1a1d", k % 2 ? "#1d1b26" : "#7ee0b5") }); bm.color.multiplyScalar(1.4);
        const bb = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), bm);
        bb.position.set(s * 23.8, 26 + k * 4, z0 + 14 + k * 16); bb.rotation.y = -s * Math.PI / 2; scene.add(bb);
      });
    }
    if (d.id === "factory") {
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
        const x = s * rr(28, 40), z = z0 + 12 + k * 24;
        add(new THREE.CylinderGeometry(1.2, 1.6, 30, 16), std("#7b776b"), x, 15, z);
        for (const hh of [8, 16, 24]) add(new THREE.CylinderGeometry(1.45, 1.45, .5, 16), std("#c0392b"), x, hh, z, false);
        B.redLight.push(x, 30.4, z, 1.3, 1.3, 1.3);
      }
      for (let k = 0; k < 8; k++) {
        const s = k % 2 ? 1 : -1, x = s * rr(80, 130), z = z0 + k * 10;
        const t = new THREE.Group();
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(.7, 1.3, 40, 12), std("#eef0f0")); tower.position.y = 20; t.add(tower);
        const hub = new THREE.Group(); hub.position.set(0, 40, 1.4);
        hub.add(new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), std("#eef0f0")));
        for (let b = 0; b < 3; b++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(.7, 17, .25), std("#f6f7f7")); bl.position.y = 8.5; const arm = new THREE.Group(); arm.rotation.z = b * Math.PI * 2 / 3; arm.add(bl); hub.add(arm); }
        const tl = new THREE.Mesh(new THREE.SphereGeometry(.4, 8, 6), hdr("#ff3b2a", 5)); tl.position.y = 41.3; t.add(tl);
        t.add(hub); t.position.set(x, 0, z); t.rotation.y = Math.PI; scene.add(t); spin.push(hub);
      }
    }
    if (d.id === "island") {
      for (let z = z0 + 6; z < z0 + L; z += 12) for (const s of [-1, 1]) palm(s * 9.7, z + (s > 0 ? 6 : 0));
      for (let z = z0 + 6; z < z0 + L; z += 12) for (const s of [-1, 1]) B.pool.push(s * 9.2, KERB_H + .025, z + (s > 0 ? 6 : 0), 4, 1, 4);
    }
    if (d.id === "skyline") {
      for (let z = z0 + 6; z < z0 + L; z += 10) for (const s of [-1, 1]) B.pool.push(s * 6.2, .03, z, 2.5, 1, 6);
    }
  }

  function palm(x, z) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.18, .28, 6, 8), std("#7a5634")); trunk.position.y = 3; trunk.rotation.z = .08; g.add(trunk);
    for (let k = 0; k < 8; k++) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(.55, .06, 3.4), std("#1f9a6b")); leaf.position.set(0, 6, 1.5);
      const arm = new THREE.Group(); arm.rotation.y = k * Math.PI * 2 / 8; leaf.rotation.x = .38; arm.add(leaf); g.add(arm);
    }
    const lights = new THREE.Mesh(new THREE.TorusGeometry(.32, .05, 6, 16), hdr("#9ff5e6", 3)); lights.position.y = 2.2; lights.rotation.x = Math.PI / 2; g.add(lights);
    g.position.set(x, KERB_H, z); g.traverse(o => { o.castShadow = true; }); scene.add(g);
    colliders.push({ x, z, r: .4 });
  }

  // build all batched details
  const built = {};
  for (const k in B) built[k] = B[k].build(scene, !["pool", "lantern", "lampHead", "redLight"].includes(k));

  // ---------- state updates ----------
  const paidScreen = TX.screen("PAID", "#3ddc97", "#06281a"), todoScreen = TX.screen("ERROR", "#ff6a3d", "#1b0d07");
  const doneMark = TX.marker("done"), todoMark = TX.marker("todo");
  function setPaid(id, paid) {
    const dr = doors.find(x => x.id === id); if (!dr) return;
    dr.scr.material.map = paid ? paidScreen : todoScreen; dr.scr.material.needsUpdate = true;
    dr.mk.material.map = paid ? doneMark : todoMark; dr.mk.material.needsUpdate = true;
    dr.ring.material.color.set(paid ? "#3ddc97" : "#ff6a3d").multiplyScalar(2);
  }
  function setGate(dId, open, text) {
    const g = gates.find(x => x.d === dId); if (!g) return;
    if (!open && text !== g.text) { g.text = text; g.mat.map = TX.barrier(text); g.mat.needsUpdate = true; }
    if (open && !g.open) g.fade = 1;
    g.open = open;
    if (!open) { g.mesh.visible = true; g.mat.opacity = 1; }
  }
  const districtAt = z => DISTRICTS[Math.max(0, Math.min(DISTRICTS.length - 1, Math.floor(z / L)))];
  const redMat = built.redLight && built.redLight.material;
  function update(t, dt) {
    spin.forEach((h, k) => { h.rotation.z += dt * (.6 + (k % 3) * .15); });
    bob.forEach((m, k) => {
      if (m.boat) { m.boat.position.y = Math.sin(t * 1.2 + m.ph) * .12; m.boat.rotation.z = Math.sin(t * .9 + m.ph) * .03; }
      else m.position.y = 3 + Math.sin(t * 2.2 + k) * .12;
    });
    pulse.forEach((r, k) => { const s = 1 + Math.sin(t * 3 + k) * .08; r.scale.set(s, s, s); });
    if (redMat) redMat.color.setRGB(Math.sin(t * 2) > .2 ? 4 : .4, .25, .2);
    tip.material.color.setRGB(Math.sin(t * 2 + 1) > .2 ? 6 : .5, .3, .2);
    waters.forEach((n, k) => { n.offset.set(t * .006, t * .011 * (k % 2 ? 1 : -1)); });
    gates.forEach(g => {
      if (g.fade > 0) { g.fade -= dt * .8; g.mat.opacity = Math.max(0, g.fade); if (g.fade <= 0) g.mesh.visible = false; }
      else if (g.open) g.mesh.visible = false;
      if (!g.open && !(g.fade > 0)) g.mat.opacity = .8 + Math.sin(t * 2.4) * .16;
    });
  }
  return { doors, gates, colliders, setPaid, setGate, districtAt, update, zEnd, STYLE };
}
