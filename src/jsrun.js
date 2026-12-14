async function runJS(code, tests) {
  const out = [];
  const safe = v => { try { return JSON.stringify(v); } catch (e) { return String(v); } };
  const fmt = v => typeof v === "string" ? v : v === undefined ? "undefined" : typeof v === "function" ? "[Function]" : typeof v === "number" && isNaN(v) ? "NaN" : safe(v);
  const log = (...a) => out.push(a.map(fmt).join(" "));
  const con = { log, info: log, warn: log, error: log };
  class AssertionError extends Error { constructor(m) { super(m); this.name = "AssertionError"; } }
  const assert = (c, m) => { if (!c) throw new AssertionError(m || "check failed"); };
  const lineOf = e => { const m = /<anonymous>:(\d+):\d+/.exec((e && e.stack) || ""); return m ? Math.max(1, +m[1] - 2) : null; };
  const res = { error: null, line: null, stdout: "", tests: [] };
  const AsyncFn = Object.getPrototypeOf(async function () {}).constructor;
  const body = code + "\n;return [" + tests.map(t => "async () => {\n" + t.code + "\n}").join(",") + "];";
  let fns = [];
  try {
    const fn = new AsyncFn("console", "assert", body);
    fns = await fn(con, assert);
  } catch (e) {
    res.error = (e && e.name ? e.name + ": " + e.message : String(e));
    res.line = e instanceof SyntaxError ? null : lineOf(e);
    res.stdout = out.join("\n");
    return res;
  }
  res.stdout = out.join("\n");
  for (let i = 0; i < tests.length; i++) {
    try {
      await fns[i]();
      res.tests.push({ name: tests[i].name, pass: true });
    } catch (e) {
      const m = e && e.name === "AssertionError" ? e.message : (e && e.name ? e.name + ": " + e.message : String(e));
      res.tests.push({ name: tests[i].name, pass: false, msg: m });
    }
  }
  return res;
}
export { runJS };
