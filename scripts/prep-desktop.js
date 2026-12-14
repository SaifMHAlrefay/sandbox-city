// Copies the finished game build into the desktop app folder.
import fs from "fs";
fs.rmSync("desktop/dist", { recursive: true, force: true });
fs.cpSync("dist", "desktop/dist", { recursive: true });
console.log("Copied dist into desktop/dist. Next: cd desktop && npm install && npm run dist:win");
