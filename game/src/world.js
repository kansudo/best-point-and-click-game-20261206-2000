// The game's rules and state, with no drawing and no browser in it: three scenes, the
// hotspots in each, the inventory, and the story puzzle chain. interact() takes a hotspot and
// the selected inventory item (or null) and returns what happened, so the caller can react
// without the world knowing about screens or sound.
import { bramLine, narration } from './dialogue.js';

export const SCENE_COTTAGE = 'cottage';
export const SCENE_CLIFF = 'cliff';
export const SCENE_LAMP = 'lamp';

export const SCENE_ORDER = [SCENE_COTTAGE, SCENE_CLIFF, SCENE_LAMP];
export const SCENE_NAMES = {
  [SCENE_COTTAGE]: 'The cottage',
  [SCENE_CLIFF]: 'The cliff path',
  [SCENE_LAMP]: 'The lamp room',
};

export const ITEM_DEFS = {
  bread: { name: 'Warm bread', blurb: 'Bram baked it this morning. The gull will want it.' },
  key: { name: 'Brass winding key', blurb: 'Heavy, warm from Bram\u2019s pocket. Opens the shed.' },
  oil: { name: 'Lamp oil', blurb: 'A full can, smelling of kerosene and rain.' },
  flint: { name: 'Sea flint', blurb: 'Grey, sharp, cold. One good strike and it sparks.' },
};

/**
 * A hotspot: a rectangle in logical pixels, a label, the verb the cursor shows, and the id the
 * rules switch on. `go` names the scene a travel hotspot leads to.
 */
function spot(id, x, y, w, h, label, verb, go) {
  return { id, x, y, w, h, label, verb, go: go ?? null };
}

export const SCENES = {
  [SCENE_COTTAGE]: {
    name: SCENE_NAMES[SCENE_COTTAGE],
    hotspots: [
      spot('bram', 150, 300, 150, 260, 'Bram, the old keeper', 'Talk'),
      spot('coat', 520, 330, 100, 160, "Bram's coat", 'Take'),
      spot('bread', 745, 430, 130, 80, 'Warm bread', 'Take'),
      spot('window-cottage', 970, 140, 190, 170, 'The window', 'Look'),
      spot('stove', 40, 420, 150, 110, 'The stove', 'Look'),
      spot('rug', 560, 540, 260, 55, 'The braided rug', 'Look'),
      spot('door', 1150, 290, 95, 270, 'Door to the cliff', 'Go', SCENE_CLIFF),
    ],
  },
  [SCENE_CLIFF]: {
    name: SCENE_NAMES[SCENE_CLIFF],
    hotspots: [
      spot('shed', 110, 330, 210, 240, 'The shed', 'Open'),
      spot('nest', 860, 440, 180, 80, "The gull's nest", 'Look'),
      spot('gull', 890, 370, 120, 120, 'The gull', 'Talk'),
      spot('sign', 550, 380, 70, 190, 'The signpost', 'Read'),
      spot('sea', 40, 100, 420, 130, 'The sea', 'Look'),
      spot('tower', 1080, 60, 170, 540, 'The lighthouse', 'Go', SCENE_LAMP),
      spot('path', 500, 560, 260, 60, 'Path back to the cottage', 'Go', SCENE_COTTAGE),
    ],
  },
  [SCENE_LAMP]: {
    name: SCENE_NAMES[SCENE_LAMP],
    hotspots: [
      spot('lamp', 555, 110, 170, 280, 'The great lamp', 'Use'),
      spot('crank', 830, 380, 130, 150, 'The winding crank', 'Look'),
      spot('logbook', 170, 430, 150, 70, "The keeper's logbook", 'Read'),
      spot('window-lamp', 990, 110, 200, 190, 'The lamp-room window', 'Look'),
      spot('stairs', 50, 380, 120, 190, 'Stairs down', 'Go', SCENE_CLIFF),
    ],
  },
};

export function createWorld() {
  const state = {
    scene: SCENE_COTTAGE,
    wren: { x: 640, targetX: 640, dir: 1, walkPhase: 0, walking: false },
    inventory: [],
    selected: null,
    talked: false,
    keyTaken: false,
    breadTaken: false,
    shedOpen: false,
    oilTaken: false,
    gullFed: false,
    flintTaken: false,
    lampOiled: false,
    lampLit: false,
    won: false,
    steps: 0,
    dialogue: { speaker: 'Wren', text: 'The lamp is dark, the sea is waiting, and Bram is watching me. Time to earn the watch.' },
    startedAt: Date.now(),
  };

  /** Which stage of the story Wren is in: 0 before the first talk, 6 once the lamp is lit. */
  function stage() {
    if (state.lampLit) return 6;
    if (state.lampOiled) return 5;
    if (state.flintTaken) return 4;
    if (state.oilTaken) return 3;
    if (state.keyTaken) return 2;
    if (state.talked) return 1;
    return 0;
  }

  /** The current objective, shown at the top of the screen. */
  function objective() {
    switch (stage()) {
      case 0: return 'Talk to Bram, the old keeper.';
      case 1: return 'Take the brass key from Bram\u2019s coat.';
      case 2: return 'Open the cliff shed with the key and take the oil.';
      case 3: return 'The gull guards the flint. It likes bread.';
      case 4: return 'Carry the oil and flint up to the lamp room.';
      case 5: return 'Strike the flint — light the lamp.';
      default: return 'The light is back over Gull Rock.';
    }
  }

  function has(item) {
    return state.inventory.includes(item);
  }

  function take(item) {
    if (!has(item)) state.inventory.push(item);
  }

  function say(speaker, text) {
    state.dialogue = { speaker, text };
  }

  /**
   * Move to a scene: Wren arrives at its door, and the game says where she is. One place
   * owns this, so the travel hotspots, the scene buttons and the number keys all agree.
   */
  function travel(scene) {
    state.scene = scene;
    state.wren.x = scene === SCENE_COTTAGE ? 1180 : scene === SCENE_LAMP ? 120 : 640;
    state.wren.targetX = state.wren.x;
    say('Wren', scene === SCENE_LAMP
      ? 'Up the winding stair, one step at a time. The lamp room smells of brass and old rain.'
      : scene === SCENE_CLIFF
        ? 'Cold air off the sea. The shed, the gull, the tower — everything I need is out here.'
        : 'Back inside, where it\'s warm. Bram hasn\'t moved. Keepers never do.');
    return { kind: 'go', scene };
  }

  /**
   * Act on a hotspot, with the selected inventory item or null. Returns an event the caller
   * turns into sound and UI: { kind: 'say' | 'take' | 'go' | 'win' | 'none', speaker, text,
   * scene, item }.
   */
  function interact(hotspot, selected) {
    state.steps += 1;
    const id = hotspot.id;
    const use = (item) => selected === item;

    // Travel hotspots always work.
    if (hotspot.go) return travel(hotspot.go);

    switch (id) {
      case 'bram': {
        const firstTalk = !state.talked;
        state.talked = true;
        // The first talk is the introduction (stage 0); after that Bram answers with the line
        // for whatever Wren has done since — he remembers.
        say('Bram', firstTalk ? bramLine(0) : bramLine(stage()));
        return { kind: 'say', speaker: 'Bram', text: state.dialogue.text };
      }
      case 'coat': {
        if (use('key') || use('bread') || use('oil') || use('flint')) {
          say('Wren', 'Nothing in the coat needs that.');
          return { kind: 'say', speaker: 'Wren', text: state.dialogue.text };
        }
        if (!state.talked) {
          say('Wren', narration('coat-locked', state));
          return { kind: 'say', speaker: 'Wren', text: state.dialogue.text, denied: true };
        }
        if (state.keyTaken) {
          say('Wren', 'The coat is empty now, except for the smell of pipe smoke and sea salt.');
          return { kind: 'say', speaker: 'Wren', text: state.dialogue.text };
        }
        state.keyTaken = true;
        take('key');
        say('Wren', 'The brass winding key — heavy, warm from Bram\u2019s pocket. The shed on the cliff, next.');
        return { kind: 'take', item: 'key' };
      }
      case 'bread': {
        if (has('bread')) {
          say('Wren', 'Still warm. Bram bakes better than any keeper has a right to.');
          return { kind: 'say', speaker: 'Wren', text: state.dialogue.text };
        }
        take('bread');
        state.breadTaken = true;
        say('Wren', 'Warm bread, straight from the morning bake. The gull on the cliff will want this.');
        return { kind: 'take', item: 'bread' };
      }
      case 'shed': {
        if (state.oilTaken) {
          say('Wren', 'The shed stands open and empty now. Just cobwebs and the smell of kerosene.');
          return { kind: 'say', speaker: 'Wren', text: state.dialogue.text };
        }
        if (!state.shedOpen) {
          if (use('key')) {
            state.shedOpen = true;
            say('Wren', 'The key turns with a rusty clunk. Inside: a full can of lamp oil, waiting like it knew.');
            return { kind: 'say', speaker: 'Wren', text: state.dialogue.text };
          }
          // The key must be selected in the belt and used on the shed: merely carrying it
          // does not open the door. The line says so, so nobody is left guessing.
          say('Wren', state.keyTaken
            ? 'The shed door is swollen shut and locked. The brass key should open it — select it in the belt, then click the shed.'
            : narration('shed-locked', state));
          return { kind: 'say', speaker: 'Wren', text: state.dialogue.text, denied: true };
        }
        state.oilTaken = true;
        take('oil');
        say('Wren', 'Lamp oil — a full can. One piece of the puzzle done. Now the flint, and the gull guarding it.');
        return { kind: 'take', item: 'oil' };
      }
      case 'gull': {
        if (state.gullFed) {
          say('Wren', 'The gull is gone, off scolding the wind somewhere down the cliff. Good riddance, and thank you.');
          return { kind: 'say', speaker: 'Wren', text: state.dialogue.text };
        }
        if (use('bread')) {
          state.gullFed = true;
          state.inventory = state.inventory.filter((item) => item !== 'bread');
          state.selected = null;
          say('Wren', narration('gull-fed', state));
          return { kind: 'take', item: 'bread' };
        }
        say('The gull', 'Kree! Kree! (Translation, roughly: mine. All mine. Bring tribute or go away.)');
        return { kind: 'say', speaker: 'The gull', text: state.dialogue.text };
      }
      case 'nest': {
        if (!state.gullFed) {
          say('Wren', narration('nest-gull', state));
          return { kind: 'say', speaker: 'Wren', text: state.dialogue.text, denied: true };
        }
        if (state.flintTaken) {
          say('Wren', 'The nest is empty now — just twigs, a feather, and a view worth the climb.');
          return { kind: 'say', speaker: 'Wren', text: state.dialogue.text };
        }
        state.flintTaken = true;
        take('flint');
        say('Wren', 'There it is — the sea flint, grey and sharp. Oil and flint. Up to the lamp room.');
        return { kind: 'take', item: 'flint' };
      }
      case 'lamp': {
        if (state.lampLit) {
          say('Wren', 'The lamp turns slow and bright, throwing its beam over the water. Gull Rock is awake.');
          return { kind: 'say', speaker: 'Wren', text: state.dialogue.text };
        }
        if (!state.lampOiled) {
          if (use('oil')) {
            state.lampOiled = true;
            state.inventory = state.inventory.filter((item) => item !== 'oil');
            state.selected = null;
            say('Wren', narration('lamp-oiled', state));
            return { kind: 'take', item: 'oil' };
          }
          say('Wren', narration('lamp-dry', state));
          return { kind: 'say', speaker: 'Wren', text: state.dialogue.text, denied: true };
        }
        if (use('flint')) {
          state.lampLit = true;
          state.won = true;
          say('Bram', bramLine(6));
          return { kind: 'win' };
        }
        say('Wren', narration('lamp-oiled', state));
        return { kind: 'say', speaker: 'Wren', text: state.dialogue.text };
      }
      case 'window-cottage':
      case 'stove':
      case 'rug':
      case 'sea':
      case 'sign':
      case 'crank':
      case 'logbook':
      case 'window-lamp': {
        say('Wren', narration(id, state));
        return { kind: 'say', speaker: 'Wren', text: state.dialogue.text };
      }
      default: {
        say('Wren', 'Nothing here answers back.');
        return { kind: 'say', speaker: 'Wren', text: state.dialogue.text };
      }
    }
  }

  function reset() {
    const fresh = createWorld();
    for (const key of Object.keys(state)) delete state[key];
    Object.assign(state, fresh.state);
    state.startedAt = Date.now();
  }

  /**
   * The label and verb a hotspot shows right now: finished business reads as finished, so a
   * screenshot never says "Take the key" about a key already held.
   */
  function hotspotLabel(hotspot) {
    switch (hotspot.id) {
      case 'coat': return state.keyTaken
        ? { label: "Bram's coat (empty)", verb: 'Look' }
        : { label: hotspot.label, verb: hotspot.verb };
      case 'bread': return state.breadTaken
        ? { label: 'The table (bread taken)', verb: 'Look' }
        : { label: hotspot.label, verb: hotspot.verb };
      case 'shed': return state.shedOpen
        ? { label: state.oilTaken ? 'The shed (empty)' : 'The shed (open)', verb: state.oilTaken ? 'Look' : 'Take' }
        : { label: hotspot.label, verb: hotspot.verb };
      case 'gull': return state.gullFed
        ? { label: 'The gull (flown off)', verb: 'Look' }
        : { label: hotspot.label, verb: hotspot.verb };
      case 'nest': return state.flintTaken
        ? { label: "The gull's nest (empty)", verb: 'Look' }
        : { label: hotspot.label, verb: hotspot.verb };
      case 'lamp': return state.lampLit
        ? { label: 'The great lamp (lit)', verb: 'Look' }
        : state.lampOiled
          ? { label: 'The great lamp (oiled)', verb: 'Use' }
          : { label: hotspot.label, verb: hotspot.verb };
      default: return { label: hotspot.label, verb: hotspot.verb };
    }
  }

  return { state, stage, objective, has, take, say, travel, interact, hotspotLabel, reset };
}
