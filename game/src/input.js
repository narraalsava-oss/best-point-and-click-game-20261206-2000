// Mouse and keyboard input, translated into game coordinates and one-shot
// actions. The canvas scales a fixed 1280x900 logical field to the window, so
// clicks are mapped back through the same scale the renderer uses.

export const ACTION_HINT = 1;
export const ACTION_MUTE = 2;
export const ACTION_PAUSE = 4;
export const ACTION_ADVANCE = 8;

/** Create input tracking for `canvas` (logical size `logicalWidth` x `logicalHeight`). */
export function createInput(canvas, logicalWidth, logicalHeight) {
  const mouse = { x: -100, y: -100, inside: false };
  let clickQueue = [];
  let actions = 0;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / logicalWidth, rect.height / logicalHeight);
    const offsetX = (rect.width - logicalWidth * scale) / 2;
    const offsetY = (rect.height - logicalHeight * scale) / 2;
    return {
      x: (event.clientX - rect.left - offsetX) / scale,
      y: (event.clientY - rect.top - offsetY) / scale,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const point = toLogical(event);
    mouse.x = point.x;
    mouse.y = point.y;
    mouse.inside = true;
  });
  canvas.addEventListener('mouseleave', () => {
    mouse.inside = false;
  });
  canvas.addEventListener('mousedown', (event) => {
    const point = toLogical(event);
    clickQueue.push({ x: point.x, y: point.y, button: event.button });
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === 'h') actions |= ACTION_HINT;
    else if (key === 'm') actions |= ACTION_MUTE;
    else if (key === 'escape') actions |= ACTION_PAUSE;
    else if (key === ' ' || key === 'enter') actions |= ACTION_ADVANCE;
  });

  return {
    mouse,
    /** All clicks since the last call, in logical coordinates. */
    takeClicks() {
      const clicks = clickQueue;
      clickQueue = [];
      return clicks;
    },
    /** One-shot keyboard actions since the last call. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
