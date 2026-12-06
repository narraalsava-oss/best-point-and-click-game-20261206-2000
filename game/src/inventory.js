// The inventory strip: what Wren carries, drawn as icons in the bottom strip.
// Items are plain ids; this file owns adding, removing, selecting and drawing.

export const ITEM_KEY = 'brass-key';
export const ITEM_OIL = 'oil-can';
export const ITEM_HAMMER = 'chime-hammer';

export const ITEM_NAMES = {
  [ITEM_KEY]: 'Brass Key',
  [ITEM_OIL]: 'Oil Can',
  [ITEM_HAMMER]: 'Chime Hammer',
};

/** Create an empty inventory. */
export function createInventory() {
  return { items: [], selected: null };
}

export function hasItem(inventory, item) {
  return inventory.items.includes(item);
}

export function addItem(inventory, item) {
  if (!inventory.items.includes(item)) inventory.items.push(item);
}

export function removeItem(inventory, item) {
  inventory.items = inventory.items.filter((entry) => entry !== item);
  if (inventory.selected === item) inventory.selected = null;
}

export function toggleSelect(inventory, item) {
  inventory.selected = inventory.selected === item ? null : item;
}

/** Draw one item's icon (brass key, oil can or chime hammer) centred at (x, y). */
export function drawItemIcon(ctx, item, x, y, size) {
  const s = size / 40;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#2a1a0c';
  if (item === ITEM_KEY) {
    ctx.fillStyle = '#f2c94c';
    ctx.strokeStyle = '#8a6420';
    ctx.beginPath();
    ctx.arc(-6, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-6, 0, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#2a1a0c';
    ctx.fill();
    ctx.fillStyle = '#f2c94c';
    ctx.fillRect(1, -2.5, 16, 5);
    ctx.fillRect(11, 2.5, 3, 6);
    ctx.fillRect(15, 2.5, 3, 4);
  } else if (item === ITEM_OIL) {
    ctx.fillStyle = '#b8b0a4';
    ctx.strokeStyle = '#5a5248';
    ctx.beginPath();
    ctx.roundRect(-12, -6, 24, 18, 4);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(6, -6);
    ctx.lineTo(16, -14);
    ctx.lineTo(19, -11);
    ctx.lineTo(10, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8a6420';
    ctx.fillRect(-4, -12, 8, 6);
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(0, 3, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (item === ITEM_HAMMER) {
    ctx.fillStyle = '#8a5a30';
    ctx.fillRect(-2.5, -2, 5, 22);
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.roundRect(-13, -14, 26, 14, 5);
    ctx.fill();
    ctx.strokeStyle = '#8a6420';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(11, -7, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#8a6420';
    ctx.fill();
  }
  ctx.restore();
}
