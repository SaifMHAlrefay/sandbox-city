import { runJS } from "./jsrun.js";
let evalOK = true;
try { new Function("return 1")(); } catch (e) { evalOK = false; }
self.onmessage = async e => postMessage(evalOK ? await runJS(e.data.code, e.data.tests) : { noeval: true });
