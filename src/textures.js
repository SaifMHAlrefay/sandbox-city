import * as THREE from "three";

let seed = 7;
export const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
export const rr = (a, b) => a + rnd() * (b - a);

function canvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; }
function tex(c, rep = false) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}

// A facade tile: 8 x 8 windows, 1 texture unit = 16 m. Returns [colourMap, glowMap].
export function facade(base, frame, glass, litChance, style = "grid") {
  const [c, g] = canvas(512, 512), [e, ge] = canvas(512, 512);
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  ge.fillStyle = "#000"; ge.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const lit = rnd() < litChance, px = x * 64, py = y * 64;
    if (style === "arch") {
      if ((x + y) % 2) continue;
      g.fillStyle = lit ? "#ffcf7a" : glass;
      g.beginPath(); g.moveTo(px + 22, py + 56); g.lineTo(px + 22, py + 26); g.arc(px + 32, py + 26, 10, Math.PI, 0); g.lineTo(px + 42, py + 56); g.fill();
      if (lit) { ge.fillStyle = "#c98a3a"; ge.beginPath(); ge.moveTo(px + 22, py + 56); ge.lineTo(px + 22, py + 26); ge.arc(px + 32, py + 26, 10, Math.PI, 0); ge.lineTo(px + 42, py + 56); ge.fill(); }
      continue;
    }
    g.fillStyle = frame; g.fillRect(px + 6, py + 6, 52, 52);
    g.fillStyle = lit ? "#ffd98a" : glass; g.fillRect(px + 10, py + 10, 44, 44);
    if (lit) { ge.fillStyle = rnd() < .3 ? "#9fd6ff" : "#ffcf80"; ge.fillRect(px + 10, py + 10, 44, 44); }
  }
  return [tex(c, true), tex(e, true)];
}

export function stripes(color, light = "#fff6e6") {
  const [c, g] = canvas(256, 64);
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? light : color; g.fillRect(i * 32, 0, 32, 64); }
  return tex(c, true);
}

export function sign(text, sub, bg, fg, w = 1024, h = 256) {
  const [c, g] = canvas(w, h);
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = fg; g.globalAlpha = .35; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.globalAlpha = 1;
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  let size = sub ? h * .42 : h * .5;
  g.font = `700 ${size}px "Chakra Petch", sans-serif`;
  while (g.measureText(text).width > w * .9 && size > 20) { size -= 4; g.font = `700 ${size}px "Chakra Petch", sans-serif`; }
  g.fillText(text, w / 2, sub ? h * .4 : h / 2);
  if (sub) { g.font = `600 ${h * .17}px Figtree, sans-serif`; g.globalAlpha = .85; g.fillText(sub, w / 2, h * .76); }
  return tex(c);
}

export function screen(text, bg, fg) {
  const [c, g] = canvas(256, 160);
  g.fillStyle = "#0e1a1d"; g.fillRect(0, 0, 256, 160);
  g.fillStyle = bg; g.fillRect(16, 16, 224, 128);
  g.fillStyle = fg; g.font = '700 46px "JetBrains Mono", monospace'; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(text, 128, 82);
  return tex(c);
}

export function marker(kind) {
  const [c, g] = canvas(128, 128);
  g.fillStyle = kind === "done" ? "#1f9a6b" : "#ff6a3d";
  g.beginPath(); g.arc(64, 60, 50, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(48, 100); g.lineTo(80, 100); g.lineTo(64, 124); g.fill();
  g.strokeStyle = "#fff"; g.lineWidth = 12; g.lineCap = "round"; g.lineJoin = "round";
  if (kind === "done") { g.beginPath(); g.moveTo(40, 62); g.lineTo(58, 80); g.lineTo(90, 42); g.stroke(); }
  else { g.beginPath(); g.moveTo(64, 30); g.lineTo(64, 70); g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.arc(64, 90, 8, 0, Math.PI * 2); g.fill(); }
  return tex(c);
}

export function barrier(text) {
  const [c, g] = canvas(1024, 512);
  for (let i = -8; i < 24; i++) { g.fillStyle = i % 2 ? "rgba(255,106,61,.55)" : "rgba(255,106,61,.18)"; g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 64, 0); g.lineTo(i * 64 - 192, 512); g.lineTo(i * 64 - 256, 512); g.fill(); }
  g.fillStyle = "rgba(14,26,29,.85)"; g.fillRect(112, 176, 800, 160);
  g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = '700 64px "Chakra Petch", sans-serif'; g.fillText("LOCKED", 512, 228);
  g.font = '600 34px Figtree, sans-serif'; g.fillText(text, 512, 292);
  return tex(c);
}

export function road() {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#3d393b"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * .05})`; g.fillRect(rnd() * 256, rnd() * 256, 2, 2); }
  g.fillStyle = "#f2b632"; g.fillRect(124, 0, 8, 128);
  g.fillStyle = "rgba(255,255,255,.7)"; g.fillRect(8, 0, 4, 256); g.fillRect(244, 0, 4, 256);
  return tex(c, true);
}

export function tiles(a, b) {
  const [c, g] = canvas(128, 128);
  g.fillStyle = a; g.fillRect(0, 0, 128, 128);
  g.fillStyle = b; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) g.fillRect(x * 32 + 1, y * 32 + 1, 30, 30);
  return tex(c, true);
}

export function sky() {
  const [c, g] = canvas(16, 512);
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#0b1f27"); gr.addColorStop(.45, "#1c4a55"); gr.addColorStop(.72, "#7d5a55"); gr.addColorStop(.86, "#e0855a"); gr.addColorStop(1, "#f6b26b");
  g.fillStyle = gr; g.fillRect(0, 0, 16, 512);
  return tex(c);
}

export function billboard(lines, bg, fg) {
  const [c, g] = canvas(512, 256);
  g.fillStyle = bg; g.fillRect(0, 0, 512, 256);
  g.fillStyle = fg; g.font = '600 34px "JetBrains Mono", monospace'; g.textBaseline = "top";
  lines.forEach((l, i) => g.fillText(l, 28, 36 + i * 52));
  return tex(c);
}

// A lit shop window: warm interior, shelves and goods in the district colour.
export function shopWindow(color) {
  const [c, g] = canvas(256, 160);
  const gr = g.createLinearGradient(0, 0, 0, 160); gr.addColorStop(0, "#ffe3b3"); gr.addColorStop(1, "#d9a46a");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 160);
  g.fillStyle = "rgba(60,35,20,.55)"; for (const y of [52, 104]) g.fillRect(0, y, 256, 6);
  for (const y of [22, 74, 126]) for (let x = 10; x < 240; x += rr(22, 34)) { g.fillStyle = rnd() < .5 ? color : rnd() < .5 ? "#fff6e6" : "#3b2a22"; g.fillRect(x, y + rr(0, 10), rr(10, 18), 30 - rr(0, 10)); }
  g.fillStyle = "rgba(255,255,255,.25)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(70, 0); g.lineTo(0, 110); g.fill();
  g.strokeStyle = "#2b2b33"; g.lineWidth = 8; g.strokeRect(4, 4, 248, 152); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 160); g.stroke();
  return tex(c);
}

// A dark sign board with glowing neon lettering and a neon outline.
export function neon(text, sub, color, w = 1024, h = 256) {
  const [c, g] = canvas(w, h);
  g.fillStyle = "#16121c"; g.fillRect(0, 0, w, h);
  g.strokeStyle = color; g.lineWidth = 7; g.shadowColor = color; g.shadowBlur = 22;
  g.beginPath(); g.roundRect ? g.roundRect(16, 16, w - 32, h - 32, 26) : g.rect(16, 16, w - 32, h - 32); g.stroke();
  g.textAlign = "center"; g.textBaseline = "middle";
  let size = sub ? h * .4 : h * .5;
  g.font = `700 ${size}px "Chakra Petch", sans-serif`;
  while (g.measureText(text).width > w * .86 && size > 20) { size -= 4; g.font = `700 ${size}px "Chakra Petch", sans-serif`; }
  for (const blur of [34, 16, 0]) { g.shadowBlur = blur; g.fillStyle = blur ? color : "#fffaf0"; g.fillText(text, w / 2, sub ? h * .42 : h / 2); }
  if (sub) { g.shadowBlur = 10; g.fillStyle = color; g.font = `600 ${h * .15}px Figtree, sans-serif`; g.fillText(sub.toUpperCase(), w / 2, h * .76); }
  return tex(c);
}

export function crosswalk() {
  const [c, g] = canvas(256, 64);
  for (let i = 0; i < 8; i++) { g.fillStyle = "rgba(255,250,240,.85)"; g.fillRect(i * 32 + 6, 0, 18, 64); }
  return tex(c);
}

export function curbTiles(a, b) {
  const [c, g] = canvas(128, 128);
  g.fillStyle = b; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const off = y % 2 ? 16 : 0; g.fillStyle = a; g.fillRect(((x * 32 + off) % 128) + 1, y * 32 + 1, 30, 30); }
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * .06})`; g.fillRect(rnd() * 128, rnd() * 128, 2, 2); }
  return tex(c, true);
}
