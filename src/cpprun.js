// Runs one C++ program with the JSCPP interpreter and turns its errors into learner-friendly messages.
export function fmtCppError(err) {
  const raw = String(err && err.message || err).replace(/^Error:\s*/, "");
  let m;
  if (/Time limit exceeded/i.test(raw)) return { msg: "TimeoutError: ran for too long, probably an infinite loop", line: null };
  if ((m = /Parsing Failure:\s*\nline (\d+) \(column (\d+)\)/.exec(raw)))
    return { msg: `Compile error: line ${m[1]}, column ${m[2]} doesn't make sense to the compiler. The real mistake is often at the end of the line before (a missing ; or a bracket).`, line: +m[1] };
  if ((m = /^(\d+):(\d+)\s+index out of bound (\d+) >= (\d+)/.exec(raw)))
    return { msg: `Runtime error: index ${m[3]} is outside the array (valid indexes are 0 to ${+m[4] - 1})`, line: +m[1] };
  if ((m = /^(\d+):(\d+)\s+overflow of NaN/.exec(raw)))
    return { msg: "Runtime error: a variable was used before it was given a value", line: +m[1] };
  if ((m = /^(\d+):(\d+)\s+overflow of (\S+)\((.+)\)/.exec(raw)))
    return { msg: `Overflow: ${m[3]} is too big for the type ${m[4]}`, line: +m[1] };
  if ((m = /^(\d+):(\d+)\s+(.*)/.exec(raw))) return { msg: "Error: " + m[3].split("\n")[0], line: +m[1] };
  return { msg: "Error: " + raw.split("\n")[0], line: null };
}

export function runCppOnce(JSCPP, code, stdin) {
  let out = "";
  try {
    JSCPP.run(code, stdin || "", { stdio: { write: s => { if (out.length < 20000) out += s; } }, maxTimeout: 3000 });
    return { out, error: null, line: null };
  } catch (e) {
    const f = fmtCppError(e);
    return { out, error: f.msg, line: f.line };
  }
}
