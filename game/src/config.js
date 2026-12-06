// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Wren's walk speed across a scene, logical pixels per second. */
export const WALK_SPEED = 340;

/**
 * Night-sea storybook palette. One bold element carries the game: lantern amber, the colour of
 * the lamp Wren is trying to relight. Everything else stays quiet ink, sea and parchment.
 */
export const PALETTE = {
  backdrop: '#0a1420',
  wood: '#4a3423',
  woodDark: '#33241a',
  woodLight: '#6b4e33',
  parchment: '#f3e9d2',
  amber: '#f2b23e',
  amberDeep: '#d98a1f',
  flame: '#ffd97a',
  oilskin: '#e8b73a',
  scarf: '#b03a2e',
  hair: '#2e1d12',
  skin: '#e8b98f',
  bramCoat: '#3a5a7a',
  beard: '#d8d2c4',
  gull: '#eef1f2',
  marker: '#f2b23e',
};

export const FONT_SERIF = 'Georgia, "Iowan Old Style", "Times New Roman", serif';
export const FONT_SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Ground line (feet) per scene, in logical pixels. */
export const GROUND = { cottage: 592, cliff: 616, lamp: 600 };
