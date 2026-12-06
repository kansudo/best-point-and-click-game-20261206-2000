// Drawing only: every background and character, painted in code — no image files, no network.
// Each scene painter takes the canvas context and the world state, so the same code draws the
// cottage, the cliff and the lamp room in every state the story reaches.
import { FIELD, PALETTE } from './config.js';

function gradient(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function stars(ctx, random, count, top) {
  ctx.fillStyle = '#cfe0ee';
  for (let i = 0; i < count; i += 1) {
    const x = random() * FIELD.width;
    const y = random() * top;
    const r = 0.6 + random() * 1.4;
    ctx.globalAlpha = 0.35 + random() * 0.6;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function moon(ctx, x, y, r) {
  const glow = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 3.2);
  glow.addColorStop(0, 'rgba(240, 230, 190, 0.35)');
  glow.addColorStop(1, 'rgba(240, 230, 190, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
  circle(ctx, x, y, r, '#f0e6be');
  circle(ctx, x - r * 0.3, y - r * 0.2, r * 0.16, '#ddd2a4');
  circle(ctx, x + r * 0.25, y + r * 0.3, r * 0.12, '#ddd2a4');
}

function seaBand(ctx, y, h) {
  gradient(ctx, 0, y, FIELD.width, h, [[0, '#1c4258'], [1, '#0d1b2a']]);
  ctx.strokeStyle = 'rgba(180, 210, 230, 0.25)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row += 1) {
    const yy = y + 18 + row * 26;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 40) {
      const wave = Math.sin((x + row * 90) / 55) * 4;
      if (x === 0) ctx.moveTo(x, yy + wave);
      else ctx.lineTo(x, yy + wave);
    }
    ctx.stroke();
  }
}

/** Wren, the new keeper: yellow oilskin, red scarf, dark bun — readable by silhouette. */
export function drawWren(ctx, x, groundY, dir, walkPhase, walking) {
  const bob = walking ? Math.sin(walkPhase * 10) * 3 : 0;
  const legSwing = walking ? Math.sin(walkPhase * 10) * 8 : 0;
  ctx.save();
  ctx.translate(x, groundY + bob);
  ctx.scale(dir, 1);
  // Legs and boots.
  ctx.strokeStyle = '#2e2a24';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -52);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(6, -52);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();
  // Oilskin coat: a wide trapezoid, the silhouette that reads at a glance.
  ctx.fillStyle = PALETTE.oilskin;
  ctx.beginPath();
  ctx.moveTo(-26, -58);
  ctx.lineTo(26, -58);
  ctx.lineTo(34, 6);
  ctx.lineTo(-34, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.amberDeep;
  ctx.fillRect(-34, 2, 68, 5);
  // Red scarf, fluttering behind.
  ctx.fillStyle = PALETTE.scarf;
  ctx.beginPath();
  ctx.moveTo(-8, -96);
  ctx.quadraticCurveTo(-38, -88, -44, -70);
  ctx.quadraticCurveTo(-26, -72, -14, -82);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-14, -98, 28, 9);
  // Head, hair bun, face.
  circle(ctx, 0, -112, 17, PALETTE.skin);
  ctx.fillStyle = PALETTE.hair;
  ctx.beginPath();
  ctx.arc(0, -116, 17, Math.PI, Math.PI * 2);
  ctx.fill();
  circle(ctx, -14, -128, 8, PALETTE.hair);
  ctx.fillStyle = '#1c2733';
  circle(ctx, 6, -112, 2.2, '#1c2733');
  ctx.restore();
}

/** Bram, the old keeper, seated in his chair by the stove. */
export function drawBram(ctx, x, groundY) {
  // Armchair.
  ctx.fillStyle = '#5a3d28';
  ctx.fillRect(x - 62, groundY - 118, 124, 118);
  ctx.fillStyle = '#6b4e33';
  ctx.fillRect(x - 62, groundY - 118, 124, 26);
  ctx.fillRect(x - 62, groundY - 60, 18, 60);
  ctx.fillRect(x + 44, groundY - 60, 18, 60);
  // Body in a blue keeper's coat.
  ctx.fillStyle = PALETTE.bramCoat;
  ctx.beginPath();
  ctx.moveTo(x - 34, groundY - 96);
  ctx.lineTo(x + 34, groundY - 96);
  ctx.lineTo(x + 40, groundY - 8);
  ctx.lineTo(x - 40, groundY - 8);
  ctx.closePath();
  ctx.fill();
  // Grey beard, cap, face.
  circle(ctx, x, groundY - 128, 20, PALETTE.skin);
  ctx.fillStyle = PALETTE.beard;
  ctx.beginPath();
  ctx.moveTo(x - 18, groundY - 122);
  ctx.quadraticCurveTo(x, groundY - 92, x + 18, groundY - 122);
  ctx.quadraticCurveTo(x, groundY - 108, x - 18, groundY - 122);
  ctx.fill();
  ctx.fillStyle = '#2e3a2e';
  ctx.beginPath();
  ctx.arc(x, groundY - 140, 20, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 22, groundY - 142, 44, 6);
  ctx.fillStyle = '#1c2733';
  circle(ctx, x - 7, groundY - 130, 2.2, '#1c2733');
  circle(ctx, x + 7, groundY - 130, 2.2, '#1c2733');
}

/** The gull on the cliff: white, grey-winged, orange-beaked, unimpressed. */
export function drawGull(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = PALETTE.gull;
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b9c4c9';
  ctx.beginPath();
  ctx.ellipse(-8, -12, 26, 10, -0.4, 0, Math.PI * 2);
  ctx.fill();
  circle(ctx, 28, -18, 13, PALETTE.gull);
  ctx.fillStyle = '#e8862e';
  ctx.beginPath();
  ctx.moveTo(38, -20);
  ctx.lineTo(52, -15);
  ctx.lineTo(38, -12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c2733';
  circle(ctx, 30, -20, 2.4, '#1c2733');
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-6, 18);
  ctx.lineTo(-6, 30);
  ctx.moveTo(8, 18);
  ctx.lineTo(8, 30);
  ctx.stroke();
  ctx.restore();
}

function cottageInterior(ctx, state, random) {
  gradient(ctx, 0, 0, FIELD.width, 560, [[0, '#54432c'], [1, '#332619']]);
  // Plaster wall with timber beams.
  rect(ctx, 0, 0, FIELD.width, 560, 'rgba(203, 185, 143, 0.26)');
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 0, FIELD.width, 18);
  ctx.fillRect(0, 300, FIELD.width, 14);
  ctx.fillRect(320, 0, 16, 560);
  ctx.fillRect(640, 0, 16, 560);
  ctx.fillRect(940, 0, 16, 560);
  // Wood floor.
  gradient(ctx, 0, 560, FIELD.width, 160, [[0, '#4a3423'], [1, '#2c1e12']]);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 2;
  for (let y = 580; y < 720; y += 34) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(FIELD.width, y);
    ctx.stroke();
  }
  // Window: moon and sea beyond.
  ctx.fillStyle = '#0d1b2a';
  ctx.fillRect(970, 140, 190, 170);
  ctx.fillStyle = '#16324a';
  ctx.fillRect(980, 150, 170, 150);
  moon(ctx, 1090, 200, 22);
  ctx.fillStyle = 'rgba(240, 230, 190, 0.16)';
  ctx.fillRect(980, 262, 170, 38);
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 10;
  ctx.strokeRect(970, 140, 190, 170);
  ctx.beginPath();
  ctx.moveTo(1065, 140);
  ctx.lineTo(1065, 310);
  ctx.moveTo(970, 225);
  ctx.lineTo(1160, 225);
  ctx.stroke();
  // Stove with a low fire and its warm glow.
  const stoveGlow = ctx.createRadialGradient(115, 480, 10, 115, 480, 150);
  stoveGlow.addColorStop(0, 'rgba(242, 178, 62, 0.22)');
  stoveGlow.addColorStop(1, 'rgba(242, 178, 62, 0)');
  ctx.fillStyle = stoveGlow;
  ctx.fillRect(-35, 330, 300, 300);
  ctx.fillStyle = '#33333a';
  ctx.fillRect(55, 430, 120, 140);
  ctx.fillStyle = '#45454e';
  ctx.fillRect(70, 445, 90, 60);
  const flame = 0.7 + Math.sin(Date.now() / 300) * 0.15;
  ctx.fillStyle = `rgba(242, 178, 62, ${flame})`;
  ctx.beginPath();
  ctx.moveTo(82, 502);
  ctx.quadraticCurveTo(92, 458, 115, 466);
  ctx.quadraticCurveTo(132, 458, 138, 502);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff8a3c';
  ctx.beginPath();
  ctx.moveTo(98, 502);
  ctx.quadraticCurveTo(106, 478, 115, 482);
  ctx.quadraticCurveTo(124, 478, 126, 502);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#33333a';
  ctx.fillRect(105, 380, 20, 50);
  // Braided rug.
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.ellipse(690, 568, 130, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a8673c';
  ctx.beginPath();
  ctx.ellipse(690, 568, 96, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.ellipse(690, 568, 58, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Table with the bread.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(745, 470, 130, 14);
  ctx.fillRect(758, 484, 12, 90);
  ctx.fillRect(850, 484, 12, 90);
  ctx.fillStyle = '#c98f4a';
  ctx.beginPath();
  ctx.ellipse(810, 462, 34, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a8673c';
  ctx.beginPath();
  ctx.ellipse(810, 456, 30, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Coat on its hook by the door.
  ctx.fillStyle = PALETTE.bramCoat;
  ctx.beginPath();
  ctx.moveTo(530, 350);
  ctx.lineTo(610, 350);
  ctx.lineTo(618, 470);
  ctx.lineTo(522, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c455e';
  ctx.fillRect(560, 350, 10, 120);
  if (!state.keyTaken) {
    ctx.fillStyle = PALETTE.amber;
    circle(ctx, 606, 428, 5, PALETTE.amber);
  }
  // Door to the cliff.
  ctx.fillStyle = '#33241a';
  ctx.fillRect(1150, 290, 95, 270);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(1162, 302, 71, 246);
  ctx.fillStyle = PALETTE.amber;
  circle(ctx, 1222, 430, 6, PALETTE.amber);
  // A framed seascape and a hanging lantern, so the wall has a focal point of its own.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(700, 170, 150, 110);
  ctx.fillStyle = '#16324a';
  ctx.fillRect(710, 180, 130, 90);
  ctx.fillStyle = '#2a5a74';
  ctx.fillRect(710, 228, 130, 42);
  ctx.fillStyle = '#c8bfa8';
  ctx.beginPath();
  ctx.moveTo(760, 228);
  ctx.lineTo(768, 196);
  ctx.lineTo(776, 196);
  ctx.lineTo(784, 228);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.amber;
  circle(ctx, 736, 214, 3, PALETTE.amber);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(850, 18);
  ctx.lineTo(850, 62);
  ctx.stroke();
  const lanternGlow = ctx.createRadialGradient(850, 92, 4, 850, 92, 90);
  lanternGlow.addColorStop(0, 'rgba(242, 178, 62, 0.28)');
  lanternGlow.addColorStop(1, 'rgba(242, 178, 62, 0)');
  ctx.fillStyle = lanternGlow;
  ctx.fillRect(760, 2, 180, 180);
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(836, 62, 28, 46);
  ctx.fillStyle = PALETTE.flame;
  ctx.beginPath();
  ctx.moveTo(850, 70);
  ctx.quadraticCurveTo(858, 86, 850, 100);
  ctx.quadraticCurveTo(842, 86, 850, 70);
  ctx.fill();
  // Warm lamp glow over the table.
  const glow = ctx.createRadialGradient(810, 300, 10, 810, 300, 260);
  glow.addColorStop(0, 'rgba(242, 178, 62, 0.10)');
  glow.addColorStop(1, 'rgba(242, 178, 62, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(550, 40, 520, 520);
}

function cliffPath(ctx, state, random) {
  gradient(ctx, 0, 0, FIELD.width, 420, [[0, '#081120'], [1, '#0d1b2a']]);
  stars(ctx, random, 70, 200);
  moon(ctx, 1080, 90, 30);
  seaBand(ctx, 100, 130);
  // Distant ship, waiting for a light.
  ctx.fillStyle = '#0a1420';
  ctx.fillRect(300, 168, 60, 14);
  ctx.fillRect(326, 150, 6, 20);
  ctx.fillStyle = 'rgba(242, 178, 62, 0.5)';
  circle(ctx, 308, 176, 2, 'rgba(242, 178, 62, 0.8)');
  // A far headland, so the horizon is a place and not an empty band.
  ctx.fillStyle = '#16241f';
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.quadraticCurveTo(180, 290, 380, 330);
  ctx.quadraticCurveTo(560, 364, 760, 332);
  ctx.quadraticCurveTo(1000, 300, 1280, 340);
  ctx.lineTo(1280, 430);
  ctx.lineTo(0, 430);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(242, 178, 62, 0.35)';
  circle(ctx, 700, 322, 2, 'rgba(242, 178, 62, 0.6)');
  circle(ctx, 712, 326, 1.6, 'rgba(242, 178, 62, 0.6)');
  // Cliff ground.
  gradient(ctx, 0, 420, FIELD.width, 300, [[0, '#3a4a3a'], [1, '#20291f']]);
  ctx.fillStyle = '#2c3a2c';
  ctx.beginPath();
  ctx.moveTo(0, 420);
  ctx.quadraticCurveTo(300, 400, 640, 424);
  ctx.quadraticCurveTo(980, 446, 1280, 418);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  // The lighthouse tower, lamp dark for now.
  ctx.fillStyle = '#c8bfa8';
  ctx.beginPath();
  ctx.moveTo(1100, 560);
  ctx.lineTo(1120, 120);
  ctx.lineTo(1210, 120);
  ctx.lineTo(1230, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a89a7c';
  ctx.fillRect(1100, 560, 130, 14);
  ctx.fillRect(1112, 120, 106, 12);
  ctx.fillStyle = '#2b3f58';
  ctx.fillRect(1114, 84, 102, 40);
  ctx.fillStyle = state.lampLit ? PALETTE.flame : '#1c2733';
  ctx.fillRect(1126, 92, 78, 24);
  ctx.fillStyle = '#5a3d28';
  ctx.beginPath();
  ctx.moveTo(1108, 84);
  ctx.lineTo(1222, 84);
  ctx.lineTo(1196, 58);
  ctx.lineTo(1134, 58);
  ctx.closePath();
  ctx.fill();
  if (state.lampLit) {
    const beam = ctx.createLinearGradient(1114, 104, 500, 104);
    beam.addColorStop(0, 'rgba(255, 217, 122, 0.5)');
    beam.addColorStop(1, 'rgba(255, 217, 122, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(1114, 92);
    ctx.lineTo(500, 40);
    ctx.lineTo(500, 170);
    ctx.lineTo(1114, 116);
    ctx.closePath();
    ctx.fill();
  }
  // The shed.
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(110, 330, 210, 240);
  ctx.fillStyle = '#5d4329';
  ctx.beginPath();
  ctx.moveTo(96, 336);
  ctx.lineTo(215, 280);
  ctx.lineTo(334, 336);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = state.shedOpen ? '#0d1b2a' : '#33241a';
  ctx.fillRect(180, 400, 70, 170);
  ctx.strokeStyle = '#2c1e12';
  ctx.lineWidth = 4;
  ctx.strokeRect(180, 400, 70, 170);
  if (!state.shedOpen) {
    ctx.fillStyle = PALETTE.amber;
    circle(ctx, 240, 486, 6, PALETTE.amber);
  } else if (!state.oilTaken) {
    ctx.fillStyle = '#8a6a3a';
    ctx.fillRect(196, 520, 38, 44);
    ctx.fillStyle = '#c98f4a';
    ctx.fillRect(206, 506, 18, 16);
  }
  // Signpost.
  ctx.fillStyle = '#5d4329';
  ctx.fillRect(580, 380, 12, 190);
  ctx.fillRect(540, 392, 92, 26);
  ctx.fillRect(540, 424, 92, 26);
  ctx.fillStyle = '#d9c9a3';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('COTTAGE', 586, 410);
  ctx.fillText('LAMP ROOM', 586, 442);
  // The gull's nest.
  ctx.strokeStyle = '#6b4e33';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(950, 500, 80, 18, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(950, 494, 62, 12, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (!state.gullFed) {
    drawGull(ctx, 940, 462);
  }
  if (!state.flintTaken) {
    ctx.fillStyle = '#8a8f96';
    ctx.beginPath();
    ctx.moveTo(990, 496);
    ctx.lineTo(1012, 482);
    ctx.lineTo(1018, 498);
    ctx.closePath();
    ctx.fill();
  }
  // Path stones back to the cottage.
  ctx.fillStyle = '#5a6a5a';
  for (const [sx, sy, sr] of [[520, 600, 16], [580, 612, 14], [640, 600, 16], [700, 614, 14]]) {
    ctx.beginPath();
    ctx.ellipse(sx, sy, sr, sr * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function lampRoom(ctx, state, random) {
  const lit = state.lampLit;
  const dawn = state.won;
  gradient(ctx, 0, 0, FIELD.width, 720, dawn
    ? [[0, '#e8a34c'], [0.5, '#7a5a6a'], [1, '#2b3f58']]
    : [[0, '#0d1b2a'], [1, '#081120']]);
  if (!dawn) stars(ctx, random, 40, 160);
  // Round walls and floor.
  ctx.fillStyle = '#1c2733';
  ctx.fillRect(0, 0, FIELD.width, 720);
  ctx.fillStyle = '#24344a';
  ctx.beginPath();
  ctx.ellipse(640, 330, 620, 300, 0, 0, Math.PI * 2);
  ctx.fill();
  gradient(ctx, 0, 560, FIELD.width, 160, [[0, '#3a2f22'], [1, '#241c13']]);
  // Lamp-room window: sea and, at dawn, the sun.
  ctx.fillStyle = dawn ? '#f2b23e' : '#0d1b2a';
  ctx.fillRect(990, 110, 200, 190);
  if (dawn) {
    circle(ctx, 1090, 250, 34, '#ffd97a');
    ctx.fillStyle = '#e8862e';
    ctx.fillRect(990, 262, 200, 38);
  } else {
    ctx.fillStyle = '#16324a';
    ctx.fillRect(1000, 120, 180, 170);
    moon(ctx, 1060, 160, 18);
  }
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 10;
  ctx.strokeRect(990, 110, 200, 190);
  ctx.beginPath();
  ctx.moveTo(1090, 110);
  ctx.lineTo(1090, 300);
  ctx.stroke();
  // The great lamp: brass base, glass, burner — the focal point of the whole game.
  ctx.fillStyle = '#6b4e33';
  ctx.fillRect(600, 380, 80, 60);
  // Its stand, down to the floor.
  ctx.fillStyle = '#5d4329';
  ctx.fillRect(622, 440, 36, 122);
  ctx.fillStyle = '#6b4e33';
  ctx.fillRect(596, 556, 88, 10);
  ctx.fillStyle = '#8a6a3a';
  ctx.beginPath();
  ctx.moveTo(580, 380);
  ctx.lineTo(700, 380);
  ctx.lineTo(680, 330);
  ctx.lineTo(600, 330);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(200, 220, 235, 0.28)';
  ctx.beginPath();
  ctx.moveTo(600, 330);
  ctx.lineTo(680, 330);
  ctx.lineTo(664, 150);
  ctx.lineTo(616, 150);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = '#5a3d28';
  ctx.fillRect(612, 130, 56, 24);
  if (lit) {
    const glow = ctx.createRadialGradient(640, 240, 10, 640, 240, 340);
    glow.addColorStop(0, 'rgba(255, 217, 122, 0.85)');
    glow.addColorStop(0.4, 'rgba(242, 178, 62, 0.35)');
    glow.addColorStop(1, 'rgba(242, 178, 62, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(300, -100, 680, 680);
    ctx.fillStyle = PALETTE.flame;
    ctx.beginPath();
    ctx.moveTo(640, 180);
    ctx.quadraticCurveTo(668, 230, 640, 300);
    ctx.quadraticCurveTo(612, 230, 640, 180);
    ctx.fill();
    // Beam out of the lamp-room window.
    ctx.fillStyle = 'rgba(255, 217, 122, 0.35)';
    ctx.beginPath();
    ctx.moveTo(1090, 150);
    ctx.lineTo(1280, 110);
    ctx.lineTo(1280, 260);
    ctx.lineTo(1090, 250);
    ctx.closePath();
    ctx.fill();
  } else if (state.lampOiled) {
    // Oiled but unlit: a faint amber promise inside the glass.
    const sheen = ctx.createRadialGradient(640, 240, 10, 640, 240, 120);
    sheen.addColorStop(0, 'rgba(242, 178, 62, 0.30)');
    sheen.addColorStop(1, 'rgba(242, 178, 62, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(560, 130, 160, 220);
    ctx.fillStyle = '#2b2118';
    ctx.fillRect(628, 300, 24, 30);
  } else {
    ctx.fillStyle = '#2b2118';
    ctx.fillRect(628, 300, 24, 30);
  }
  // Winding crank.
  ctx.fillStyle = '#8a6a3a';
  circle(ctx, 895, 455, 34, '#8a6a3a');
  circle(ctx, 895, 455, 12, '#5a3d28');
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(895, 455);
  ctx.lineTo(940, 420);
  ctx.stroke();
  ctx.fillStyle = '#6b4e33';
  ctx.fillRect(880, 490, 30, 90);
  // Keeper's logbook on its table.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(170, 480, 150, 14);
  ctx.fillRect(182, 494, 12, 90);
  ctx.fillRect(296, 494, 12, 90);
  ctx.fillStyle = PALETTE.parchment;
  ctx.save();
  ctx.translate(245, 470);
  ctx.rotate(-0.06);
  ctx.fillRect(-52, -22, 104, 44);
  ctx.strokeStyle = '#5a4a33';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-44, -10 + i * 10);
    ctx.lineTo(44, -10 + i * 10);
    ctx.stroke();
  }
  ctx.restore();
  // Stairs down.
  ctx.fillStyle = '#33241a';
  for (let i = 0; i < 5; i += 1) {
    ctx.fillRect(50 + i * 4, 560 - i * 26, 110 - i * 4, 26);
  }
}

/** Paint the current scene. `random` is a seeded function so stars never jump between frames. */
export function paintScene(ctx, state, random) {
  ctx.save();
  ctx.fillStyle = PALETTE.backdrop;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  if (state.scene === 'cottage') cottageInterior(ctx, state, random);
  else if (state.scene === 'cliff') cliffPath(ctx, state, random);
  else lampRoom(ctx, state, random);
  ctx.restore();
}
