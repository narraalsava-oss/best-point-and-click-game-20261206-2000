// Every tuning number, colour and layout constant in one place. The playfield
// is a fixed 1280x900 logical area; the renderer scales it to the window, so no
// rule below depends on the screen size. Scene 0..740, dialogue bar 740..812,
// inventory strip 812..900.

export const FIELD = { width: 1280, height: 900, sceneHeight: 740, floorY: 692 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const WREN = {
  walkSpeed: 260,
  startX: 300,
  startY: 692,
  height: 150,
};

export const BRAM = { x: 1010, y: 692 };

export const PALETTE = {
  wallTop: '#3a2417',
  wallBottom: '#241610',
  floor: '#4a2f1c',
  floorLine: '#2e1c0f',
  brass: '#d9a441',
  brassDark: '#8a6420',
  brassLight: '#f2c94c',
  clockFace: '#f5e6c4',
  clockRim: '#7a5210',
  nightSky: '#0d1b3d',
  nightDeep: '#060d24',
  moon: '#f4ead0',
  star: '#ffe9a8',
  wood: '#6b4423',
  woodDark: '#4a2c14',
  woodLight: '#8a5a30',
  text: '#f5ead2',
  muted: '#c9b18a',
  dialogueBg: '#1d120a',
  dialogueLine: '#d9a441',
  inventoryBg: '#170e06',
  inventorySlot: '#2a1a0c',
  tooltipBg: '#120a04',
  wrenCoat: '#2f6db3',
  wrenCap: '#2f6db3',
  wrenScarf: '#c0392b',
  wrenSkin: '#f0c8a0',
  bramCoat: '#5d4037',
  bramBeard: '#e8e0d0',
  bramSkin: '#e8b98a',
  bellGold: '#e8b64c',
  lightGold: '#ffd76a',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Seconds a dialogue line stays up before it may auto-advance. */
export const DIALOGUE_HOLD = 7;

/** How far Wren stops from a hotspot's anchor before using it. */
export const USE_DISTANCE = 26;
