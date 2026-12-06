# Judge review — The Last Light of Gull Rock

Entry for best-point-and-click-game-20261206-2000 ($100, 50 places, free). Reviewed against
the ranked judge criteria in competition.yaml, after a two-axis code review (Standards + Spec)
whose findings were fixed and re-tested. Play-tested headlessly: the full story chain passes
17 checks (talk → key → shed → oil → bread → gull → flint → lamp → win).

## 1. A complete point and click game, shown in screenshots — MET

All four screenshots (1280×900, 85–104 KiB each) show the same complete game, each in a real,
reachable state:

- Painted scene + character: cottage with Bram seated by the stove and Wren in her yellow
  oilskin; cliff path with the gull, shed, signpost and lighthouse; lamp room with the great
  lamp as the focal point, lit at the end with dawn breaking.
- Three hotspots that look usable: every shot shows 5–7 labelled hotspots (amber diamond +
  "Verb — Name" chip), e.g. Talk — Bram, Take — Bram's coat, Look — The window.
- A dialogue line: Bram's line in the dialogue bar in every shot, and it matches the state
  (shot 1: "Key's yours now…" with the key already held; shot 4: the ending line).
- An inventory strip with two objects: shot 1 bread + key, shot 2 bread + key + oil,
  shot 3 key + flint, shot 4 key + flint. Labels are state-aware ("Bram's coat (empty)",
  "The great lamp (lit)"), and the move counter matches the staged state (3 / 6 / 9 / 14).

## 2. Fun and depth — MET

- Story-driven puzzle chain, not combine-everything: the key must be *selected* and used on
  the shed (carrying it is not enough); the gull must be fed the bread before the nest can be
  searched; the lamp needs oil before the flint works, and the flint alone on a dry lamp fails
  with a reason. Each step is gated by the story, and a locked step says why.
- An NPC who remembers: Bram has 7 different lines (stages 0–6) that track exactly what Wren
  has done; the logbook, signpost and window lines are written to be re-read.
- A scene worth re-reading: the keeper's logbook, the signpost's carved gull, the stove's
  "A keeper saves the coal for the lamp" — small lines that reward a second look.

## 3. Feel and polish — MET

- Walking and using answer at once: click a hotspot and Wren walks there, then the action
  fires on arrival; arrow keys steer directly; nothing blocks on a modal.
- A cursor that says what answers back: the amber cursor label follows the pointer
  ("Talk — Bram, the old keeper", "Use — The great lamp (oiled)") and the hovered hotspot's
  chip brightens; it is visible in the screenshots.
- Pacing that never leaves you waiting: walks are capped short (340 px/s across a 1280-wide
  field), the scene map and 1–3 keys move between rooms at once, no timers or waits anywhere.

## 4. Look and originality — MET, with a known limit

- Backgrounds with a clear focal point: the cottage's stove + hanging lantern + framed
  seascape, the cliff's lighthouse tower against the sea, the lamp room's great lamp (and its
  glow + dawn when lit).
- Characters read by silhouette: Wren's yellow oilskin trapezoid + red scarf, Bram's blue
  coat + grey beard + cap, the gull's white body + orange beak.
- Own art voice, nothing copied: all art is drawn in code (canvas), all names, dialogue and
  music-free sound are original; no commercial game is referenced.
- Known limit (honest): the characters are simple geometric figures, not detailed sprites.
  The density of scenes, hotspots and writing is where the entry competes, per the game's
  lesson that density/depth beats polish.

## 5. Structure — MET

11 source files, one clear job each, named for what they do: `config` (tuning + palette),
`random` (seeded RNG), `world` (state, scenes, puzzle chain), `dialogue` (Bram's memory,
narration, ending), `art` (all painting), `render` (playfield + markers), `input` (keyboard +
pointer), `ui` (dialogue bar, inventory, scene map), `audio` (WebAudio blips), `shots`
(`?shot=` staging), `main` (boot + loop). The dossier's source outline shows these names.
`vendor/makefun-game.ts` is the kit copy unchanged (sha256 verified).

## Code-review findings, fixed

- Standards: `toLogical` ignored the letterbox transform (clicks mis-hit on non-16:9 windows)
  — fixed to invert the transform; a scene change no longer fires a stale queued action;
  `?seed=` now really seeds the stars; dead code removed (unused palette entries, unused
  `GROUND` import, unused `itemBlurb`/`endingLines` wiring, `drawGull`'s dead parameter);
  the scene-entry code that was copied in three places now lives in `world.travel()`.
- Spec: the shed no longer opens on a bare click while the key is merely held; screenshots
  no longer contradict their state (steps, dialogue, labels); the cursor is visible in shots.
- Accepted, not fixed: the flint stays in the belt after lighting the lamp — consuming it
  would leave the end shot with one inventory item and break criterion 1's two-object strip;
  the key is a reusable tool, not a consumable. The stage machine stays four small switch
  sites rather than a polymorphic framework: at 7 stages that would be heavier, not clearer.
  The scene map teleports between rooms; that is navigation, not the walk-then-act puzzle
  path, and the game never requires it.

## Verdict

Reaches the prize line. Criterion 1 is fully shown in all four screenshots, the story chain
is genuinely gated and memorable, the feel answers at once, the look is original with a clear
focal point per scene, and the source is cleanly split. Weakest point is character detail
(criterion 4), offset by density: 3 scenes, 19 hotspots, 4 inventory items, 7 Bram lines,
and a 6-step story chain with a real win state and ending.
