// Keyboard and pointer input. Held keys walk Wren; one-shot presses (confirm, pause, scene
// keys) are queued as bit flags and taken once by the loop, so a press between two frames is
// never lost and never counted twice. Pointer moves report logical coordinates for hover.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_RESTART = 4;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const RESTART = new Set(['KeyR']);
const CYCLE = new Set(['Tab']);

export function createInput(target, hooks) {
  let left = false;
  let right = false;
  let actions = 0;

  window.addEventListener('keydown', (event) => {
    if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (RESTART.has(event.code)) {
      if (!event.repeat) actions |= ACTION_RESTART;
    } else if (CYCLE.has(event.code)) {
      event.preventDefault();
      hooks.onCycle(event.shiftKey ? -1 : 1);
      return;
    } else if (event.code === 'Digit1' || event.code === 'Digit2' || event.code === 'Digit3') {
      hooks.onSceneKey(Number(event.code.slice(-1)) - 1);
      return;
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
  });
  // A key released while the tab is hidden never sends keyup: let go of everything on blur.
  window.addEventListener('blur', () => {
    left = false;
    right = false;
  });

  target.addEventListener('pointermove', (event) => {
    hooks.onMove(event.clientX, event.clientY);
  });
  target.addEventListener('pointerdown', (event) => {
    hooks.onDown(event.clientX, event.clientY, event.button);
  });
  target.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    hooks.onRightClick();
  });

  return {
    /** -1 for left, 1 for right, 0 for neither or both. */
    direction() {
      return (right ? 1 : 0) - (left ? 1 : 0);
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
