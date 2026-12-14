// Copies the Python runtime into the build so the desktop and phone apps run Python offline.
import fs from "fs";
const src = "node_modules/pyodide", dst = "dist/pyodide";
fs.mkdirSync(dst, { recursive: true });
for (const f of ["pyodide.js", "pyodide.asm.js", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"]) fs.copyFileSync(`${src}/${f}`, `${dst}/${f}`);
console.log("Copied Python runtime into dist/pyodide");
