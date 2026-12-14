import fs from "fs";
import { execFileSync } from "child_process";
import { createRequire } from "module";
import { PLACES, DISTRICTS, LESSONS } from "./src/data.js";
import { runJS } from "./src/jsrun.js";
import { runCppOnce } from "./src/cpprun.js";
const JSCPP = createRequire(import.meta.url)("JSCPP");
const norm = s => (s || "").split("\n").map(l => l.replace(/\s+$/, "")).join("\n").replace(/\n+$/, "");
function runPy(code, tests) {
  const script = fs.readFileSync("src/harness.py", "utf8") + "\nimport sys as _s\n_d=json.loads(_s.stdin.read())\nprint(sandbox_run(_d['code'], json.dumps(_d['tests'])))\n";
  return JSON.parse(execFileSync("python3", ["-c", script], { input: JSON.stringify({ code, tests }) }).toString());
}
export function runCpp(p, code) {
  const main = runCppOnce(JSCPP, code, p.stdin);
  const res = { error: main.error, line: main.line, stdout: main.out, tests: [] };
  if (!main.error) for (const t of p.tests) {
    const r = runCppOnce(JSCPP, code, t.stdin);
    res.tests.push(r.error ? { name: t.name, pass: false, msg: r.error } : norm(r.out) === norm(t.expect) ? { name: t.name, pass: true } : { name: t.name, pass: false, msg: "printed: " + norm(r.out).replace(/\n/g, " / ") });
  }
  return res;
}
const passed = (p, r) => !r.error && (p.stdout == null || norm(r.stdout) === norm(p.stdout)) && r.tests.length === p.tests.length && r.tests.every(t => t.pass);
let bad = 0;
for (const p of PLACES) {
  if (!DISTRICTS.find(d => d.id === p.d) || !LESSONS[p.lesson]) { console.log("BAD REF", p.id); bad++; }
  const run = p.lang === "py" ? (c => runPy(c, p.tests)) : p.lang === "js" ? (c => runJS(c, p.tests)) : (c => runCpp(p, c));
  const b = await run(p.code), s = await run(p.solution);
  const ok = !passed(p, b) && passed(p, s);
  const rx = p.must.every(m => new RegExp(m, "m").test(p.solution)) && !p.must.every(m => new RegExp(m, "m").test(p.code));
  if (!ok || !rx) bad++;
  console.log((ok && rx ? "OK  " : "FAIL") + " " + p.id.padEnd(9), "| bug:", (b.error ? b.error + " (line " + b.line + ")" : b.tests.filter(t => !t.pass).map(t => t.name + " -> " + t.msg).join("; ") || "stdout " + JSON.stringify(b.stdout)).slice(0, 170));
  if (!ok) console.log("   solution:", JSON.stringify(s).slice(0, 400));
  if (!rx) console.log("   regex mismatch");
}
console.log(bad ? bad + " problems" : "all good", PLACES.length, "places");
