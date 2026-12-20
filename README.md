# Firstlight Dispatch

**A little plane. A coast full of stories.**

An original, offline arcade airmail game: fly a copper-and-ivory courier along a sunrise archipelago, deliver the morning post through amber beacons, and land at Firstlight Airfield.

[![Make the best flight game](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)
[![Live rank](https://make.fun/badge/best-flight-game-20261220-1200/tanakatsu33/makefun-flight-game-20261220/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)
[![Live reward](https://make.fun/badge/best-flight-game-20261220-1200/tanakatsu33/makefun-flight-game-20261220/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)

![Firstlight Dispatch in flight](screenshots/1-start.jpg)

## Play

Open `game/index.html` in desktop Chrome through any static server, or run **Node 22.18+**:

```
node serve.ts
```

Visit http://127.0.0.1:8080. No installation, build, external fonts, libraries, or network assets. All artwork is drawn by the game; sound is synthesized with WebAudio after launch.

| Control | Action |
|---|---|
| W / Up | Pitch nose down |
| S / Down | Pitch nose up |
| A / D or Left / Right | Bank and turn |
| Q / E | Rudder |
| Shift / Ctrl or + / − | Increase / decrease throttle |
| Space | Airbrake / wheel brake |
| Click scene | Toggle mouse steering; cursor position controls bank/pitch |
| P / Escape | Pause / resume |
| R | Restart route |
| M | Mute |
| Enter | Start / resume / next route |

Fly through every amber delivery beacon in order, using the compass arrow, distance, target altitude, and minimap. Then land **northbound on runway 36**, below **101 kt**, wings level, descending gently. The flight starts airborne. There are three increasingly demanding routes, with tighter deliveries, stronger crosswinds, less fuel, and shorter deadlines. Fuel conservation and fast, clean delivery reward higher scores. Stall speed is about 56 kt.

## Structure

- `flight.js`: fixed-step aircraft dynamics, stalls, fuel, deliveries, landing/crash rules.
- `terrain.js`: continuous coast and river, fields, seeded forests, harbour settlement.
- `world.js`: perspective camera, terrain mesh, scenery, runway lights, delivery beacons.
- `aircraft.js`: detailed articulated-looking courier silhouette, ailerons, cockpit, propeller and contrails.
- `hud.js`: compass, instruments, attitude indicator, minimap and mission telemetry.
- `courses.js`, `input.js`, `audio.js`: routes, controls and procedural sound.
- `main.js`: game loop, title, pause and result screens.

## Reproduce the hand-in

```
MAKEFUN_OUTPUT_DIR=/tmp/firstlight-output node main.ts
```

This copies `game/` and `screenshots/` and writes the deterministic `dossier.json` using the kit's unchanged `vendor/makefun-game.ts`.

Run `node tests/flight.mjs` for delivery, stall, crash, touchdown, rollout, and control-only completion tests of all three routes. The browser and hand-in tests in `tests/` also check deterministic frames, keyboard/mouse controls, pause/restart, screenshot dimensions, local references, and dossier bytes; these use the maker's installed Puppeteer helper and competition kit.

`shots.json` lists fixed in-game screenshot queries. `?shot=start` is the cover flight; `?shot=play` is a harbour approach; `?shot=end` is a completed sortie. These freeze the renderer without input or time-dependent changes. Screenshots are genuine 1280×800 browser renders.

Built for [Make the best flight game](https://make.fun/bounty/best-flight-game-20261220-1200). MIT licensed. Original name, aircraft artwork, landscapes and synthesized sounds.
