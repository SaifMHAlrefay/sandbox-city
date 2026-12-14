# Security

Sandbox City is a learning game that runs code typed by the player. This page explains how that is kept safe, and how to report a problem.

## How player code runs

All code runs on the player's own device. Nothing is sent to a server, and the game has no backend or accounts.

| Language | Runs in | Stops runaway code by |
|---|---|---|
| Python | [Pyodide](https://pyodide.org) (CPython compiled to WebAssembly) inside a Web Worker | a step limit in `src/harness.py`, plus a 20-second watchdog that restarts the worker |
| JavaScript | a separate Web Worker per run (`src/jsworker.js`) | terminating the worker after 3 seconds |
| C++ | the [JSCPP](https://github.com/felixhao28/JSCPP) interpreter inside a Web Worker | JSCPP's own time limit, plus an 8-second watchdog |

Workers have no access to the page, its DOM or its saved progress, so a player's program can only affect that player's own session.

Running JavaScript and the C++ interpreter needs `eval`, and Python needs WebAssembly. That is why the Content Security Policy in `index.html` allows `'unsafe-eval'` and `'wasm-unsafe-eval'`. Everything else is locked down:

- Scripts, workers, fonts and styles load only from the game's own files.
- Pyodide can also come from `cdn.jsdelivr.net`: the web build falls back to it when Python isn't bundled.
- No plugins or `<object>` embeds, no forms, and no foreign `<base>` URL.

## Other protections

- **Text shown on screen:** anything from saved progress or code output is escaped before it reaches the page. Saved progress is rebuilt on load, keeping only known shop ids and numeric values, so edited local storage can't inject markup.
- **Desktop app (`desktop/main.cjs`):**
  - Runs with context isolation, the renderer sandbox and no Node.js integration.
  - Serves only files inside its own `dist/` folder.
  - Denies every permission request (camera, microphone, location and so on).
  - Never navigates away from the game, and opens only `https:` links, in the system browser.
- **Pinned versions:** dependencies are pinned in the lockfiles. `npm audit` reports no known vulnerabilities in anything the game ships.
  - Remaining advisories are moderate ones in `electron-builder`'s own build tooling (`glob` and `minimatch`).
  - Those only run on a developer's machine while packaging, never in the game.
- **Pyodide from the CDN:** when the web build loads Pyodide from the CDN, it's a fixed version (0.26.4). Browsers can't check a hash for scripts loaded with `importScripts`, so the desktop, phone and GitHub Pages builds bundle Python locally instead.

## Reporting a problem

Please use GitHub's **Report a vulnerability** button on the repository's Security tab, rather than opening a public issue.
