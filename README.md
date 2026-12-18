# Sandbox City 3D

**Play it in your browser:** https://saifmhalrefay.github.io/sandbox-city/

A 3D city where every shop's till is broken and you pay by debugging its code. Walk a low-poly boulevard from a souk to a skyline of towers, step up to a shop door, and fix real Python, JavaScript and C++ bugs. The game has a mentor (Nova), hints, receipts that explain each bug, and ranks that unlock the next district.

- **Engine:** Three.js (3D), bundled with Vite.
- **Python:** real CPython 3.12 running in the game (Pyodide). The apps carry it offline; the web version downloads it once.
- **JavaScript:** runs in an isolated worker.
- **C++:** a C++ interpreter (JSCPP) covering a beginner-to-intermediate subset: loops, functions, arrays, `cin`/`cout`, `<cmath>`, `<iomanip>`. It does not support `std::string`, `vector`, `struct` or references.
- **Platforms:** web browser, Windows (Electron), Android and iPhone (Capacitor).

## The city

| Tier | District | Language | Places |
|---|---|---|---|
| 1 | The Souk | Python | Barbershop, karak stall, shawarma stand, laundromat |
| 2 | The Marina | Python | Gym, cinema, bookshop, car wash |
| 3 | Downtown | JavaScript | Burger joint, sneaker store, arcade, tech store |
| 4 | The Factory | C++ | Engine plant, robotics lab, F1 garage, wind farm |
| 5 | The Island | Python | Spa, boutique, yacht club, five-star hotel |
| 6 | The Skyline | Python, JS, C++ | Three-Michelin-star restaurant, private jet terminal, private bank, spaceport |

Pay at 3 places in a district to open the gate to the next one.

## Controls

- **Desktop:** WASD or the arrow keys to walk, Shift to run, drag the mouse to look, scroll to zoom, E to enter a shop, M for the city guide (fast travel), Esc to leave.
- **Help:** H (or F1 while typing in a till) opens the help panel. It has five tabs:
  - **Right now:** your goal, the nearest unpaid shop and the lesson for where you are. Inside a shop, it also explains your last error.
  - **Tutorials:** every lesson, each with an example you can run.
  - **Errors:** what common error messages mean.
  - **Playground:** run any Python, JavaScript or C++ without costing rep.
  - **Controls:** the full key and touch reference.
- **Phone:** drag on the left side to walk (push the stick fully to run), drag on the right side to look, tap Enter at a shop door, and use the Help and City guide buttons.

## Run it on your computer

You need [Node.js](https://nodejs.org) 24 or newer.

```bash
npm install
npm run dev          # opens a local dev server; visit the URL it prints
```

## Build each version

### Web

```bash
npm run build        # output in dist/ (Python downloads from the CDN on first use)
npm run build:app    # same, plus the offline Python runtime in dist/pyodide
```

Host the `dist/` folder on any static host (GitHub Pages, Netlify, Cloudflare Pages). On a phone, open it and choose **Add to Home Screen** to get an app icon.

**GitHub Pages:** this repo includes a workflow (`.github/workflows/pages.yml`) that builds the game with offline Python and publishes it.
1. Go to **Settings > Pages** and set **Source** to **GitHub Actions**.
2. Run **Deploy to GitHub Pages** from the **Actions** tab.

GitHub Pages is free for public repositories.

### Windows app

```bash
npm run desktop      # builds the game and copies it into desktop/dist
cd desktop
npm install
npm start            # try it
npm run dist:win     # makes release/Sandbox City-1.0.0-win.zip
npm run dist:winsetup  # optional: a Windows installer (.exe)
```

Unzip the zip file and run `Sandbox City.exe`. The app isn't code-signed, so Windows SmartScreen may warn you the first time: choose **More info**, then **Run anyway**.

### Android

You need [Android Studio](https://developer.android.com/studio).

```bash
npm run android      # builds, copies into android/, opens Android Studio
```

In Android Studio, choose **Build > Build App Bundle(s) / APK(s) > Build APK(s)**, or press **Run** with your phone plugged in (USB debugging on). The app is locked to landscape.

### iPhone

You need a Mac with Xcode.

```bash
npm run ios          # builds, copies into ios/, opens Xcode
```

In Xcode, select your Apple ID under **Signing & Capabilities**, plug in your iPhone and press **Run**. A free Apple ID lets you run the app on your own phone for 7 days at a time. Publishing to the App Store needs the paid Apple Developer Program.

## Add or change puzzles

All places, lessons and bugs live in `src/data.js`. Each place has:

- the broken `code`
- the `solution`
- what the till must print (`stdout`)
- `tests`:
  - Python and JavaScript: a check that runs against the player's code
  - C++: an input and the output expected for it
- 3 `hints`, an `explain` text for the receipt, and `must` patterns used only when a language can't run on a device.

After editing, run:

```bash
npm run verify       # needs Python 3 installed
```

This runs every buggy version (it must fail) and every solution (it must pass) for all 24 places.

## Project layout

```
index.html          page shell: HUD, shop sheet, guide, receipt
src/main.js         game loop, shops, receipts, guide, saving
src/world.js        builds the 3D city
src/player.js       character, camera, keyboard / mouse / touch controls
src/textures.js     signs, facades, awnings drawn at runtime
src/fx.js           sky shader, reflections, water ripples, glowing dust, bloom
src/people.js       townsfolk walking the boulevard
src/help.js         the help panel and playground
src/tutorials.js    primers, runnable examples, debugging steps, error dictionary
src/data.js         districts, lessons and all 24 puzzles
src/runtime.js      runs player code (Python, JavaScript, C++)
src/harness.py      the Python test harness (step limit stops infinite loops)
desktop/            Electron wrapper for Windows
android/, ios/      Capacitor projects for phones
```

Progress is saved in the browser or app on that device.

## Security

Player code runs only on the player's own device, inside isolated workers with time limits. See [SECURITY.md](SECURITY.md) for how that's kept safe and how to report a problem.

---

Made by **Saif Alrefay** · [@SaifMHAlrefay](https://github.com/SaifMHAlrefay)
