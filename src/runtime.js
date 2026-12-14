// Runs players' code for real: JavaScript in a throwaway worker, Python in a Pyodide worker.
// Pyodide is loaded from the app's own files first (offline apps), then from the CDN (web).
import { runJS } from "./jsrun.js";
import HARNESS from "./harness.py?raw";

const CDN = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";
const LOCAL = new URL("pyodide/", location.href).href;
export const norm = s => (s || "").split("\n").map(l => l.replace(/\s+$/, "")).join("\n").replace(/\n+$/, "");

let jsEval = true;
try { jsEval = new Function("return 1")() === 1; } catch (e) { jsEval = false; }

function runJSWorker(code, tests) {
  return new Promise(res => {
    let w;
    try {
      w = new Worker(new URL("./jsworker.js", import.meta.url), { type: "module" });
    } catch (e) { runJS(code, tests).then(res); return; }
    const t = setTimeout(() => { w.terminate(); res({ error: "TimeoutError: ran for too long, probably an infinite loop", line: null, stdout: "", tests: [] }); }, 3000);
    w.onmessage = e => { clearTimeout(t); w.terminate(); res(e.data); };
    w.onerror = e => { clearTimeout(t); w.terminate(); e.preventDefault(); res({ noeval: true }); };
    w.postMessage({ code, tests });
  });
}

const py = { w: null, state: "idle", wait: null, seq: 0, cbs: {}, listeners: new Set() };
export const pyState = () => py.state;
export const jsLive = () => jsEval;
export const onPyState = f => py.listeners.add(f);
const setPy = s => { py.state = s; py.listeners.forEach(f => f(s)); };

export function pyBoot() {
  if (py.wait) return py.wait;
  setPy("loading");
  py.wait = new Promise(done => {
    const fail = () => { if (py.state === "ready") return; setPy("failed"); try { py.w && py.w.terminate(); } catch (e) {} py.w = null; done(false); };
    try {
      const src = `let base;
try { importScripts(${JSON.stringify(LOCAL + "pyodide.js")}); base = ${JSON.stringify(LOCAL)}; }
catch (e) { importScripts(${JSON.stringify(CDN + "pyodide.js")}); base = ${JSON.stringify(CDN)}; }
const ready = loadPyodide({ indexURL: base }).then(p => { self.P = p; p.runPython(${JSON.stringify(HARNESS)}); });
ready.then(() => postMessage({ type: "ready" }), e => postMessage({ type: "fail", msg: String(e) }));
onmessage = async e => { await ready; const f = self.P.globals.get("sandbox_run"); const r = f(e.data.code, JSON.stringify(e.data.tests)); f.destroy(); postMessage({ type: "result", id: e.data.id, res: JSON.parse(r) }); };`;
      py.w = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
    } catch (e) { fail(); return; }
    const t = setTimeout(fail, 90000);
    py.w.onerror = e => { e.preventDefault && e.preventDefault(); clearTimeout(t); fail(); };
    py.w.onmessage = e => {
      const m = e.data;
      if (m.type === "ready") { clearTimeout(t); setPy("ready"); done(true); }
      else if (m.type === "fail") { clearTimeout(t); fail(); }
      else if (m.type === "result" && py.cbs[m.id]) { py.cbs[m.id](m.res); delete py.cbs[m.id]; }
    };
  });
  return py.wait;
}

function runPy(code, tests) {
  return new Promise(res => {
    const id = ++py.seq;
    const t = setTimeout(() => {
      delete py.cbs[id]; py.w.terminate(); py.w = null; py.wait = null; setPy("idle"); pyBoot();
      res({ error: "TimeoutError: ran for too long, probably an infinite loop", line: null, stdout: "", tests: [] });
    }, 20000);
    py.cbs[id] = r => { clearTimeout(t); res(r); };
    py.w.postMessage({ id, code, tests });
  });
}

function inspect(p, code) {
  const ok = p.must.length > 0 && p.must.every(m => new RegExp(m, "m").test(code)) && norm(code) !== norm(p.code);
  return { inspect: true, error: null, line: null, stdout: ok && p.stdout ? p.stdout : "", tests: p.tests.map(t => ({ name: t.name, pass: ok, msg: ok ? "" : "the inspector isn't convinced yet" })) };
}

// ---------- C++ (JSCPP interpreter in a module worker) ----------
let cppW = null, cppOk = null;
export const cppLive = () => cppOk;
function cppOnce(code, stdin) {
  return new Promise(res => {
    try { if (!cppW) cppW = new Worker(new URL("./cppworker.js", import.meta.url), { type: "module" }); }
    catch (e) { res({ out: "", error: "__noworker", line: null }); return; }
    const w = cppW;
    const t = setTimeout(() => { w.terminate(); cppW = null; res({ out: "", error: "TimeoutError: ran for too long, probably an infinite loop", line: null }); }, 8000);
    w.onmessage = e => { clearTimeout(t); cppOk = true; res(e.data); };
    w.onerror = ev => { clearTimeout(t); ev.preventDefault && ev.preventDefault(); w.terminate(); cppW = null; res({ out: "", error: "__noworker", line: null }); };
    w.postMessage({ code, stdin: stdin || "" });
  });
}
async function runCpp(p, code) {
  const main = await cppOnce(code, p.stdin);
  if (main.error === "__noworker") { cppOk = false; return inspect(p, code); }
  const res = { error: main.error, line: main.line, stdout: main.out, tests: [] };
  if (!main.error) for (const t of p.tests) {
    const r = await cppOnce(code, t.stdin);
    res.tests.push(r.error ? { name: t.name, pass: false, msg: r.error } : norm(r.out) === norm(t.expect) ? { name: t.name, pass: true } : { name: t.name, pass: false, msg: "with input " + t.stdin + " it printed:\n" + norm(r.out) });
  }
  return res;
}

export async function execute(p, code) {
  if (p.lang === "cpp") return runCpp(p, code);
  if (p.lang === "js") {
    if (!jsEval) return inspect(p, code);
    const r = await runJSWorker(code, p.tests);
    if (r.noeval) { jsEval = false; return inspect(p, code); }
    return r;
  }
  const ok = await pyBoot();
  return ok ? runPy(code, p.tests) : inspect(p, code);
}

export const passed = (p, r) => !r.error && (p.stdout == null || norm(r.stdout) === norm(p.stdout)) && r.tests.length === p.tests.length && r.tests.every(t => t.pass);
