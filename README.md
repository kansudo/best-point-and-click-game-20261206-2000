# The Last Light of Gull Rock

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/kansudo/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/kansudo/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A point and click adventure for the [Make the best point and click game](https://make.fun/c/best-point-and-click-game-20261206-2000) bounty on make.fun.

You are Wren, the new keeper of Gull Rock lighthouse. The lamp has gone dark on the last
night of the season, and the ships are out there waiting. Old keeper Bram remembers everything
you do — talk to him, take the brass winding key from his coat, open the cliff shed for oil,
trade bread with the gull for the sea flint, and light the great lamp before dawn.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with `node serve.ts` and open
http://localhost:8080). No network requests, no build step — static files only.

- Click a hotspot to walk there and use it. Arrow keys walk, Tab cycles hotspots, Enter uses
  the focused one, 1–3 change rooms, P pauses, R restarts.
- Click an inventory item to select it, then click a hotspot to use it there. Right-click
  deselects.
- Three scenes: the cottage, the cliff path, and the lamp room. A story puzzle chain, not
  combine-everything-with-everything: the key opens the shed, the bread moves the gull, the
  oil must come before the flint.

## Files

- `game/index.html` — the page and its DOM chrome (dialogue bar, keeper's-belt inventory).
- `game/src/main.js` — boot and the one loop: walk-then-act, input, screenshots.
- `game/src/world.js` — state, scenes, hotspots, and the puzzle chain.
- `game/src/dialogue.js` — Bram's memory, the narration, and the ending.
- `game/src/art.js` — every background and character, painted in code.
- `game/src/render.js` — the playfield, scaling, and hotspot markers.
- `game/src/input.js` — keyboard and pointer input.
- `game/src/ui.js` — the dialogue bar, inventory strip, scene map, and overlay.
- `game/src/audio.js` — small WebAudio blips; no audio files.
- `game/src/shots.js` — the `?shot=` scenes behind the screenshots.
- `game/src/config.js` — tuning numbers and the palette.
- `game/src/random.js` — the seeded random generator.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes
  `/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.

## License

MIT — see [LICENSE](LICENSE).
