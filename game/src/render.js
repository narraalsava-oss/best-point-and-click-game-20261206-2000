// The renderer: paints the whole game onto the canvas — painted scenes, Wren
// and Bram by silhouette, hotspot markers, tooltip, dialogue bar, inventory
// strip, title, pause and win overlays, and the custom context cursor.

import { FIELD, FONT, FONT_UI, PALETTE, WREN } from './config.js';
import { CURSOR_LOOK, CURSOR_TALK, CURSOR_USE, CURSOR_WALK, cursorForHotspot, drawCursor } from './cursor.js';
import { ITEM_NAMES, drawItemIcon } from './inventory.js';
import { paintBelfry, paintWorkshop } from './scenes.js';
import { SCREEN_PAUSED, SCREEN_TITLE, SCREEN_WIN } from './world.js';

const INVENTORY_SLOTS = 5;
const SLOT_SIZE = 60;
const STRIP_Y = 812;

/** Create a renderer bound to `canvas`. Call resize() when the window changes. */
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    offsetX = (canvas.width - FIELD.width * scale) / 2;
    offsetY = (canvas.height - FIELD.height * scale) / 2;
  }

  /** Draw the whole game for `world`'s state. `hotspots` is the current scene's
   *  list; `hovered` is the hotspot under the mouse. */
  function draw(state, hotspots, hovered, mouse) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0a0603';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);

    if (state.scene === 'workshop') paintWorkshop(ctx, state.random, state.flags, state.time);
    else paintBelfry(ctx, state.random, state.flags, state.time);

    drawHotspotMarkers(ctx, hotspots, hovered, state.time);
    if (state.scene === 'workshop') drawBram(ctx, state);
    drawWren(ctx, state);

    drawTooltip(ctx, hovered);
    drawDialogueBar(ctx, state);
    drawInventoryStrip(ctx, state);
    drawHintButton(ctx, state);

    if (state.screen === SCREEN_TITLE) drawTitle(ctx, state);
    else if (state.screen === SCREEN_PAUSED) drawPaused(ctx, state);
    else if (state.screen === SCREEN_WIN) drawWin(ctx, state);

    // The custom cursor, drawn last so it is always on top.
    if (mouse.inside && state.screen !== SCREEN_TITLE) {
      const kind = hovered ? cursorForHotspot(hovered) : CURSOR_WALK;
      drawCursor(ctx, kind, mouse.x, mouse.y);
    }
  }

  return { draw, resize };
}

/** Small brass sparkle markers above every usable hotspot, so the scene reads. */
function drawHotspotMarkers(ctx, spots, hovered, time) {
  for (const spot of spots) {
    const cx = spot.x + spot.w / 2;
    const cy = spot.y - 14;
    const pulse = 0.55 + Math.sin(time * 3 + spot.x) * 0.25;
    ctx.save();
    ctx.globalAlpha = spot === hovered ? 1 : pulse;
    ctx.fillStyle = PALETTE.brassLight;
    drawSparkle(ctx, cx, cy, spot === hovered ? 11 : 8);
    ctx.restore();
    if (spot === hovered) {
      ctx.save();
      ctx.strokeStyle = 'rgba(242,201,76,0.9)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8);
      ctx.restore();
    }
  }
}

/** A four-point brass sparkle. */
function drawSparkle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.closePath();
  ctx.fill();
}

/** Wren: tall pointed cap and red scarf — readable by silhouette at any size. */
function drawWren(ctx, state) {
  const wren = state.wren;
  const bob = wren.walking ? Math.abs(Math.sin(wren.walkPhase)) * 5 : Math.sin(state.time * 1.6) * 1.5;
  const x = wren.x;
  const y = wren.y - bob;
  const facing = wren.facing;
  const legSwing = wren.walking ? Math.sin(wren.walkPhase) * 14 : 0;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);

  // Legs (walking swing).
  ctx.strokeStyle = '#2a1a0c';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -58);
  ctx.lineTo(-legSwing, 0);
  ctx.moveTo(0, -58);
  ctx.lineTo(legSwing, 0);
  ctx.stroke();

  // Coat.
  ctx.fillStyle = PALETTE.wrenCoat;
  ctx.beginPath();
  ctx.moveTo(-20, -58);
  ctx.lineTo(20, -58);
  ctx.lineTo(26, -6);
  ctx.lineTo(-26, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#244f83';
  ctx.fillRect(-20, -58, 40, 8);

  // Arms.
  ctx.strokeStyle = PALETTE.wrenCoat;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-16, -52);
  ctx.lineTo(-26, -22 + (wren.walking ? Math.sin(wren.walkPhase) * 6 : 0));
  ctx.moveTo(16, -52);
  ctx.lineTo(26, -22 - (wren.walking ? Math.sin(wren.walkPhase) * 6 : 0));
  ctx.stroke();

  // Head.
  ctx.fillStyle = PALETTE.wrenSkin;
  ctx.beginPath();
  ctx.arc(2, -78, 15, 0, Math.PI * 2);
  ctx.fill();
  // Tall pointed cap, tipped forward, with a brass bell.
  ctx.fillStyle = PALETTE.wrenCap;
  ctx.beginPath();
  ctx.moveTo(-13, -84);
  ctx.quadraticCurveTo(-6, -128, 14, -118);
  ctx.quadraticCurveTo(22, -112, 16, -104);
  ctx.quadraticCurveTo(4, -92, -13, -84);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath();
  ctx.arc(17, -108, 4, 0, Math.PI * 2);
  ctx.fill();
  // Red scarf, fluttering.
  ctx.fillStyle = PALETTE.wrenScarf;
  ctx.fillRect(-14, -66, 30, 9);
  const flutter = Math.sin(state.time * 4) * 4;
  ctx.beginPath();
  ctx.moveTo(-12, -62);
  ctx.quadraticCurveTo(-26, -56 + flutter, -34, -48 + flutter);
  ctx.lineTo(-28, -44 + flutter);
  ctx.quadraticCurveTo(-18, -52, -10, -58);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/** Master Bram: hunched, white-bearded, brown coat, leaning on his cane. */
function drawBram(ctx, state) {
  const x = state.bram.x;
  const y = state.bram.y;
  const breathe = Math.sin(state.time * 1.2) * 1.5;
  ctx.save();
  ctx.translate(x, y - breathe);

  // Cane.
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(34, -96);
  ctx.lineTo(38, 0);
  ctx.stroke();

  // Hunched coat.
  ctx.fillStyle = PALETTE.bramCoat;
  ctx.beginPath();
  ctx.moveTo(-24, -70);
  ctx.quadraticCurveTo(-30, -20, -26, -4);
  ctx.lineTo(24, -4);
  ctx.quadraticCurveTo(28, -40, 18, -72);
  ctx.closePath();
  ctx.fill();
  // Apron front.
  ctx.fillStyle = '#7a5a3a';
  ctx.fillRect(-14, -58, 28, 52);

  // Head and white beard.
  ctx.fillStyle = PALETTE.bramSkin;
  ctx.beginPath();
  ctx.arc(0, -88, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.bramBeard;
  ctx.beginPath();
  ctx.moveTo(-14, -84);
  ctx.quadraticCurveTo(-16, -52, 0, -46);
  ctx.quadraticCurveTo(16, -52, 14, -84);
  ctx.quadraticCurveTo(0, -76, -14, -84);
  ctx.closePath();
  ctx.fill();
  // Bald head with a fringe of white hair, and round spectacles.
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.arc(-13, -92, 5, 0, Math.PI * 2);
  ctx.arc(13, -92, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2a1a0c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-6, -90, 5, 0, Math.PI * 2);
  ctx.arc(7, -90, 5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

/** The tooltip bar at the top: the hovered hotspot's name and verb. */
function drawTooltip(ctx, hovered) {
  if (!hovered) return;
  const verb = hovered.kind === 'npc' ? 'Talk to' : hovered.kind === 'look' ? 'Look at' : 'Use';
  const text = `${verb} ${hovered.label}`;
  ctx.save();
  ctx.font = '600 20px ' + FONT_UI;
  const width = ctx.measureText(text).width + 36;
  ctx.fillStyle = 'rgba(18,10,4,0.88)';
  ctx.beginPath();
  ctx.roundRect((FIELD.width - width) / 2, 14, width, 36, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, FIELD.width / 2, 33);
  ctx.restore();
}

/** The dialogue bar above the inventory strip: speaker, line, and a hint button. */
function drawDialogueBar(ctx, state) {
  const barY = 740;
  ctx.fillStyle = PALETTE.dialogueBg;
  ctx.fillRect(0, barY, FIELD.width, 72);
  ctx.fillStyle = PALETTE.dialogueLine;
  ctx.fillRect(0, barY, FIELD.width, 2);
  const line = state.dialogue[0];
  if (line) {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    if (line.speaker) {
      ctx.font = '700 19px ' + FONT_UI;
      ctx.fillStyle = PALETTE.brassLight;
      ctx.fillText(line.speaker, 28, barY + 28);
    }
    ctx.font = 'italic 20px ' + FONT;
    ctx.fillStyle = PALETTE.text;
    wrapText(ctx, line.text, line.speaker ? 190 : 28, barY + 27, FIELD.width - 380, 24);
    if (state.dialogue.length > 1) {
      ctx.font = '16px ' + FONT_UI;
      ctx.fillStyle = PALETTE.muted;
      ctx.textAlign = 'right';
      ctx.fillText('click to continue ▸', FIELD.width - 170, barY + 58);
    }
  } else {
    ctx.font = 'italic 19px ' + FONT;
    ctx.fillStyle = PALETTE.muted;
    ctx.textAlign = 'left';
    ctx.fillText('Click a hotspot to walk over and use it. Press H for a hint from Master Bram.', 28, barY + 40);
  }
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let lineY = y;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, x, lineY);
      line = word;
      lineY += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, lineY);
}

/** The inventory strip: slots with icons, names, and the selected highlight. */
function drawInventoryStrip(ctx, state) {
  ctx.fillStyle = PALETTE.inventoryBg;
  ctx.fillRect(0, STRIP_Y, FIELD.width, FIELD.height - STRIP_Y);
  ctx.fillStyle = PALETTE.dialogueLine;
  ctx.fillRect(0, STRIP_Y, FIELD.width, 2);
  ctx.font = '700 15px ' + FONT_UI;
  ctx.fillStyle = PALETTE.muted;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('INVENTORY', 28, STRIP_Y + 28);
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('Click an item, then a hotspot, to use it.', 28, STRIP_Y + 56);

  const startX = 300;
  for (let i = 0; i < INVENTORY_SLOTS; i += 1) {
    const x = startX + i * 84;
    const y = STRIP_Y + 4;
    const item = state.inventory.items[i];
    ctx.fillStyle = PALETTE.inventorySlot;
    ctx.beginPath();
    ctx.roundRect(x, y, SLOT_SIZE, SLOT_SIZE, 8);
    ctx.fill();
    ctx.strokeStyle = state.inventory.selected === item ? PALETTE.brassLight : '#4a3418';
    ctx.lineWidth = state.inventory.selected === item ? 3 : 1.5;
    ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, x + SLOT_SIZE / 2, y + SLOT_SIZE / 2 - 2, 36);
      ctx.font = '600 13px ' + FONT_UI;
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = 'center';
      ctx.fillText(ITEM_NAMES[item], x + SLOT_SIZE / 2, y + SLOT_SIZE + 11);
    }
  }
  // The clock: how close midnight is.
  const minutesLeft = state.flags.gearOiled ? Math.max(0, 13 - Math.floor(state.playSeconds / 4)) : 13;
  ctx.font = '700 16px ' + FONT_UI;
  ctx.fillStyle = state.flags.chimeRung ? PALETTE.lightGold : PALETTE.text;
  ctx.textAlign = 'right';
  ctx.fillText(state.flags.chimeRung ? 'MIDNIGHT — THE CHIME RINGS!' : `until midnight: ${minutesLeft} min`, FIELD.width - 28, STRIP_Y + 30);
  ctx.font = '15px ' + FONT_UI;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('H hint · M mute · Esc menu', FIELD.width - 28, STRIP_Y + 56);
}

/** The Hint button, bottom right of the dialogue bar. */
function drawHintButton(ctx, state) {
  ctx.save();
  ctx.font = '700 17px ' + FONT_UI;
  const label = 'Hint (H)';
  const width = ctx.measureText(label).width + 28;
  const x = FIELD.width - width - 20;
  const y = 748;
  ctx.fillStyle = '#3a2a10';
  ctx.beginPath();
  ctx.roundRect(x, y, width, 34, 17);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + width / 2, y + 18);
  ctx.restore();
}

/** The title screen: name, story, and the barrier shown first. */
function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(8,5,2,0.82)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = '700 64px ' + FONT;
  ctx.fillText("THE CLOCKMAKER'S", FIELD.width / 2, 240);
  ctx.fillText('LAST CHIME', FIELD.width / 2, 320);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(FIELD.width / 2 - 180, 350, 360, 3);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'italic 24px ' + FONT;
  ctx.fillText('The Great Clock stopped at 11:47. The chime hammer is missing.', FIELD.width / 2, 410);
  ctx.fillText('Ring the chime before midnight — or the Festival of Lights never begins.', FIELD.width / 2, 448);
  ctx.font = '19px ' + FONT_UI;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('A point-and-click adventure · click hotspots, talk to Master Bram, solve the chain', FIELD.width / 2, 500);
  // Begin button.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.roundRect(FIELD.width / 2 - 150, 560, 300, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#1d120a';
  ctx.font = '700 26px ' + FONT_UI;
  ctx.fillText('Begin the Night', FIELD.width / 2, 600);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '16px ' + FONT_UI;
  ctx.fillText('Mouse: everything · H: hint · M: mute · Esc: menu', FIELD.width / 2, 680);
}

/** The pause overlay. */
function drawPaused(ctx, state) {
  ctx.fillStyle = 'rgba(8,5,2,0.78)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = '700 48px ' + FONT;
  ctx.fillText('Paused', FIELD.width / 2, 380);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '21px ' + FONT_UI;
  ctx.fillText('Esc or click to carry on · H for a hint · M to mute the music', FIELD.width / 2, 440);
}

/** The win overlay: the festival, lit at last. */
function drawWin(ctx, state) {
  ctx.fillStyle = 'rgba(8,5,2,0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Festival lights across the top.
  for (let i = 0; i < 24; i += 1) {
    const x = 40 + i * 52;
    const y = 90 + Math.sin(i * 1.3) * 26;
    ctx.fillStyle = ['#f2c94c', '#c0392b', '#2f6db3', '#7a9a6a'][i % 4];
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.lightGold;
  ctx.font = '700 56px ' + FONT;
  ctx.fillText('THE CHIME RINGS!', FIELD.width / 2, 300);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'italic 26px ' + FONT;
  ctx.fillText('Window by window, the Festival of Lights begins.', FIELD.width / 2, 360);
  ctx.font = '21px ' + FONT_UI;
  ctx.fillStyle = PALETTE.muted;
  const minutes = Math.floor(state.playSeconds / 60);
  const seconds = Math.floor(state.playSeconds % 60);
  ctx.fillText(`Wren rang the chime with ${minutes > 0 ? `${minutes}m ` : ''}${seconds}s to spare.`, FIELD.width / 2, 410);
  // Play again button.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.roundRect(FIELD.width / 2 - 130, 470, 260, 58, 12);
  ctx.fill();
  ctx.fillStyle = '#1d120a';
  ctx.font = '700 24px ' + FONT_UI;
  ctx.fillText('Play Again', FIELD.width / 2, 507);
}
