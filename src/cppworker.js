import JSCPP from "JSCPP";
import { runCppOnce } from "./cpprun.js";
// The interpreter parses string literals with eval; if this page forbids eval, ask the game to fall back.
let evalOK = true;
try { (0, eval)("1"); } catch (e) { evalOK = false; }
self.onmessage = e => postMessage(evalOK ? runCppOnce(JSCPP, e.data.code, e.data.stdin) : { out: "", error: "__noworker", line: null });
