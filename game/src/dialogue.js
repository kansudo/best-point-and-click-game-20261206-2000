// Every line of writing in the game: Bram's memory, the narration, and the ending. Bram's
// lines change with the story stage, so he remembers what Wren has already done.

/** Bram's line for a story stage (0 before the first talk, 6 after the lamp is lit). */
export function bramLine(stage) {
  switch (stage) {
    case 0:
      return 'You\'re late, Wren. The lamp\'s dark and the ships are out there. It needs oil, a flint, and the brass winding key.';
    case 1:
      return 'The key? In my coat, by the door. Take it — my knees won\'t carry me up those stairs anymore.';
    case 2:
      return 'Key\'s yours now. The oil\'s in the shed on the cliff path. The door sticks — the key opens it.';
    case 3:
      return 'Oil, good. Now the flint — the gull\'s sitting on the nest again, bold as brass. It likes bread.';
    case 4:
      return 'Flint and oil. Up to the lamp room, then. Strike it true, and mind the wick.';
    case 5:
      return '(from below) Is it lit yet? The sea\'s waiting, Wren.';
    default:
      return 'There she is. The light is back, Wren. Gull Rock remembers its keeper.';
  }
}

/** What the game says when Wren looks at, reads or tries something. */
export function narration(id, state) {
  switch (id) {
    case 'window-cottage':
      return 'Beyond the glass the sea is black and patient. Somewhere out there, a ship is waiting for a light that isn\'t there.';
    case 'stove':
      return 'The stove ticks as it cools. Bram keeps it low — "A keeper saves the coal for the lamp," he always says.';
    case 'rug':
      return 'A braided rug, worn thin where forty years of keepers have crossed to the door.';
    case 'sea':
      return 'The sea rolls in, grey on black. No lights on the water tonight. Not yet.';
    case 'sign':
      return 'The signpost reads: COTTAGE — LAMP ROOM — CLIFF EDGE. Someone has carved a small gull beside LAMP ROOM.';
    case 'crank':
      return 'The winding crank. Bram wound it every dusk for forty years, until his hands gave out. The key turns it now.';
    case 'logbook':
      return 'The keeper\'s logbook, open at tonight\'s page: "Lamp dark. Oil low. Flint gone to the gull. Wren takes the watch."';
    case 'window-lamp':
      return 'From up here the whole coast is a dark map, waiting to be drawn in light.';
    case 'coat-locked':
      return 'Bram\'s coat hangs by the door, heavy with pockets. Best ask him before taking what\'s his.';
    case 'shed-locked':
      return 'The shed door is swollen shut and locked. It needs the brass key.';
    case 'nest-gull':
      return 'The gull glares down from the nest, wings half spread over something grey and sharp. It is not moving for anyone.';
    case 'lamp-dry':
      return 'The great lamp stands dark, its wick dry as old rope. Oil first — a spark now would only smoke.';
    case 'lamp-oiled':
      return 'The lamp gleams, freshly oiled, the wick dark and ready. One strike of flint and Gull Rock wakes up.';
    case 'gull-fed':
      return 'The gull snatches the bread and flaps off down the cliff, scolding the wind. The nest is yours now.';
    default:
      return '';
  }
}

/** The ending, shown when the lamp is lit. */
export function endingLines(state) {
  return {
    speaker: 'Bram',
    text: `There she is. The light is back, Wren. Gull Rock remembers its keeper. — Finished in ${state.steps} moves.`,
  };
}
