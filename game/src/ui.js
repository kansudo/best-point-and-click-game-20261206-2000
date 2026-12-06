// The DOM chrome around the canvas: the dialogue bar, the keeper's-belt inventory strip, the
// scene map, the objective line, the cursor label and the pause/win overlay. The canvas paints
// the world; this file paints the words around it.
import { ITEM_DEFS, SCENE_NAMES, SCENE_ORDER } from './world.js';

/** Small inline SVG icons for the inventory, drawn in code like everything else. */
const ICONS = {
  bread: '<svg viewBox="0 0 40 28"><ellipse cx="20" cy="17" rx="17" ry="9" fill="#c98f4a"/><ellipse cx="20" cy="13" rx="15" ry="6" fill="#e0aa62"/><path d="M10 12 q10 -6 20 0" stroke="#a8673c" stroke-width="2" fill="none"/></svg>',
  key: '<svg viewBox="0 0 40 28"><circle cx="10" cy="14" r="7" fill="none" stroke="#f2b23e" stroke-width="3"/><path d="M17 14 h18 M29 14 v6 M35 14 v6" stroke="#f2b23e" stroke-width="3" fill="none"/></svg>',
  oil: '<svg viewBox="0 0 40 28"><rect x="10" y="10" width="18" height="15" rx="2" fill="#8a6a3a"/><rect x="16" y="4" width="6" height="7" fill="#c98f4a"/><path d="M28 12 q8 -2 6 6" stroke="#c98f4a" stroke-width="3" fill="none"/></svg>',
  flint: '<svg viewBox="0 0 40 28"><path d="M6 22 L16 6 L30 10 L26 22 Z" fill="#8a8f96"/><path d="M16 6 L22 12" stroke="#d8dce0" stroke-width="2"/></svg>',
};

export function createUi(world, hooks) {
  const dialogueSpeaker = document.getElementById('dialogue-speaker');
  const dialogueText = document.getElementById('dialogue-text');
  const objective = document.getElementById('objective');
  const steps = document.getElementById('steps');
  const inventory = document.getElementById('inventory');
  const sceneButtons = document.getElementById('scenes');
  const cursorLabel = document.getElementById('cursor-label');
  const overlay = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayText = document.getElementById('overlay-text');
  const status = document.getElementById('status');

  for (const scene of SCENE_ORDER) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.scene = scene;
    button.textContent = SCENE_NAMES[scene];
    button.addEventListener('click', () => {
      world.travel(scene);
      hooks.onTravel();
      refresh();
    });
    sceneButtons.appendChild(button);
  }

  function refresh() {
    const state = world.state;
    dialogueSpeaker.textContent = state.dialogue.speaker;
    dialogueText.textContent = state.dialogue.text;
    objective.textContent = world.objective();
    steps.textContent = `${state.steps} moves`;
    status.textContent = `${state.dialogue.speaker}: ${state.dialogue.text}`;
    for (const button of sceneButtons.children) {
      button.classList.toggle('current', button.dataset.scene === state.scene);
    }
    inventory.innerHTML = '';
    for (const id of Object.keys(ITEM_DEFS)) {
      const slot = document.createElement('div');
      slot.className = 'slot';
      if (state.inventory.includes(id)) {
        slot.classList.add('filled');
        if (state.selected === id) slot.classList.add('selected');
        slot.innerHTML = `${ICONS[id]}<span class="slot-name">${ITEM_DEFS[id].name}</span>`;
        slot.title = ITEM_DEFS[id].blurb;
        slot.addEventListener('click', () => {
          state.selected = state.selected === id ? null : id;
          refresh();
        });
      } else {
        slot.classList.add('empty');
        slot.innerHTML = '<span class="slot-name empty-name">—</span>';
      }
      inventory.appendChild(slot);
    }
  }

  function showOverlay(title, text) {
    overlayTitle.textContent = title;
    overlayText.textContent = text;
    overlay.hidden = false;
  }

  function hideOverlay() {
    overlay.hidden = true;
  }

  function moveCursorLabel(clientX, clientY, text) {
    if (!text) {
      cursorLabel.hidden = true;
      return;
    }
    cursorLabel.hidden = false;
    cursorLabel.textContent = text;
    cursorLabel.style.left = `${clientX + 16}px`;
    cursorLabel.style.top = `${clientY + 14}px`;
  }

  refresh();
  return { refresh, showOverlay, hideOverlay, moveCursorLabel };
}
