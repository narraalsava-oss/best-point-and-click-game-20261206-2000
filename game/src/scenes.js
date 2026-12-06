// The two scenes: their hotspots and their painted backgrounds. Every pixel is
// drawn in code — warm brass and amber against a deep-blue night window, with
// the Great Clock as the workshop's focal point.

import { BRAM, FIELD, PALETTE } from './config.js';

/** Deterministic pseudo-random in [0, 1) from two small integers: star positions
 *  must not jump every frame, so they are a pure function of their index. */
function starRand(i, salt) {
  const value = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

/** Hotspots for the workshop: id, rect, anchor (where Wren walks to), kind, label. */
export function workshopHotspots(flags) {
  const spots = [
    { id: 'drawer', x: 60, y: 560, w: 210, h: 110, anchorX: 165, kind: 'use', label: 'Workbench Drawer' },
    { id: 'oilcan', x: 60, y: 300, w: 130, h: 90, anchorX: 125, kind: 'use', label: 'Oil Can' },
    { id: 'cabinet', x: 520, y: 480, w: 150, h: 190, anchorX: 595, kind: 'use', label: 'Clock Cabinet' },
    { id: 'clock', x: 560, y: 120, w: 260, h: 260, anchorX: 690, kind: 'look', label: 'The Great Clock' },
    { id: 'bram', x: BRAM.x - 55, y: 520, w: 130, h: 175, anchorX: 950, kind: 'npc', label: 'Master Bram' },
    { id: 'door', x: 1130, y: 380, w: 110, h: 300, anchorX: 1160, kind: 'use', label: 'Belfry Door' },
    { id: 'window', x: 200, y: 110, w: 190, h: 210, anchorX: 295, kind: 'look', label: 'Night Window' },
  ];
  if (flags.cabinetOpen && !flags.hammerTaken) {
    spots.push({ id: 'hammer', x: 560, y: 520, w: 70, h: 60, anchorX: 595, kind: 'use', label: 'Chime Hammer' });
  }
  if (flags.cabinetOpen) {
    spots.push({ id: 'gear', x: 620, y: 560, w: 60, h: 60, anchorX: 640, kind: 'use', label: 'Stuck Gear' });
  }
  return spots;
}

/** Hotspots for the belfry. */
export function belfryHotspots() {
  return [
    { id: 'bell', x: 480, y: 90, w: 320, h: 300, anchorX: 640, kind: 'look', label: 'The Great Bell' },
    { id: 'cord', x: 600, y: 390, w: 80, h: 260, anchorX: 640, kind: 'use', label: 'Chime Cord' },
    { id: 'belfry-window', x: 90, y: 140, w: 200, h: 240, anchorX: 190, kind: 'look', label: 'Town Below' },
    { id: 'stairs', x: 1080, y: 560, w: 160, h: 130, anchorX: 1160, kind: 'use', label: 'Stairs Down' },
  ];
}

/** The hotspot at (x, y) in `spots`, or null. */
export function hotspotAt(spots, x, y) {
  for (let i = spots.length - 1; i >= 0; i -= 1) {
    const spot = spots[i];
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
  }
  return null;
}

/** Paint the workshop: wall, night window, shelves, workbench, Great Clock, door. */
export function paintWorkshop(ctx, random, flags, time) {
  const { width } = FIELD;
  // Wall: warm plaster gradient with a soft lamp glow.
  const wall = ctx.createLinearGradient(0, 0, 0, FIELD.sceneHeight);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(1, PALETTE.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, width, FIELD.sceneHeight);
  const glow = ctx.createRadialGradient(690, 260, 40, 690, 260, 420);
  glow.addColorStop(0, 'rgba(242,201,76,0.20)');
  glow.addColorStop(1, 'rgba(242,201,76,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, FIELD.sceneHeight);

  // Wood panelling along the bottom of the wall.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 560, width, 130);
  ctx.fillStyle = PALETTE.woodLight;
  for (let x = 0; x < width; x += 90) ctx.fillRect(x, 560, 3, 130);

  paintNightWindow(ctx, 200, 110, 190, 210, random, flags);

  // Shelves with jars, books and the oil can.
  paintShelf(ctx, 60, 300, 150, flags);
  paintShelf(ctx, 60, 430, 150, flags, true);

  // Workbench with the drawer.
  paintWorkbench(ctx, 60, 560, 210, 130, flags);

  // The Great Clock: the room's focal point.
  paintGreatClock(ctx, 690, 250, 150, flags, time);

  // Clock cabinet below the clock, with the gear and hammer inside when open.
  paintCabinet(ctx, 595, 480, 150, 190, flags, time);

  // Belfry door, arched, with a small round window.
  paintDoor(ctx, 1130, 380, 110, 300, flags);

  // Gears and tools pinned to the wall.
  paintWallGears(ctx, random);

  // Floor.
  paintFloor(ctx, time);
}

/** Paint the belfry: stone arches, the great bell, the cord, festival lights. */
export function paintBelfry(ctx, random, flags, time) {
  const { width } = FIELD;
  const sky = ctx.createLinearGradient(0, 0, 0, FIELD.sceneHeight);
  sky.addColorStop(0, PALETTE.nightDeep);
  sky.addColorStop(1, '#1c2f5e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, FIELD.sceneHeight);

  // Stone columns and a top beam: the tower's bones.
  ctx.fillStyle = '#2b2f3a';
  for (const colX of [0, 320, 640, 960]) ctx.fillRect(colX, 0, 40, FIELD.sceneHeight);
  ctx.fillStyle = '#3a3f4d';
  for (const colX of [0, 320, 640, 960]) ctx.fillRect(colX + 40, 0, 8, FIELD.sceneHeight);
  ctx.fillStyle = '#23262e';
  ctx.fillRect(0, 0, width, 26);

  // Arched window over the town; festival lights glow when the chime has rung.
  paintBelfryWindow(ctx, 90, 140, 200, 240, flags, time, random);

  // The great bell, swinging gently after the chime.
  const swing = flags.chimeRung ? Math.sin(time * 2.2) * 0.16 : Math.sin(time * 0.4) * 0.02;
  paintBell(ctx, 640, 250, swing, flags, time);

  // The chime cord down to Wren's reach.
  ctx.strokeStyle = '#c9b18a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(640, 390);
  ctx.lineTo(640 + Math.sin(time * 2.2) * (flags.chimeRung ? 26 : 4), 650);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath();
  ctx.arc(640 + Math.sin(time * 2.2) * (flags.chimeRung ? 26 : 4), 656, 12, 0, Math.PI * 2);
  ctx.fill();

  // Stairs down, bottom right: a flight rising to the right, each step edged.
  for (let i = 0; i < 5; i += 1) {
    const sx = 1080 + i * 16;
    const sy = 660 - i * 18;
    ctx.fillStyle = '#4a3a28';
    ctx.fillRect(sx, sy, 160 - i * 16, 18);
    ctx.fillStyle = '#6b4a2a';
    ctx.fillRect(sx, sy, 160 - i * 16, 4);
  }
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(1080, 560, 160, 8);

  // Golden light rays after the chime.
  if (flags.chimeRung) {
    const rays = ctx.createRadialGradient(640, 260, 20, 640, 260, 560);
    rays.addColorStop(0, 'rgba(255,215,106,0.22)');
    rays.addColorStop(1, 'rgba(255,215,106,0)');
    ctx.fillStyle = rays;
    ctx.fillRect(0, 0, width, FIELD.sceneHeight);
  }

  paintFloor(ctx, time);
}

function paintNightWindow(ctx, x, y, w, h, random, flags) {
  ctx.fillStyle = '#1a1208';
  ctx.fillRect(x - 10, y - 10, w + 20, h + 20);
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, PALETTE.nightSky);
  sky.addColorStop(1, PALETTE.nightDeep);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Crescent moon: a full disc with a sky-coloured bite taken out of it.
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(x + w - 45, y + 42, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.nightSky;
  ctx.beginPath();
  ctx.arc(x + w - 56, y + 34, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.star;
  for (let i = 0; i < 26; i += 1) {
    const sx = x + 8 + starRand(i, 1) * (w - 16);
    const sy = y + 8 + starRand(i, 2) * (h - 16);
    const r = 1 + starRand(i, 3) * 1.8;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rooftops below, with one lit window once the festival begins.
  ctx.fillStyle = '#0a0f22';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + h - 46);
  ctx.lineTo(x + 60, y + h - 70);
  ctx.lineTo(x + 120, y + h - 40);
  ctx.lineTo(x + w, y + h - 58);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  if (flags.chimeRung) {
    ctx.fillStyle = PALETTE.lightGold;
    ctx.fillRect(x + 30, y + h - 58, 10, 12);
    ctx.fillRect(x + 130, y + h - 52, 10, 12);
  }
  // Window crossbars.
  ctx.fillStyle = '#1a1208';
  ctx.fillRect(x + w / 2 - 4, y, 8, h);
  ctx.fillRect(x, y + h / 2 - 4, w, 8);
}

function paintBelfryWindow(ctx, x, y, w, h, flags, time, random) {
  ctx.fillStyle = '#1a1208';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 40, w / 2 + 12, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 12, y + 40, w + 24, h - 40);
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, PALETTE.nightSky);
  sky.addColorStop(1, '#27407a');
  ctx.fillStyle = sky;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 40, w / 2, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x, y + 40, w, h - 40);
  ctx.fillStyle = PALETTE.star;
  for (let i = 0; i < 18; i += 1) {
    ctx.beginPath();
    ctx.arc(x + 10 + starRand(i, 4) * (w - 20), y + 10 + starRand(i, 5) * (h - 60), 1 + starRand(i, 6) * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Town rooftops and festival lights.
  ctx.fillStyle = '#0a0f22';
  ctx.fillRect(x, y + h - 60, w, 60);
  for (let i = 0; i < 7; i += 1) {
    ctx.fillStyle = flags.chimeRung ? PALETTE.lightGold : '#3a2f1a';
    const lx = x + 12 + i * 26;
    const ly = y + h - 46 + (i % 3) * 10;
    ctx.fillRect(lx, ly, 8, 10);
    if (flags.chimeRung) {
      ctx.fillStyle = 'rgba(255,215,106,0.35)';
      ctx.beginPath();
      ctx.arc(lx + 4, ly + 5, 12 + Math.sin(time * 3 + i) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function paintShelf(ctx, x, y, w, flags, second = false) {
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x, y, w, 10);
  // Jars and books.
  const jarColors = ['#7a9a6a', '#9a7a5a', '#6a7a9a', '#a08a4a'];
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = jarColors[(i + (second ? 2 : 0)) % jarColors.length];
    ctx.fillRect(x + 8 + i * 34, y - 34, 22, 34);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(x + 10 + i * 34, y - 32, 4, 30);
  }
  // The oil can sits on the first shelf until Wren takes it.
  if (!second && !flags.oilTaken) {
    ctx.fillStyle = '#b8b0a4';
    ctx.beginPath();
    ctx.roundRect(x + w - 42, y - 40, 34, 40, 5);
    ctx.fill();
    ctx.strokeStyle = '#5a5248';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + w - 16, y - 40);
    ctx.lineTo(x + w - 2, y - 52);
    ctx.lineTo(x + w + 2, y - 48);
    ctx.lineTo(x + w - 10, y - 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(x + w - 25, y - 20, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintWorkbench(ctx, x, y, w, h, flags) {
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 8, y, w + 16, 14);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x, y + 14, w, h - 14);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(x, y + 14, w, 5);
  // Drawer front with a brass knob.
  ctx.fillStyle = '#5d3a1c';
  ctx.fillRect(x + 14, y + 34, w - 28, 52);
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 14, y + 34, w - 28, 52);
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 60, 8, 0, Math.PI * 2);
  ctx.fill();
  // Tools scattered on top: a screwdriver, a small gear, a loupe.
  ctx.strokeStyle = '#c9b18a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 24, y - 6);
  ctx.lineTo(x + 70, y - 6);
  ctx.stroke();
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(x + 18, y - 10, 10, 8);
  paintSmallGear(ctx, x + 160, y - 12, 14, '#b8b0a4');
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + 110, y - 12, 10, 0, Math.PI * 2);
  ctx.stroke();
  // Legs.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 6, y + h, 14, 34);
  ctx.fillRect(x + w - 20, y + h, 14, 34);
}

function paintSmallGear(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  for (let i = 0; i < 8; i += 1) {
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-2.5, -r - 4, 5, 8);
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2410';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintGreatClock(ctx, cx, cy, r, flags, time) {
  // Brass rim and face.
  ctx.fillStyle = PALETTE.clockRim;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.clockFace;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  // Roman numerals as ticks.
  ctx.fillStyle = '#3a2410';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(numerals[i], cx + Math.cos(angle) * (r - 34), cy + Math.sin(angle) * (r - 34));
  }
  // Hands: stopped at 11:47 until the gear is oiled, then creeping to midnight.
  const minutes = flags.gearOiled ? 47 + Math.min(13, time * 0.6) : 47;
  const hours = 11 + minutes / 60;
  const minuteAngle = (minutes / 60) * Math.PI * 2 - Math.PI / 2;
  const hourAngle = ((hours % 12) / 12) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#2a1a0c';
  ctx.lineCap = 'round';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourAngle) * (r - 62), cy + Math.sin(hourAngle) * (r - 62));
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minuteAngle) * (r - 28), cy + Math.sin(minuteAngle) * (r - 28));
  ctx.stroke();
  // A ticking second hand once the clock runs.
  if (flags.gearOiled) {
    const secondAngle = (time % 60) / 60 * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(secondAngle) * (r - 20), cy + Math.sin(secondAngle) * (r - 20));
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.fill();
  // Pendulum window below the face.
  ctx.fillStyle = '#1a1208';
  ctx.fillRect(cx - 34, cy + r + 8, 68, 60);
  if (flags.gearOiled) {
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 5;
    const swing = Math.sin(time * 2.4) * 0.35;
    ctx.beginPath();
    ctx.moveTo(cx, cy + r + 10);
    ctx.lineTo(cx + Math.sin(swing) * 44, cy + r + 58);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(cx + Math.sin(swing) * 44, cy + r + 58, 12, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#5a4a30';
    ctx.beginPath();
    ctx.arc(cx, cy + r + 52, 12, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintCabinet(ctx, x, y, w, h, flags, time) {
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 6, y - 8, w + 12, 14);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  if (!flags.cabinetOpen) {
    // Closed doors with a brass keyhole.
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 6);
    ctx.lineTo(x + w / 2, y + h - 6);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassLight;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a1a0c';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Open: dark interior, the stuck (or turning) gear and the hammer hook.
    ctx.fillStyle = '#120a04';
    ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
    const gearAngle = flags.gearOiled ? time * 1.2 : 0;
    ctx.save();
    ctx.translate(x + 105, y + 110);
    ctx.rotate(gearAngle);
    paintSmallGear(ctx, 0, 0, 26, flags.gearOiled ? '#d9a441' : '#8a7a5a');
    ctx.restore();
    if (!flags.hammerTaken) {
      ctx.strokeStyle = '#8a5a30';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x + 38, y + 30);
      ctx.lineTo(x + 38, y + 90);
      ctx.stroke();
      ctx.fillStyle = '#c9a227';
      ctx.beginPath();
      ctx.roundRect(x + 24, y + 26, 28, 16, 5);
      ctx.fill();
    }
  }
}

function paintDoor(ctx, x, y, w, h, flags) {
  ctx.fillStyle = '#2a1a0c';
  ctx.beginPath();
  ctx.arc(x + w / 2, y, w / 2 + 8, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 8, y, w + 16, h);
  ctx.fillStyle = flags.doorUnlocked ? '#3a2410' : PALETTE.wood;
  ctx.beginPath();
  ctx.arc(x + w / 2, y, w / 2, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#1a1208';
  ctx.lineWidth = 3;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x, y + (h / 4) * i);
    ctx.lineTo(x + w, y + (h / 4) * i);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath();
  ctx.arc(x + w - 18, y + h / 2, 7, 0, Math.PI * 2);
  ctx.fill();
  if (flags.doorUnlocked) {
    ctx.fillStyle = PALETTE.lightGold;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 60, 12, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintWallGears(ctx, random) {
  // A cluster of spare gears pinned to the wall, upper right.
  const spots = [[1060, 150, 26], [1110, 200, 18], [1020, 220, 15], [1150, 130, 14]];
  for (const [x, y, r] of spots) paintSmallGear(ctx, x, y, r, '#7a6a4a');
  // A hanging lantern by the door.
  ctx.strokeStyle = '#2a1a0c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1090, 300);
  ctx.lineTo(1090, 330);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,215,106,0.9)';
  ctx.beginPath();
  ctx.roundRect(1076, 330, 28, 38, 6);
  ctx.fill();
  ctx.strokeStyle = '#2a1a0c';
  ctx.strokeRect(1076, 330, 28, 38);
}

function paintBell(ctx, cx, cy, swing, flags, time) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(swing);
  // Hanger loop.
  ctx.strokeStyle = '#3a2a10';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, -104, 12, Math.PI, 0);
  ctx.stroke();
  // Bell body: a crown, a long curved skirt and a flared lip.
  const bell = ctx.createLinearGradient(-120, -90, 120, 130);
  bell.addColorStop(0, '#f2d06a');
  bell.addColorStop(0.5, PALETTE.bellGold);
  bell.addColorStop(1, '#8a6420');
  ctx.fillStyle = bell;
  ctx.beginPath();
  ctx.moveTo(-34, -92);
  ctx.quadraticCurveTo(-30, -60, -44, -20);
  ctx.bezierCurveTo(-62, 30, -96, 52, -112, 78);
  ctx.quadraticCurveTo(-118, 92, -108, 100);
  ctx.quadraticCurveTo(-60, 122, 0, 122);
  ctx.quadraticCurveTo(60, 122, 108, 100);
  ctx.quadraticCurveTo(118, 92, 112, 78);
  ctx.bezierCurveTo(96, 52, 62, 30, 44, -20);
  ctx.quadraticCurveTo(30, -60, 34, -92);
  ctx.quadraticCurveTo(0, -104, -34, -92);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6a4a10';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Decorative bands following the skirt's curve.
  ctx.strokeStyle = 'rgba(106,74,16,0.7)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-96, 42);
  ctx.quadraticCurveTo(0, 66, 96, 42);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-108, 82);
  ctx.quadraticCurveTo(0, 106, 108, 82);
  ctx.stroke();
  // Clapper.
  ctx.fillStyle = '#3a2a10';
  ctx.beginPath();
  ctx.arc(0, 134, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Ringing shimmer: faint arcs hugging the bell's rim.
  if (flags.chimeRung) {
    ctx.strokeStyle = 'rgba(255,215,106,0.45)';
    ctx.lineWidth = 3;
    const wobble = Math.sin(time * 5) * 5;
    ctx.beginPath();
    ctx.arc(cx - 132, cy + 40, 26 + wobble, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 132, cy + 40, 26 - wobble, Math.PI / 2, Math.PI * 1.5);
    ctx.stroke();
  }
}

function paintFloor(ctx, time) {
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, FIELD.floorY, FIELD.width, FIELD.height - FIELD.floorY);
  ctx.fillStyle = PALETTE.floorLine;
  for (let y = FIELD.floorY + 24; y < FIELD.height; y += 34) ctx.fillRect(0, y, FIELD.width, 2);
  // Dust motes drifting in the lamplight.
  ctx.fillStyle = 'rgba(242,201,76,0.35)';
  for (let i = 0; i < 14; i += 1) {
    const x = ((i * 173 + time * 6) % 1280);
    const y = FIELD.floorY + 10 + ((i * 97) % 180);
    ctx.beginPath();
    ctx.arc(x, y, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}
