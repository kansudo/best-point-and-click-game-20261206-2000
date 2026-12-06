// Drawing only: the world's state and the current scene in, pixels out. The 1280x720 playfield
// is scaled to fit the window and centred, the margin filled with the backdrop colour. Hotspots
// are marked with small amber diamonds and labels, so what can be used is always visible.
import { FIELD, FONT_SANS, GROUND, PALETTE } from './config.js';
import { createRandom } from './random.js';
import { drawBram, drawWren, paintScene } from './art.js';
import { SCENES } from './world.js';

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  let seed = 20261206;

  /** The seed behind the star pattern, so ?seed=N really does fix it. */
  function setSeed(next) {
    if (Number.isInteger(next)) seed = next;
  }

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  /** Client (CSS) pixels to logical playfield pixels: undo the letterbox transform. */
  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const ratio = canvas.width / rect.width;
    const backingX = (clientX - rect.left) * ratio;
    const backingY = (clientY - rect.top) * ratio;
    return {
      x: (backingX - view.x) / view.scale,
      y: (backingY - view.y) / view.scale,
    };
  }

  /** Logical playfield pixels to client (CSS) pixels: the way back, for the cursor label. */
  function toClient(logicalX, logicalY) {
    const rect = canvas.getBoundingClientRect();
    const ratio = canvas.width / rect.width;
    return {
      x: rect.left + (logicalX * view.scale + view.x) / ratio,
      y: rect.top + (logicalY * view.scale + view.y) / ratio,
    };
  }

  function drawHotspotMarkers(world, hoverId, focusId) {
    const { state } = world;
    const hotspots = SCENES[state.scene].hotspots;
    const pulse = 0.65 + Math.sin(Date.now() / 450) * 0.35;
    for (const hotspot of hotspots) {
      const cx = hotspot.x + hotspot.w / 2;
      const cy = hotspot.y + hotspot.h / 2;
      const active = hotspot.id === hoverId || hotspot.id === focusId;
      const shown = world.hotspotLabel(hotspot);
      // Diamond marker at the hotspot's centre.
      context.save();
      context.translate(cx, cy);
      context.rotate(Math.PI / 4);
      context.globalAlpha = active ? 1 : 0.55 + pulse * 0.3;
      context.fillStyle = PALETTE.marker;
      const s = active ? 9 : 7;
      context.fillRect(-s / 2, -s / 2, s, s);
      context.restore();
      // Label chip under the hotspot's bottom edge, clear of the thing it names.
      context.font = `${active ? 15 : 13}px ${FONT_SANS}`;
      const label = `${shown.verb} — ${shown.label}`;
      const width = context.measureText(label).width + 16;
      const lx = Math.max(4, Math.min(FIELD.width - width - 4, cx - width / 2));
      const ly = Math.min(FIELD.height - 26, hotspot.y + hotspot.h + 4);
      context.globalAlpha = active ? 0.96 : 0.82;
      context.fillStyle = active ? '#241c13' : 'rgba(16, 24, 36, 0.82)';
      context.beginPath();
      context.roundRect(lx, ly, width, 22, 5);
      context.fill();
      context.globalAlpha = 1;
      context.fillStyle = active ? PALETTE.amber : PALETTE.parchment;
      context.textAlign = 'left';
      context.textBaseline = 'middle';
      context.fillText(label, lx + 8, ly + 11);
    }
  }

  function draw(world, hoverId, focusId) {
    resize();
    const { state } = world;
    const scale = view.scale;
    context.save();
    context.setTransform(scale, 0, 0, scale, view.x, view.y);
    // A fresh seeded random each frame keeps the stars in place.
    paintScene(context, state, createRandom(seed));
    const groundY = GROUND[state.scene];
    if (state.scene === 'cottage') drawBram(context, 225, groundY);
    drawWren(context, state.wren.x, groundY, state.wren.dir, state.wren.walkPhase, state.wren.walking);
    drawHotspotMarkers(world, hoverId, focusId);
    // Vignette: darkens the edges, keeps the focal point bright.
    const vignette = context.createRadialGradient(
      FIELD.width / 2, FIELD.height / 2, FIELD.height * 0.42,
      FIELD.width / 2, FIELD.height / 2, FIELD.height * 0.85,
    );
    vignette.addColorStop(0, 'rgba(8, 17, 32, 0)');
    vignette.addColorStop(1, 'rgba(8, 17, 32, 0.45)');
    context.fillStyle = vignette;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.restore();
  }

  return { draw, toLogical, toClient, setSeed, resize };
}
