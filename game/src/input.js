// Lullock — the hand: drag the ring around the sleeping moon, or nudge it
// with the arrow keys. Dragging never spins the ring: the hand only asks,
// and the dial answers at its own capped, eased pace.

export const ACTION_CONFIRM = 1;
export const ACTION_MUTE = 2;

export function createRingInput(canvas, dial, audio) {
  let dragging = false;
  let lastPointerAngle = 0;
  let actions = 0;
  let keyHeld = 0;

  function centre() {
    const rect = canvas.getBoundingClientRect();
    return { x: rect.width / 2, y: rect.height / 2 };
  }

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const centrePoint = centre();
    return Math.atan2(event.clientY - rect.top - centrePoint.y, event.clientX - rect.left - centrePoint.x);
  }

  function shortestDelta(from, to) {
    let delta = (to - from) % (Math.PI * 2);
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta <= -Math.PI) delta += Math.PI * 2;
    return delta;
  }

  canvas.addEventListener('pointerdown', (event) => {
    audio.unlock();
    dragging = true;
    lastPointerAngle = pointerAngle(event);
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const angle = pointerAngle(event);
    dial.turnBy(shortestDelta(lastPointerAngle, angle));
    lastPointerAngle = angle;
  });

  function endDrag() {
    dragging = false;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      keyHeld = event.key === 'ArrowLeft' ? -1 : 1;
      audio.unlock();
      event.preventDefault();
    } else if (event.key === ' ' || event.key === 'Enter') {
      actions |= ACTION_CONFIRM;
      audio.unlock();
      event.preventDefault();
    } else if (event.key === 'm' || event.key === 'M') {
      actions |= ACTION_MUTE;
    }
  });
  window.addEventListener('keyup', (event) => {
    if ((event.key === 'ArrowLeft' && keyHeld === -1) || (event.key === 'ArrowRight' && keyHeld === 1)) keyHeld = 0;
  });

  /** The slow nudge the held arrow key asks for this frame, in radians. */
  function keyDelta(dt) {
    return keyHeld * 0.5 * dt;
  }

  function takeActions() {
    const taken = actions;
    actions = 0;
    return taken;
  }

  return { keyDelta, takeActions };
}
