// Boot and the one loop: input is read every frame, Wren walks toward the clicked hotspot and
// the action fires when she arrives, and the renderer paints what is there. Clicking a hotspot
// walks and uses at once — there is no separate walk mode and nothing to wait for.
//
// ?seed=N fixes the star pattern. ?shot=start|play|lamp|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { FIELD, STEP, WALK_SPEED } from './config.js';
import { createWorld, SCENES, SCENE_ORDER } from './world.js';
import { endingLines } from './dialogue.js';
import { createRenderer } from './render.js';
import { ACTION_CONFIRM, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createUi } from './ui.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261206;

const canvas = document.getElementById('game');
const world = createWorld();
const renderer = createRenderer(canvas);
renderer.setSeed(seed);
const audio = createAudio();
const ui = createUi(world, {
  // A scene change from the map drops any walk queued for the old scene.
  onTravel() {
    pendingAction = null;
  },
});
const input = createInput(canvas, {
  onMove(clientX, clientY) {
    pointer = renderer.toLogical(clientX, clientY);
    cursorClient = { x: clientX, y: clientY };
  },
  onDown(clientX, clientY, button) {
    audio.unlock();
    if (button === 2) {
      world.state.selected = null;
      ui.refresh();
      return;
    }
    const point = renderer.toLogical(clientX, clientY);
    const hotspot = hotspotAt(point);
    if (hotspot) {
      queueAction(hotspot);
    } else {
      // Clicking empty floor walks Wren there.
      world.state.wren.targetX = Math.max(40, Math.min(FIELD.width - 40, point.x));
    }
  },
  onRightClick() {
    world.state.selected = null;
    ui.refresh();
  },
  onCycle(step) {
    const hotspots = SCENES[world.state.scene].hotspots;
    const index = hotspots.findIndex((h) => h.id === focusId);
    const next = hotspots[(index + step + hotspots.length) % hotspots.length];
    focusId = next.id;
  },
  onSceneKey(index) {
    const scene = SCENE_ORDER[index];
    if (scene) {
      world.travel(scene);
      pendingAction = null;
      ui.refresh();
    }
  },
});

let pointer = null;
let cursorClient = null;
let hoverId = null;
let focusId = null;
let paused = false;
let pendingAction = null;
let lastTime = performance.now();
let accumulated = 0;

function hotspotAt(point) {
  const hotspots = SCENES[world.state.scene].hotspots;
  for (const hotspot of hotspots) {
    if (point.x >= hotspot.x && point.x <= hotspot.x + hotspot.w
      && point.y >= hotspot.y && point.y <= hotspot.y + hotspot.h) return hotspot;
  }
  return null;
}

function hotspotUnderPointer() {
  if (pointer === null) return null;
  return hotspotAt(pointer);
}

/** Walk to the hotspot, then act on it with the selected item (or none). */
function queueAction(hotspot) {
  pendingAction = hotspot;
  world.state.wren.targetX = Math.max(40, Math.min(FIELD.width - 40, hotspot.x + hotspot.w / 2));
  audio.click();
}

function applyAction(hotspot) {
  const event = world.interact(hotspot, world.state.selected);
  if (event.kind === 'take') audio.pickup();
  else if (event.kind === 'win') audio.chime();
  else if (event.kind === 'go') audio.click();
  else if (event.denied) audio.denied();
  if (event.kind === 'win') {
    const ending = endingLines(world.state);
    ui.showOverlay('The light is back', `${ending.speaker}: "${ending.text}" — Press R to play again.`);
  }
  ui.refresh();
}

function stepWorld(dt) {
  const { state } = world;
  const wren = state.wren;
  // Arrow keys steer directly; a click sets the target instead.
  const dir = input.direction();
  if (dir !== 0) {
    wren.targetX = Math.max(40, Math.min(FIELD.width - 40, wren.x + dir * WALK_SPEED * dt * 4));
    pendingAction = null;
  }
  const distance = wren.targetX - wren.x;
  const step = WALK_SPEED * dt;
  if (Math.abs(distance) <= step) {
    wren.x = wren.targetX;
    wren.walking = false;
    if (pendingAction !== null) {
      const hotspot = pendingAction;
      pendingAction = null;
      applyAction(hotspot);
    }
  } else {
    wren.x += Math.sign(distance) * step;
    wren.dir = Math.sign(distance);
    wren.walking = true;
    wren.walkPhase += dt;
  }
}

function frame(now) {
  const dt = Math.min(MAX_FRAME, (now - lastTime) / 1000);
  lastTime = now;
  const actions = input.takeActions();
  if (actions & ACTION_RESTART) {
    world.reset();
    paused = false;
    pendingAction = null;
    ui.hideOverlay();
    ui.refresh();
  }
  if (actions & ACTION_PAUSE) {
    paused = !paused;
    if (paused) ui.showOverlay('Paused', 'The lamp can wait a moment. Press P or Esc to carry on.');
    else ui.hideOverlay();
  }
  if (actions & ACTION_CONFIRM && focusId !== null) {
    const hotspot = SCENES[world.state.scene].hotspots.find((h) => h.id === focusId);
    if (hotspot) queueAction(hotspot);
  }
  if (!paused) {
    accumulated += dt;
    while (accumulated >= STEP) {
      stepWorld(STEP);
      accumulated -= STEP;
    }
  }
  const hovered = hotspotUnderPointer();
  hoverId = hovered ? hovered.id : null;
  renderer.draw(world, hoverId, focusId);
  // The cursor says what answers back: the verb and the hotspot's name, at the pointer.
  if (pointer !== null && cursorClient !== null) {
    const hotspot = hovered;
    ui.moveCursorLabel(
      cursorClient.x,
      cursorClient.y,
      hotspot ? `${hotspot.verb} — ${hotspot.label}` : (world.state.selected ? `Use ${world.state.selected}` : null),
    );
  }
  if (!shot) requestAnimationFrame(frame);
}

/** The hotspot each shot's cursor rests on, so the shot shows the cursor answering back. */
const SHOT_CURSOR = { start: 'bram', play: 'gull', lamp: 'lamp', end: 'lamp' };

function runShot(name) {
  stageShot(name, world);
  ui.refresh();
  // Rest the cursor on the shot's hotspot: the label says what answers back, and the chip
  // brightens, exactly as a player's pointer would.
  const hotspot = SCENES[world.state.scene].hotspots.find((h) => h.id === (SHOT_CURSOR[name] ?? 'bram'));
  let painted = 0;
  function paint() {
    renderer.draw(world, hotspot ? hotspot.id : null, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else {
      if (hotspot) {
        const at = renderer.toClient(hotspot.x + hotspot.w / 2, hotspot.y + hotspot.h / 2);
        const shown = world.hotspotLabel(hotspot);
        ui.moveCursorLabel(at.x, at.y, `${shown.verb} — ${shown.label}`);
      }
      window.__shotReady = true;
    }
  }
  requestAnimationFrame(paint);
}

if (shot) runShot(shot);
else requestAnimationFrame(frame);
