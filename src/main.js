import "@fontsource/chakra-petch/latin-600.css";
import "@fontsource/chakra-petch/latin-700.css";
import "@fontsource/figtree/latin-400.css";
import "@fontsource/figtree/latin-600.css";
import "@fontsource/figtree/latin-700.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-600.css";
import "codemirror/lib/codemirror.css";
import "./style.css";
import * as THREE from "three";
import CodeMirror from "codemirror";
import "codemirror/mode/python/python.js";
import "codemirror/mode/javascript/javascript.js";
import "codemirror/mode/clike/clike.js";
import { DISTRICTS, PLACES, LESSONS, REWARD, RANKS } from "./data.js";
import { S, save, resetAll, D, P, rep, rankOf, clearedIn, prevOf, unlocked } from "./state.js";
import { execute, passed, norm, pyBoot, pyState, onPyState, jsLive, cppLive } from "./runtime.js";
import { buildWorld, L } from "./world.js";
import * as TX from "./textures.js";
import { makePlayer, makeControls, stepPlayer, snapCamera } from "./player.js";
import { makeSky, makeEnvironment, makeMotes, makeComposer } from "./fx.js";
import { makePeople } from "./people.js";
import { initHelp } from "./help.js";

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const LANG = { py: "Python", js: "JavaScript", cpp: "C++" };
const sleep = ms => new Promise(r => setTimeout(r, ms));

let renderer, scene, camera, sun, world, player, controls, clock, composer, skyMesh, motes, people, help, lastRun = null;
let near = null, shopOpen = null, guideOpen = false, started = false, lastDistrict = null, toastT = 0;

async function boot() {
  await Promise.race([Promise.all(['700 40px "Chakra Petch"', '600 20px Figtree', '600 20px "JetBrains Mono"'].map(f => document.fonts.load(f))), sleep(2500)]).catch(() => {});
  const canvas = $("#c");
  const coarse = matchMedia("(pointer: coarse)").matches;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !coarse, powerPreference: "high-performance" });
  } catch (e) { $("#boot").textContent = "This device couldn't start 3D graphics (WebGL). Try another browser."; return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  scene = new THREE.Scene();
  skyMesh = makeSky(); scene.add(skyMesh);
  scene.environment = makeEnvironment(renderer); scene.environmentIntensity = .5;
  scene.fog = new THREE.Fog("#b4775f", 80, 470);
  camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, .1, 1400);
  scene.add(new THREE.HemisphereLight("#ffd9b8", "#4a3830", 1.05));
  sun = new THREE.DirectionalLight("#ffb27a", 2.6);
  sun.castShadow = true; sun.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 260 });
  sun.shadow.bias = -.0005;
  scene.add(sun, sun.target);
  world = buildWorld(scene);
  people = makePeople(scene, world, coarse ? 2 : 4);
  motes = makeMotes(coarse ? 140 : 260); scene.add(motes);
  ({ composer } = makeComposer(renderer, scene, camera, coarse));
  player = makePlayer(scene);
  controls = makeControls(canvas, camera);
  if (S.pos && unlocked(world.districtAt(S.pos.z).id)) { player.x = S.pos.x; player.z = S.pos.z; controls.yaw = S.pos.yaw || 0; player.face = controls.yaw; }
  syncWorld();
  clock = new THREE.Clock();
  addEventListener("resize", () => { renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });
  $("#boot").remove();
  $("#tierList").innerHTML = DISTRICTS.map(d => `<li><i style="background:${d.color === "#1d1b26" ? "#f2b632" : d.color}"></i><b>${esc(d.name)}: ${esc(d.topic)}</b><span>${esc(d.lang)}</span></li>`).join("");
  $("#start").textContent = Object.keys(S.cleared).length ? "Continue" : "Enter the city";
  $("#start").onclick = start;
  $("#titleHelp").onclick = () => help.open("keys");
  $("#start").focus();
  loop();
}

function start() {
  $("#title").hidden = true; $("#hud").hidden = false; started = true;
  if (!S.seen.tips) { $("#tips").hidden = false; setTimeout(() => { $("#tips").hidden = true; }, 10000); S.seen.tips = true; save(); }
  snapCamera(); hud(); $("#c").focus();
  setTimeout(() => toast("Press <b>H</b> any time for help, tutorials and a code playground.", 4200), 900);
  setTimeout(() => pyBoot(), 1500);
}

function zLimit() {
  const g = world.gates.find(g => !unlocked(g.d));
  return g ? g.z - 1.3 : world.zEnd - 6;
}
function syncWorld() {
  PLACES.forEach(p => world.setPaid(p.id, p.id in S.cleared));
  world.gates.forEach(g => {
    const left = 3 - clearedIn(g.prev.id);
    world.setGate(g.d, unlocked(g.d), `Pay at ${left} more shop${left === 1 ? "" : "s"} in ${g.prev.name}`);
  });
}

function hud() {
  const r = rep(), i = rankOf(r), nx = RANKS[i + 1], n = Object.keys(S.cleared).length;
  $("#rank").textContent = RANKS[i][1];
  $("#rep").textContent = r + " rep";
  $("#meter").style.width = (nx ? Math.min(100, (r - RANKS[i][0]) / (nx[0] - RANKS[i][0]) * 100) : 100) + "%";
  $("#next").textContent = (nx ? (nx[0] - r) + " rep to " + nx[1] : "Top rank") + " · " + n + "/" + PLACES.length + " paid";
  $("#goal").textContent = objective(true);
}
function objective(short) {
  const g = world.gates.find(g => !unlocked(g.d));
  if (g) { const left = 3 - clearedIn(g.prev.id); return short ? `Goal: pay at ${left} more in ${g.prev.name}` : `Pay at ${left} more shop${left === 1 ? "" : "s"} in ${g.prev.name} to open the gate to ${D[g.d].name}.`; }
  const rest = PLACES.length - Object.keys(S.cleared).length;
  if (!rest) return short ? "Every till is fixed" : "Every till in the city is fixed. Replay any shop in the playground, or try the Errors tab to test yourself.";
  return short ? `Goal: ${rest} tills left to fix` : `Every district is open. Fix the remaining ${rest} till${rest === 1 ? "" : "s"} to reach Principal Engineer.`;
}
function nearestUnpaid() {
  let best = null;
  for (const dr of world.doors) {
    if (dr.id in S.cleared || !unlocked(dr.d)) continue;
    const d = Math.hypot(player.x - dr.x, player.z - dr.z);
    if (!best || d < best.dist) best = { id: dr.id, name: P[dr.id].name, kind: P[dr.id].kind, dist: d };
  }
  return best;
}
function goTo(id) {
  const dr = world.doors.find(x => x.id === id);
  player.x = dr.side * 6.9; player.z = dr.z; controls.yaw = dr.side * Math.PI / 2; player.face = controls.yaw; snapCamera(); near = null;
  toast(`You're outside <b>${esc(P[id].name)}</b>. Press E (or tap Enter) to go in.`);
}
function toast(html, ms = 3200) {
  const t = $("#toast"); t.innerHTML = html; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, ms);
}

// ---------- game loop ----------
let saveT = 0, frame = 0;
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
  if (shopOpen || guideOpen) return;
  controls.enabled = started && !$("#ov").classList.contains("on") && !help.isOpen();
  stepPlayer(player, controls, dt, world, zLimit(), camera);
  if (!started) {
    const z = 8 + (t * 5.5) % 440;
    camera.position.set(Math.sin(t * .13) * 4.5, 15 + Math.sin(t * .21) * 4, z); camera.lookAt(Math.sin(t * .1) * 3, 7, z + 42);
  }
  sun.position.set(player.x - 55, 85, player.z - 35); sun.target.position.set(player.x, 0, player.z);
  skyMesh.position.copy(camera.position); skyMesh.material.uniforms.time.value = t;
  world.update(t, dt);
  people.update(dt, player.x, player.z);
  motes.userData.update(t, dt, camera.position.x, camera.position.z + 10);
  if (started) { checkNear(); checkDistrict(); if ((frame++ % 3) === 0) drawMini(); }
  if ((saveT += dt) > 2) { saveT = 0; if (started) { S.pos = { x: +player.x.toFixed(2), z: +player.z.toFixed(2), yaw: +controls.yaw.toFixed(3) }; save(); } }
  composer.render();
}

function checkDistrict() {
  const d = world.districtAt(player.z);
  if (d.id !== lastDistrict) {
    if (lastDistrict) toast(`<b>${esc(d.name)}</b> · Tier ${d.tier} · ${esc(d.lang)}<br><span style="font-weight:400">${esc(d.topic)}</span>`);
    lastDistrict = d.id;
    $("#where").textContent = d.name; $("#whereSub").textContent = `Tier ${d.tier} · ${d.lang} · ${clearedIn(d.id)}/${PLACES.filter(p => p.d === d.id).length} paid`;
  }
}

function checkNear() {
  let best = null, bd = 2.8;
  for (const dr of world.doors) { const d = Math.hypot(player.x - dr.x, player.z - dr.z); if (d < bd) { bd = d; best = dr; } }
  let gate = null;
  if (!best) gate = world.gates.find(g => !unlocked(g.d) && Math.abs(player.z - g.z) < 5);
  const key = best ? best.id : gate ? "gate:" + gate.d : null;
  if (key === near) return;
  near = key;
  const pr = $("#prompt");
  if (best) {
    const p = P[best.id], paid = p.id in S.cleared;
    $("#promptText").innerHTML = `${esc(p.name)} <small>${esc(p.kind)} · ${LANG[p.lang]} · ${paid ? "paid" : "till broken"}</small>`;
    $("#act").hidden = false; pr.hidden = false;
  } else if (gate) {
    const left = 3 - clearedIn(gate.prev.id);
    $("#promptText").innerHTML = `${esc(D[gate.d].name)} is locked <small>Pay at ${left} more shop${left === 1 ? "" : "s"} in ${esc(gate.prev.name)} to open it.</small>`;
    $("#act").hidden = true; pr.hidden = false;
  } else pr.hidden = true;
}
$("#act").onclick = () => { if (near && P[near]) openShop(near); };

// ---------- keyboard ----------
addEventListener("keydown", e => {
  const inEditor = e.target.closest && e.target.closest(".CodeMirror, textarea, input, select");
  if (e.key === "Escape") {
    if ($("#ov").classList.contains("on")) closeReceipt();
    else if (help.isOpen()) help.close();
    else if (guideOpen) closeGuide();
    else if (shopOpen) closeShop();
    return;
  }
  if (e.key === "F1" || (!inEditor && (e.code === "KeyH" || e.key === "?"))) { e.preventDefault(); if (!$("#ov").classList.contains("on")) help.toggle("now"); return; }
  if (help.isOpen()) return;
  if (inEditor || !started) return;
  if ($("#ov").classList.contains("on")) return;
  if (shopOpen) return;
  if (e.code === "KeyM") { guideOpen ? closeGuide() : openGuide(); return; }
  if (guideOpen) return;
  if ((e.code === "KeyE" || e.code === "Enter" || e.code === "Space") && near && P[near]) { e.preventDefault(); openShop(near); }
});

// ---------- shop ----------
let ed = null, marked = null, startRank = 0;
function rtStatus() {
  const el = $("#rt"); const p = P[shopOpen]; if (!el || !p) return;
  if (p.lang === "js") { el.className = "st " + (jsLive() ? "ready" : "insp"); el.textContent = jsLive() ? "JavaScript · live" : "JavaScript · inspector mode"; return; }
  if (p.lang === "cpp") { const c = cppLive(); el.className = "st " + (c === false ? "insp" : "ready"); el.textContent = c === false ? "C++ · inspector mode" : "C++ · live interpreter"; return; }
  const s = pyState();
  el.className = "st " + (s === "ready" ? "ready" : s === "failed" ? "insp" : "");
  el.textContent = s === "ready" ? "Python 3.12 · live" : s === "failed" ? "Python · inspector mode" : "Python · warming up the till…";
}
onPyState(rtStatus);

function lessonHTML(k, label) {
  const Ls = LESSONS[k];
  return `<div class="nova"><svg viewBox="0 0 44 44" width="44" height="44" aria-hidden="true"><circle cx="22" cy="22" r="21" fill="#f2b632"/><rect x="9" y="15" width="26" height="12" rx="6" fill="#0e1a1d"/><circle cx="16" cy="21" r="2.5" fill="#3ddc97"/><circle cx="28" cy="21" r="2.5" fill="#3ddc97"/><path d="M16 33q6 4 12 0" stroke="#0e1a1d" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>
    <div><span class="who">${label}</span><h3>${esc(Ls.title)}</h3><p>${Ls.body}</p>${Ls.ex ? `<pre><code>${esc(Ls.ex)}</code></pre>` : ""}</div></div>`;
}
const hintsHTML = p => p.hints.slice(0, S.hints[p.id] || 0).map((h, i) => `<p><b>Hint ${i + 1}.</b> ${esc(h)}</p>`).join("");
function hintLabel(p) { const n = S.hints[p.id] || 0; return n >= 3 ? (S.fixShown[p.id] ? "Fix shown" : "Show the fix (0 rep)") : `Hint ${n + 1} of 3 · −25% rep`; }
function pendingHTML(p) {
  let h = "<p class='lbl'>Receipt check</p>";
  if (p.stdout != null) h += `<div class="io"><div><span>The till should print</span><pre>${esc(p.stdout)}</pre></div></div>`;
  if (p.tests.length) h += "<ul class='checks'>" + p.tests.map(t => `<li><span class="mk">·</span><b>${esc(t.name)}</b></li>`).join("") + "</ul>";
  return h + "<p class='note'>Fix the code, then press Run &amp; pay.</p>";
}

function openShop(id) {
  const p = P[id], d = D[p.d];
  shopOpen = id; startRank = rankOf(rep());
  $("#prompt").hidden = true; near = null;
  const first = !S.seen.pay; S.seen.pay = true; S.seen[p.lesson] = true; save();
  $("#shopName").textContent = p.name;
  $("#shopKind").textContent = `${p.kind} · ${d.name} · ${LANG[p.lang]}`;
  $("#npcName").textContent = p.npc; $("#npcLine").textContent = p.line;
  $("#lessons").innerHTML = (first ? lessonHTML("pay", "Nova, your mentor") : "") + lessonHTML(p.lesson, first ? "Today's lesson" : "Nova, your mentor");
  $("#hints").innerHTML = hintsHTML(p);
  $("#stdinBox").hidden = !p.stdin; $("#stdinText").textContent = p.stdin || "";
  $("#hint").textContent = hintLabel(p); $("#hint").disabled = !!S.fixShown[id];
  $("#con").innerHTML = pendingHTML(p);
  $("#shop").hidden = false; $("#shop").scrollTop = 0;
  const host = $("#ed"); host.innerHTML = "";
  const cm = CodeMirror(host, {
    value: S.drafts[id] != null ? S.drafts[id] : p.code,
    mode: p.lang === "py" ? "python" : p.lang === "js" ? "javascript" : "text/x-c++src",
    lineNumbers: true, indentUnit: p.lang === "js" ? 2 : 4, viewportMargin: Infinity,
    extraKeys: { Tab: c => c.somethingSelected() ? c.indentSelection("add") : c.replaceSelection(" ".repeat(c.getOption("indentUnit"))), "Ctrl-Enter": pay, "Cmd-Enter": pay }
  });
  cm.on("change", () => { clearMark(); S.drafts[id] = cm.getValue(); save(); });
  ed = cm; setTimeout(() => cm.refresh(), 30);
  rtStatus();
  if (p.lang === "py") pyBoot();
}
function clearMark() { if (ed && marked) ed.removeLineClass(marked, "background", "errline"); marked = null; }
function closeShop() {
  $("#shop").hidden = true; shopOpen = null; ed = null; near = null;
  clock.getDelta(); hud(); syncWorld(); lastDistrict = null; $("#c").focus();
}
$("#leave").onclick = closeShop;
$("#reset").onclick = () => { const p = P[shopOpen]; ed.setValue(p.code); clearMark(); delete S.drafts[p.id]; save(); $("#con").innerHTML = pendingHTML(p); };
$("#hint").onclick = () => {
  const p = P[shopOpen], id = p.id, n = S.hints[id] || 0;
  if (n < 3) { S.hints[id] = n + 1; save(); $("#hints").innerHTML = hintsHTML(p); }
  else if (!S.fixShown[id]) { S.fixShown[id] = true; save(); ed.setValue(p.solution); $("#con").innerHTML = "<p class='note'>Nova typed the fix in. Read it line by line, compare it with the bug, then press Run &amp; pay to see it work. This one earns no rep.</p>"; }
  $("#hint").textContent = hintLabel(p); if (S.fixShown[id]) $("#hint").disabled = true;
};
$("#pay").onclick = pay;

function resultHTML(p, r) {
  const ok = passed(p, r);
  let h = "";
  if (r.inspect) h += `<p class="note">Inspector mode: live ${LANG[p.lang]} couldn't start on this device, so the till is checking your fix by reading it rather than running it.</p>`;
  if (r.error) h += `<div class="err"><b>${esc(r.error)}</b>${r.line ? ` <span>on line ${r.line}</span>` : ""}</div>`;
  if (p.stdout != null && r.inspect) h += `<div class="io"><div><span>The till should print</span><pre>${esc(p.stdout)}</pre></div></div>`;
  else if (p.stdout != null) {
    const got = norm(r.stdout);
    h += `<div class="io"><div><span>Printed</span><pre>${got ? esc(got) : "<i>nothing</i>"}</pre></div><div><span>Expected</span><pre>${esc(p.stdout)}</pre></div></div>`;
  } else if (norm(r.stdout)) h += `<div class="io"><div><span>Printed</span><pre>${esc(norm(r.stdout))}</pre></div></div>`;
  if (p.tests.length) h += "<ul class='checks'>" + p.tests.map((t, i) => {
    const x = r.tests[i], st = !x ? "" : x.pass ? "pass" : "fail";
    return `<li class="${st}"><span class="mk">${st === "pass" ? "✓" : st === "fail" ? "✗" : "·"}</span><b>${esc(t.name)}</b>${x && !x.pass && x.msg ? `<small>${esc(x.msg)}</small>` : ""}${!x ? "<small>not checked: the code crashed first</small>" : ""}</li>`;
  }).join("") + "</ul>";
  return h + (ok ? "<p class='verdict good'>Payment accepted.</p>" : "<p class='verdict bad'>Payment declined. Read the red parts, change one thing, try again.</p>");
}

let busy = false;
async function pay() {
  if (busy || !shopOpen) return;
  const p = P[shopOpen], code = ed.getValue();
  busy = true; $("#pay").disabled = true; $("#pay").textContent = "Processing…"; clearMark();
  if (p.lang === "py" && pyState() !== "ready" && pyState() !== "failed") $("#con").innerHTML = "<p class='note'>Starting Python for the first time. This takes a few seconds, once.</p>";
  const r = await execute(p, code);
  busy = false; $("#pay").disabled = false; $("#pay").textContent = "Run & pay";
  if (shopOpen !== p.id) return;
  rtStatus();
  lastRun = { id: p.id, r, ok: passed(p, r) };
  $("#con").innerHTML = resultHTML(p, r) + (lastRun.ok ? "" : `<button class="explainbtn" id="explainBtn">What does this mean? <kbd>F1</kbd></button>`);
  const eb = $("#explainBtn"); if (eb) eb.onclick = () => help.open("now");
  if (r.line && ed) marked = ed.addLineClass(r.line - 1, "background", "errline");
  if (passed(p, r)) receipt(p);
}

function receipt(p) {
  const d = D[p.d], n = S.hints[p.id] || 0, before = rep(), wasOpen = DISTRICTS.filter(x => unlocked(x.id)).length;
  const earned = S.fixShown[p.id] ? 0 : Math.round(REWARD[d.tier] * (1 - .25 * n));
  const already = p.id in S.cleared;
  S.cleared[p.id] = Math.max(S.cleared[p.id] || 0, earned); save();
  const gain = rep() - before, ri = rankOf(rep()), nowOpen = DISTRICTS.filter(x => unlocked(x.id));
  let ups = "";
  if (ri > startRank) ups += `<p class="up">Promoted to ${esc(RANKS[ri][1])}.</p>`;
  if (nowOpen.length > wasOpen) { const nd = nowOpen[nowOpen.length - 1]; ups += `<p class="up">The gate to ${esc(nd.name)} is open. Its tills run ${esc(nd.lang)}.</p>`; }
  startRank = ri;
  $("#rc").innerHTML = `<h3 id="rcT">${esc(p.name)}</h3><p class="sub">${esc(p.kind)} · ${esc(d.name)}</p>
    <dl><dt>Paid with</dt><dd>${d.tier === 6 ? "several bug fixes" : "1 bug fix"}</dd><dt>Language</dt><dd>${LANG[p.lang]}</dd><dt>Hints used</dt><dd>${S.fixShown[p.id] ? "fix shown" : n}</dd><dt>Rep earned</dt><dd>${already && gain === 0 ? "already a regular" : "+" + gain}</dd></dl>
    <h4>What was wrong</h4><p>${p.explain}</p>${ups}
    <div class="row"><button id="stay">Stay here</button><button class="go" id="city">Back to the street</button></div>`;
  $("#ov").classList.add("on"); $("#city").focus();
  $("#stay").onclick = closeReceipt;
  $("#city").onclick = () => { closeReceipt(); closeShop(); };
  hud(); syncWorld();
}
function closeReceipt() { $("#ov").classList.remove("on"); }

// ---------- guide / fast travel ----------
function openGuide() {
  guideOpen = true; $("#prompt").hidden = true; near = null;
  $("#guideList").innerHTML = DISTRICTS.map(d => {
    const open = unlocked(d.id), c = d.color === "#1d1b26" ? "#f2b632" : d.color;
    return `<div class="gd"><h3>${esc(d.name)} <small>Tier ${d.tier} · ${esc(d.lang)} · ${clearedIn(d.id)}/${PLACES.filter(p => p.d === d.id).length} paid${open ? "" : " · locked: pay at 3 shops in " + esc(prevOf(d.id).name)}</small></h3>
      <div class="gp">${PLACES.filter(p => p.d === d.id).map(p => { const done = p.id in S.cleared;
        return `<button style="--c:${c}" class="${done ? "done" : open ? "open" : ""}" data-go="${p.id}" ${open ? "" : "disabled"}><b>${esc(p.name)}</b><span>${esc(p.kind)} · ${esc(LESSONS[p.lesson].title)}</span><em>${done ? "Paid · +" + S.cleared[p.id] + " rep" : open ? "Till broken · " + REWARD[d.tier] + " rep" : "Locked"}</em></button>`; }).join("")}</div></div>`;
  }).join("");
  $("#guide").hidden = false; $("#guide").scrollTop = 0; $("#guideClose").focus();
}
function closeGuide() { $("#guide").hidden = true; guideOpen = false; $("#resetAsk").hidden = true; $("#resetBtn").hidden = false; clock.getDelta(); $("#c").focus(); }
$("#guideBtn").onclick = () => guideOpen ? closeGuide() : openGuide();
$("#guideClose").onclick = closeGuide;
$("#guideList").addEventListener("click", e => {
  const b = e.target.closest("[data-go]"); if (!b || b.disabled) return;
  const dr = world.doors.find(x => x.id === b.dataset.go);
  player.x = dr.side * 6.9; player.z = dr.z; controls.yaw = dr.side * Math.PI / 2; player.face = controls.yaw; snapCamera();
  closeGuide(); openShop(dr.id);
});
$("#resetBtn").onclick = () => { $("#resetBtn").hidden = true; $("#resetAsk").hidden = false; };
$("#resetNo").onclick = () => { $("#resetBtn").hidden = false; $("#resetAsk").hidden = true; };
$("#resetYes").onclick = () => { resetAll(); location.reload(); };

// ---------- minimap ----------
const mini = $("#mini"), mctx = mini.getContext("2d");
mini.onclick = () => openGuide();
function drawMini() {
  const W = mini.width, H = mini.height, k = 2.1, cx = W / 2, cy = H * .64;
  const X = x => cx - x * k, Y = z => cy - (z - player.z) * k;
  mctx.clearRect(0, 0, W, H);
  mctx.save();
  mctx.beginPath(); mctx.roundRect ? mctx.roundRect(0, 0, W, H, 26) : mctx.rect(0, 0, W, H); mctx.clip();
  mctx.fillStyle = "rgba(8,22,26,.5)"; mctx.fillRect(0, 0, W, H);
  DISTRICTS.forEach((d, i) => {
    const z0 = i * L, z1 = z0 + L, c = d.color === "#1d1b26" ? "#f2b632" : d.color;
    mctx.globalAlpha = unlocked(d.id) ? .9 : .3;
    mctx.fillStyle = c; mctx.fillRect(X(16), Y(z1), 8, (z1 - z0) * k); mctx.fillRect(X(-16) - 8, Y(z1), 8, (z1 - z0) * k);
    mctx.globalAlpha = 1;
  });
  mctx.fillStyle = "#3d393b"; mctx.fillRect(X(7), 0, 14 * k, H);
  mctx.fillStyle = "rgba(231,220,200,.35)"; mctx.fillRect(X(10.5), 0, 3.5 * k, H); mctx.fillRect(X(-7), 0, 3.5 * k, H);
  world.gates.forEach(g => {
    const y = Y(g.z); if (y < -10 || y > H + 10) return;
    mctx.strokeStyle = unlocked(g.d) ? "rgba(255,255,255,.35)" : "#ff6a3d"; mctx.lineWidth = unlocked(g.d) ? 2 : 5;
    mctx.setLineDash(unlocked(g.d) ? [6, 6] : []); mctx.beginPath(); mctx.moveTo(X(10.5), y); mctx.lineTo(X(-10.5), y); mctx.stroke(); mctx.setLineDash([]);
  });
  world.doors.forEach(dr => {
    const y = Y(dr.z); if (y < -10 || y > H + 10) return;
    mctx.fillStyle = dr.id in S.cleared ? "#3ddc97" : unlocked(dr.d) ? "#ff6a3d" : "#7f8b88";
    mctx.beginPath(); mctx.arc(X(dr.x), y, 9, 0, Math.PI * 2); mctx.fill();
    mctx.strokeStyle = "#0b1517"; mctx.lineWidth = 3; mctx.stroke();
  });
  mctx.translate(X(player.x), cy); mctx.rotate(-player.face);
  mctx.fillStyle = "#fff"; mctx.strokeStyle = "#0b1517"; mctx.lineWidth = 3;
  mctx.beginPath(); mctx.moveTo(0, -16); mctx.lineTo(11, 12); mctx.lineTo(0, 6); mctx.lineTo(-11, 12); mctx.closePath(); mctx.fill(); mctx.stroke();
  mctx.restore();
}

// ---------- help ----------
help = initHelp({
  CodeMirror, execute,
  getContext: () => ({ mode: shopOpen ? "shop" : "street", place: P[shopOpen], district: world ? world.districtAt(player.z) : DISTRICTS[0], lastRun,
    objective: world ? objective(false) : "", nearest: world ? nearestUnpaid() : null, seen: S.seen, cleared: S.cleared }),
  goTo: id => { if (shopOpen) closeShop(); goTo(id); },
  onOpen: () => document.body.classList.add("help-open"),
  onClose: () => { document.body.classList.remove("help-open"); save(); if (!shopOpen) $("#c").focus(); }
});
$("#helpBtn").onclick = () => help.toggle("now");
$("#shopHelp").onclick = () => help.open("now");

boot();
