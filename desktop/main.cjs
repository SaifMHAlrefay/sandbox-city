// Sandbox City desktop app: serves the built game from inside the app so Python, C++ and JS all run offline.
const { app, BrowserWindow, protocol, shell, session } = require("electron");
const path = require("path");
const fs = require("fs/promises");

const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".wasm": "application/wasm", ".zip": "application/zip", ".svg": "image/svg+xml", ".woff": "font/woff", ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json", ".png": "image/png" };
const ORIGIN = "app://city";

protocol.registerSchemesAsPrivileged([{ scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);

app.whenReady().then(() => {
  const root = path.join(__dirname, "dist");
  // Serve only files inside dist/, never anything above it.
  protocol.handle("app", async req => {
    const url = new URL(req.url);
    if (url.host !== "city") return new Response("Not found", { status: 404 });
    let p = decodeURIComponent(url.pathname);
    if (p === "/" || p === "") p = "/index.html";
    const file = path.normalize(path.join(root, p));
    if (file !== root && !file.startsWith(root + path.sep)) return new Response("Not found", { status: 404 });
    try {
      const body = await fs.readFile(file);
      return new Response(body, { headers: { "content-type": MIME[path.extname(file)] || "application/octet-stream" } });
    } catch (e) { return new Response("Not found", { status: 404 }); }
  });
  // The game never needs the camera, microphone, location or notifications.
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(false));
  session.defaultSession.setPermissionCheckHandler(() => false);

  const win = new BrowserWindow({
    width: 1440, height: 880, minWidth: 900, minHeight: 600, backgroundColor: "#123139", autoHideMenuBar: true, title: "Sandbox City",
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: true }
  });
  // Links open in the real browser, and only https links; the game window never navigates away.
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//i.test(url)) shell.openExternal(url); return { action: "deny" }; });
  win.webContents.on("will-navigate", (e, url) => { if (!url.startsWith(ORIGIN + "/")) e.preventDefault(); });
  win.loadURL(ORIGIN + "/index.html");
});
app.on("web-contents-created", (_, contents) => contents.on("will-attach-webview", e => e.preventDefault()));
app.on("window-all-closed", () => app.quit());
