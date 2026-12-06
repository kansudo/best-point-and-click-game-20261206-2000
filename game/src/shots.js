// The screenshot scenes behind ?shot=start|play|lamp|end. Each one sets a real, reachable game
// state — inventory, flags, scene and dialogue — then the main loop paints it, so the frame is
// what a short game really looks like and the same name always gives the same frame.
import { bramLine, narration } from './dialogue.js';

function stageState(world, setup) {
  world.reset();
  setup(world.state);
}

/** Set `world` to the named scene and return the dialogue to show over it. */
export function stageShot(name, world) {
  const { state } = world;
  if (name === 'play') {
    stageState(world, (s) => {
      s.scene = 'cliff';
      s.talked = true;
      s.keyTaken = true;
      s.breadTaken = true;
      s.shedOpen = true;
      s.oilTaken = true;
      s.inventory = ['key', 'oil', 'bread'];
      s.steps = 6;
      s.wren.x = 320;
      s.wren.targetX = 320;
      s.dialogue = { speaker: 'Wren', text: 'The gull watches me from the nest, guarding something grey and sharp. It likes bread — and I have bread.' };
    });
  } else if (name === 'lamp') {
    stageState(world, (s) => {
      s.scene = 'lamp';
      s.talked = true;
      s.keyTaken = true;
      s.breadTaken = true;
      s.shedOpen = true;
      s.oilTaken = true;
      s.gullFed = true;
      s.flintTaken = true;
      s.lampOiled = true;
      // The oil is spent once the lamp is oiled, so the belt shows the key and the flint —
      // the two objects the next move needs.
      s.inventory = ['key', 'flint'];
      s.steps = 9;
      s.wren.x = 470;
      s.wren.targetX = 470;
      s.dialogue = { speaker: 'Wren', text: narration('lamp-oiled', s) };
    });
  } else if (name === 'end') {
    stageState(world, (s) => {
      s.scene = 'lamp';
      s.talked = true;
      s.keyTaken = true;
      s.breadTaken = true;
      s.shedOpen = true;
      s.oilTaken = true;
      s.gullFed = true;
      s.flintTaken = true;
      s.lampOiled = true;
      s.lampLit = true;
      s.won = true;
      s.steps = 14;
      s.inventory = ['key', 'flint'];
      s.wren.x = 470;
      s.wren.targetX = 470;
      s.dialogue = { speaker: 'Bram', text: bramLine(6) };
    });
  } else {
    // start: the cottage just after the first talk, key in hand, bread on the table taken.
    // Bram's line is the one for the stage Wren is actually in — he already handed over
    // the key, so he points at the shed, not at his coat.
    stageState(world, (s) => {
      s.scene = 'cottage';
      s.talked = true;
      s.keyTaken = true;
      s.breadTaken = true;
      s.inventory = ['bread', 'key'];
      s.steps = 3;
      s.wren.x = 330;
      s.wren.targetX = 330;
      s.dialogue = { speaker: 'Bram', text: bramLine(2) };
    });
  }
  return state.dialogue;
}
