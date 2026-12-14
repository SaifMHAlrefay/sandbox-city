// The help panel (H / F1): what to do right now, tutorials, an error dictionary, a code playground and the controls.
import { PRIMERS, TRY, DEBUG_STEPS, ERRORS, explainResult } from "./tutorials.js";
import { DISTRICTS, PLACES, LESSONS } from "./data.js";

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const LANG = { py: "Python", js: "JavaScript", cpp: "C++" };
const MODE = { py: "python", js: "javascript", cpp: "text/x-c++src" };
const lessonLang = k => (PLACES.find(p => p.lesson === k) || {}).lang;

export function initHelp({ getContext, goTo, execute, CodeMirror, onOpen, onClose }) {
  let tab = "now", open = false, pg = null, pgLang = "py";
  const drafts = { py: PRIMERS.py.code, js: PRIMERS.js.code, cpp: PRIMERS.cpp.code };

  function tryBtn(lang, code, label = "Try it in the playground") {
    return `<button class="try" data-lang="${lang}" data-code="${esc(code)}">▶ ${label}</button>`;
  }
  function lessonBlock(k, openIt, badge = "") {
    const Ls = LESSONS[k], t = TRY[k];
    return `<details class="tut"${openIt ? " open" : ""}><summary><b>${esc(Ls.title)}</b>${badge}</summary>
      <p>${Ls.body}</p>${Ls.ex ? `<pre><code>${esc(Ls.ex)}</code></pre>` : ""}${t ? tryBtn(t[0], t[1]) : ""}</details>`;
  }
  function primerBlock(lang, openIt) {
    const p = PRIMERS[lang];
    return `<details class="tut primer"${openIt ? " open" : ""}><summary><b>${esc(p.title)}</b><span class="tag">${LANG[lang]} basics</span></summary>
      <p>${p.body}</p><pre><code>${esc(p.code)}</code></pre>${tryBtn(lang, p.code)}</details>`;
  }
  function explainBlock(lang, r, ok, stdoutWanted, heading = "Your last run") {
    const x = explainResult(lang, r, ok, stdoutWanted); if (!x) return "";
    return `<div class="hcard ${ok ? "good" : "warn"}"><h4>${heading}: ${esc(x.title)}</h4>
      ${r && r.error ? `<p class="raw"><code>${esc(r.error)}${r.line ? " (line " + r.line + ")" : ""}</code></p>` : ""}
      <p>${x.what}</p><p><b>Try this:</b> ${x.fix}</p></div>`;
  }
  const stepsHTML = () => `<ol class="steps">${DEBUG_STEPS.map(([a, b]) => `<li><b>${a}.</b> ${b}</li>`).join("")}</ol>`;

  function renderNow(c) {
    if (c.mode === "shop") {
      const p = c.place;
      let h = "";
      if (c.lastRun && c.lastRun.id === p.id) h += explainBlock(p.lang, c.lastRun.r, c.lastRun.ok, p.stdout != null);
      else h += `<div class="hcard"><h4>Start here</h4><p>Press <b>Run &amp; pay</b> once without changing anything. Whatever goes wrong is your first clue, and this panel will explain it.</p></div>`;
      h += `<h3>This till's topic</h3>${lessonBlock(p.lesson, true)}`;
      h += `<h3>How to debug it</h3>${stepsHTML()}`;
      h += `<h3>${LANG[p.lang]} refresher</h3>${primerBlock(p.lang, false)}`;
      h += `<p class="muted">Still stuck? The till's hint button gives 3 hints, each one costing 25% of this shop's rep.</p>`;
      return h;
    }
    const d = c.district, lang = d.id === "skyline" ? null : PLACES.find(p => p.d === d.id).lang;
    let h = `<div class="hcard goal"><h4>Your goal</h4><p>${c.objective}</p>${c.nearest ? `<button class="go" data-go="${c.nearest.id}">Take me to ${esc(c.nearest.name)}</button><span class="muted"> ${esc(c.nearest.kind)} · ${Math.round(c.nearest.dist)} m away</span>` : ""}</div>`;
    h += `<h3>You're in ${esc(d.name)}</h3><p class="muted">Tier ${d.tier} · ${esc(d.lang)} · ${esc(d.topic)}</p>`;
    if (lang) h += primerBlock(lang, !c.seen[lang + "-primer"]);
    h += `<h3>Lessons on this street</h3>`;
    h += PLACES.filter(p => p.d === d.id).map(p => lessonBlock(p.lesson, false, `<span class="tag">${esc(p.name)}${p.id in c.cleared ? " · paid" : ""}</span>`)).join("");
    h += `<h3>Getting around</h3>${keysHTML(true)}`;
    return h;
  }
  function renderLearn(c) {
    let h = `<p class="muted">Every lesson in the city, in the order you meet them. Open one and press ▶ to run its example.</p>`;
    for (const lang of ["py", "js", "cpp"]) {
      h += `<h3>${LANG[lang]}</h3>${primerBlock(lang, false)}`;
      const seen = new Set();
      DISTRICTS.forEach(d => PLACES.filter(p => p.d === d.id && p.lang === lang).forEach(p => {
        if (seen.has(p.lesson)) return; seen.add(p.lesson);
        h += lessonBlock(p.lesson, false, `<span class="tag">${esc(d.name)}${c.seen[p.lesson] ? "" : " · new"}</span>`);
      }));
    }
    return h;
  }
  function renderErrors(c) {
    let h = "";
    if (c.lastRun && c.lastRun.r && !c.lastRun.ok) { const p = PLACES.find(x => x.id === c.lastRun.id); h += explainBlock(p.lang, c.lastRun.r, false, p.stdout != null, "Your last error"); }
    h += `<p class="muted">What the most common error messages mean, and the usual fix.</p>`;
    for (const lang of ["py", "js", "cpp", "any"]) {
      h += `<h3>${lang === "any" ? "Every language" : LANG[lang]}</h3>`;
      h += ERRORS.filter(e => e.lang === lang).map(e => `<details class="tut"><summary><b>${esc(e.title)}</b></summary><p>${e.what}</p><p><b>Fix:</b> ${e.fix}</p></details>`).join("");
    }
    return h;
  }
  function keysHTML(short) {
    const rows = [["Walk", "W A S D or arrows", "Drag on the left side"], ["Run", "Hold Shift", "Push the stick all the way"], ["Look around", "Drag with the mouse, Q / R", "Drag on the right side"], ["Zoom", "Mouse wheel", ""], ["Enter a shop", "E", "Tap Enter"], ["Help", "H (F1 inside a shop)", "Help button"], ["City guide / fast travel", "M", "City guide button"], ["Run your code", "Ctrl + Enter (⌘ + Enter)", "Run & pay"], ["Close a panel", "Esc", "Close button"]];
    return `<table class="keys"><thead><tr><th>Action</th><th>Keyboard</th><th>Touch</th></tr></thead><tbody>${(short ? rows.slice(0, 6) : rows).map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</tbody></table>`;
  }

  function render() {
    const c = getContext();
    document.querySelectorAll(".htabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === tab));
    $("#helpSub").textContent = c.mode === "shop" ? `${c.place.name} · ${LANG[c.place.lang]}` : `${c.district.name} · ${c.district.lang}`;
    $("#playPane").hidden = tab !== "play";
    $("#helpBody").hidden = tab === "play";
    if (tab === "play") { ensurePlayground(); return; }
    $("#helpBody").innerHTML = tab === "now" ? renderNow(c) : tab === "learn" ? renderLearn(c) : tab === "errors" ? renderErrors(c) : `<h3>Controls</h3>${keysHTML(false)}`;
    $("#helpBody").scrollTop = 0;
    if (c.mode === "street" && c.district.id !== "skyline") { const lang = PLACES.find(p => p.d === c.district.id).lang; c.seen[lang + "-primer"] = true; }
  }

  // ---------- playground ----------
  function ensurePlayground() {
    if (pg) { setTimeout(() => pg.refresh(), 20); return; }
    pg = CodeMirror($("#pgEd"), { value: drafts[pgLang], mode: MODE[pgLang], lineNumbers: true, indentUnit: 4, viewportMargin: Infinity,
      extraKeys: { Tab: c => c.somethingSelected() ? c.indentSelection("add") : c.replaceSelection(" ".repeat(c.getOption("indentUnit"))), "Ctrl-Enter": runPg, "Cmd-Enter": runPg } });
    pg.on("change", () => { drafts[pgLang] = pg.getValue(); });
    setTimeout(() => pg.refresh(), 20);
  }
  function setLang(lang, code) {
    pgLang = lang; $("#pgLang").value = lang; $("#pgStdinRow").hidden = lang !== "cpp";
    if (code != null) drafts[lang] = code;
    if (pg) { pg.setOption("mode", MODE[lang]); pg.setOption("indentUnit", lang === "js" ? 2 : 4); pg.setValue(drafts[lang]); }
  }
  async function runPg() {
    ensurePlayground();
    const code = pg.getValue(), out = $("#pgOut");
    out.innerHTML = `<p class="muted">Running ${LANG[pgLang]}…</p>`;
    const p = { lang: pgLang, code: "", stdin: $("#pgStdin").value, stdout: null, tests: [], must: [] };
    const r = await execute(p, code);
    if (r.inspect) { out.innerHTML = `<p class="muted">Live ${LANG[pgLang]} isn't available on this device right now, so the playground can't run code here.</p>`; return; }
    let h = "";
    if (r.error) h += `<div class="err"><b>${esc(r.error)}</b>${r.line ? ` <span>on line ${r.line}</span>` : ""}</div>`;
    h += `<div class="io"><div><span>Printed</span><pre>${r.stdout && r.stdout.trim() ? esc(r.stdout.replace(/\s+$/, "")) : "<i>nothing</i>"}</pre></div></div>`;
    if (r.error) { const x = explainResult(pgLang, r, false, false); if (x) h += `<p class="explain"><b>${esc(x.title)}.</b> ${x.what} <b>Try this:</b> ${x.fix}</p>`; }
    out.innerHTML = h;
  }
  $("#pgLang").onchange = e => setLang(e.target.value);
  $("#pgRun").onclick = runPg;
  $("#pgReset").onclick = () => setLang(pgLang, PRIMERS[pgLang].code);

  // ---------- wiring ----------
  document.querySelector(".htabs").addEventListener("click", e => { const b = e.target.closest("[data-tab]"); if (b) { tab = b.dataset.tab; render(); } });
  $("#help").addEventListener("click", e => {
    const t = e.target.closest(".try");
    if (t) { tab = "play"; render(); setLang(t.dataset.lang, t.dataset.code); runPg(); return; }
    const g = e.target.closest("[data-go]");
    if (g && $("#help").contains(g)) { close(); goTo(g.dataset.go); }
  });
  $("#helpClose").onclick = () => close();
  function openPanel(which) { if (which) tab = which; open = true; $("#help").hidden = false; render(); onOpen && onOpen(); setTimeout(() => $("#helpClose").focus(), 30); }
  function close() { if (!open) return; open = false; $("#help").hidden = true; onClose && onClose(); }
  return { open: openPanel, close, toggle: w => open ? close() : openPanel(w), isOpen: () => open };
}
