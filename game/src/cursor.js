// The context cursor: what the mouse says back before you click. Over a
// hotspot it is a hand (usable), an eye (look at it) or a speech bubble (talk);
// over open floor it is a walking arrow. The tooltip bar names the hotspot.

export const CURSOR_WALK = 'walk';
export const CURSOR_USE = 'use';
export const CURSOR_LOOK = 'look';
export const CURSOR_TALK = 'talk';

/** Decide the cursor kind for a hovered hotspot (or the floor). */
export function cursorForHotspot(hotspot) {
  if (!hotspot) return CURSOR_WALK;
  if (hotspot.kind === 'npc') return CURSOR_TALK;
  if (hotspot.kind === 'look') return CURSOR_LOOK;
  return CURSOR_USE;
}

/** Draw the custom cursor at (x, y) in the canvas's logical coordinates. */
export function drawCursor(ctx, kind, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#f5ead2';
  ctx.fillStyle = '#f5ead2';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 3;
  if (kind === CURSOR_USE) {
    // Open hand: palm, four fingers, thumb.
    ctx.beginPath();
    ctx.roundRect(-4, -8, 9, 16, 4);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(-10, -12, 5, 12, 2.5);
    ctx.roundRect(-4, -15, 5, 15, 2.5);
    ctx.roundRect(2, -14, 5, 14, 2.5);
    ctx.roundRect(8, -10, 5, 10, 2.5);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-4, 2);
    ctx.quadraticCurveTo(-14, 4, -12, 10);
    ctx.lineTo(-6, 12);
    ctx.closePath();
    ctx.fill();
  } else if (kind === CURSOR_LOOK) {
    // Eye: almond outline with a pupil.
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.quadraticCurveTo(0, -12, 14, 0);
    ctx.quadraticCurveTo(0, 12, -14, 0);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === CURSOR_TALK) {
    // Speech bubble with three dots.
    ctx.beginPath();
    ctx.roundRect(-13, -13, 26, 18, 6);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-6, 5);
    ctx.lineTo(-9, 13);
    ctx.lineTo(0, 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1d120a';
    for (const dx of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.arc(dx, -4, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Walking arrow: a bold pointer with a small foot.
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(10, 6);
    ctx.lineTo(4, 6);
    ctx.lineTo(4, 14);
    ctx.lineTo(-2, 14);
    ctx.lineTo(-2, 6);
    ctx.lineTo(-8, 6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
