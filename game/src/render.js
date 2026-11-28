// Lullock — the painting: an indigo sky, a sleeping amber moon, and the ring
// of eight phases around it. The room darkens in smooth steps as the dial
// settles, and the closing breath is one slow circle swelling and settling.

import { FONT, FONT_UI, PALETTE, PHASES, STAGES } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATHING = 'breathing';
export const SCREEN_GOODNIGHT = 'goodnight';

const TAU = Math.PI * 2;
const TILE_STEP = TAU / PHASES.length;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hexToRgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}

function mixColor(bright, dark, t) {
  const a = hexToRgb(bright);
  const b = hexToRgb(dark);
  return `rgb(${Math.round(lerp(a[0], b[0], t))}, ${Math.round(lerp(a[1], b[1], t))}, ${Math.round(lerp(a[2], b[2], t))})`;
}

function createStars(count, seed) {
  let value = seed >>> 0;
  const stars = [];
  for (let index = 0; index < count; index += 1) {
    value = (value * 1664525 + 1013904223) >>> 0;
    const x = (value / 4294967296);
    value = (value * 1664525 + 1013904223) >>> 0;
    const y = (value / 4294967296);
    value = (value * 1664525 + 1013904223) >>> 0;
    const radius = 0.6 + (value / 4294967296) * 1.4;
    value = (value * 1664525 + 1013904223) >>> 0;
    const twinkle = (value / 4294967296) * TAU;
    stars.push({ x, y, radius, twinkle });
  }
  return stars;
}

export function createMoonDialRenderer(canvas) {
  const context = canvas.getContext('2d');
  const stars = createStars(110, 20261129);
  let time = 0;

  function layout() {
    const width = canvas.width;
    const height = canvas.height;
    const cx = width / 2;
    const cy = height / 2 + height * 0.02;
    const ringRadius = Math.min(width, height) * 0.335;
    return { width, height, cx, cy, ringRadius, tileRadius: ringRadius * 0.24, moonRadius: ringRadius * 0.44 };
  }

  function drawSky(dim, width, height) {
    const gradient = context.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, mixColor(PALETTE.skyTop, PALETTE.nightTop, dim));
    gradient.addColorStop(1, mixColor(PALETTE.skyBottom, PALETTE.nightBottom, dim));
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);
  }

  function drawStars(dim, width, height) {
    for (const star of stars) {
      const alpha = (0.25 + 0.55 * dim) * (0.7 + 0.3 * Math.sin(time * 0.6 + star.twinkle));
      context.globalAlpha = Math.max(0.08, Math.min(0.9, alpha));
      context.fillStyle = PALETTE.star;
      context.beginPath();
      context.arc(star.x * width, star.y * height, star.radius, 0, TAU);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function drawSleepingMoon(cx, cy, radius, dim) {
    const glow = context.createRadialGradient(cx, cy, radius * 0.4, cx, cy, radius * 2.1);
    glow.addColorStop(0, 'rgba(246, 193, 119, 0.20)');
    glow.addColorStop(1, 'rgba(246, 193, 119, 0)');
    context.fillStyle = glow;
    context.beginPath();
    context.arc(cx, cy, radius * 2.1, 0, TAU);
    context.fill();
    context.fillStyle = PALETTE.moon;
    context.globalAlpha = 1 - dim * 0.35;
    context.beginPath();
    context.arc(cx, cy, radius, 0, TAU);
    context.fill();
    context.globalAlpha = 1;
    // Closed eyes: two soft downward curves, and one slow breath of a smile.
    context.strokeStyle = '#8a6a3f';
    context.lineWidth = Math.max(2, radius * 0.045);
    context.lineCap = 'round';
    for (const side of [-1, 1]) {
      const eyeX = cx + side * radius * 0.36;
      const eyeY = cy - radius * 0.08;
      context.beginPath();
      context.arc(eyeX, eyeY - radius * 0.08, radius * 0.16, Math.PI * 0.15, Math.PI * 0.85);
      context.stroke();
    }
    context.beginPath();
    context.arc(cx, cy + radius * 0.32, radius * 0.14, Math.PI * 0.2, Math.PI * 0.8);
    context.stroke();
  }

  /** One phase tile: a dark disc with the lit part growing from the right while waxing, the left while waning. */
  function drawPhaseTile(x, y, radius, phase, index, dim) {
    const waxing = index < 4;
    context.save();
    context.beginPath();
    context.arc(x, y, radius, 0, TAU);
    context.clip();
    context.fillStyle = PALETTE.tile;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    const lit = phase.lit;
    if (lit > 0) {
      const shift = (1 - lit) * radius * (waxing ? 1 : -1);
      context.fillStyle = PALETTE.tileLit;
      context.globalAlpha = 0.92 - dim * 0.25;
      context.beginPath();
      context.arc(x + shift, y, radius, 0, TAU);
      context.fill();
      context.globalAlpha = 1;
    }
    context.restore();
    context.strokeStyle = PALETTE.tileEdge;
    context.globalAlpha = 0.8 - dim * 0.2;
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(x, y, radius, 0, TAU);
    context.stroke();
    context.globalAlpha = 1;
  }

  function drawRing(state, screen, layoutValues) {
    const { cx, cy, ringRadius, tileRadius } = layoutValues;
    context.strokeStyle = PALETTE.ring;
    context.globalAlpha = 0.35;
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(cx, cy, ringRadius, 0, TAU);
    context.stroke();
    context.globalAlpha = 1;
    // The top marker: a small crescent the named phase must rest under.
    const markerY = cy - ringRadius - tileRadius - 14;
    context.fillStyle = PALETTE.marker;
    context.beginPath();
    context.arc(cx, markerY, 9, 0, TAU);
    context.fill();
    context.fillStyle = mixColor(PALETTE.skyTop, PALETTE.nightTop, state.dim);
    context.beginPath();
    context.arc(cx + 4, markerY - 2, 8, 0, TAU);
    context.fill();

    for (let index = 0; index < PHASES.length; index += 1) {
      const angle = state.angle + index * TILE_STEP - Math.PI / 2;
      const x = cx + Math.cos(angle) * ringRadius;
      const y = cy + Math.sin(angle) * ringRadius;
      drawPhaseTile(x, y, tileRadius, PHASES[index], index, state.dim);
    }

    // The phase names, small and low-contrast, outside the ring — except the
    // ones at the very top and bottom, where the marker and the hint live.
    context.fillStyle = PALETTE.muted;
    context.font = `13px ${FONT_UI}`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    for (let index = 0; index < PHASES.length; index += 1) {
      const angle = state.angle + index * TILE_STEP - Math.PI / 2;
      const placed = ((angle + Math.PI) % TAU + TAU) % TAU - Math.PI;
      if (Math.abs(placed + Math.PI / 2) < 0.6 || Math.abs(placed - Math.PI / 2) < 0.9) continue;
      const x = cx + Math.cos(angle) * (ringRadius + tileRadius + 10);
      const y = cy + Math.sin(angle) * (ringRadius + tileRadius + 10);
      // Side names read outward from the ring, so they never touch a tile.
      context.textAlign = Math.cos(angle) > 0.3 ? 'left' : Math.cos(angle) < -0.3 ? 'right' : 'center';
      context.globalAlpha = 0.75 - state.dim * 0.25;
      context.fillText(PHASES[index].name, x, y);
    }
    context.textAlign = 'center';
    context.globalAlpha = 1;
    void screen;
  }

  function drawStageDots(state) {
    // Top-left, clear of the dial and its names: three dots, one per stage.
    const dotY = 30;
    const dotGap = 24;
    const startX = 30;
    for (let index = 0; index < STAGES.length; index += 1) {
      context.beginPath();
      context.arc(startX + index * dotGap, dotY, 5, 0, TAU);
      if (state.settled[index]) {
        context.fillStyle = PALETTE.marker;
        context.fill();
      } else {
        context.strokeStyle = PALETTE.muted;
        context.lineWidth = 1.5;
        context.stroke();
      }
    }
  }

  function drawHint(state, width, height) {
    if (state.breathing) return;
    const stage = STAGES[Math.min(state.stage, STAGES.length - 1)];
    context.fillStyle = PALETTE.text;
    context.globalAlpha = 0.92 - state.dim * 0.2;
    context.font = `italic 20px ${FONT}`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(stage.hint, width / 2, height - 52);
    context.fillStyle = PALETTE.muted;
    context.font = `13px ${FONT_UI}`;
    context.fillText('drag the ring · arrow keys nudge it · M mutes the drone', width / 2, height - 24);
    context.globalAlpha = 1;
  }

  function drawTitle(width, height) {
    context.fillStyle = 'rgba(5, 6, 15, 0.45)';
    context.fillRect(0, 0, width, height);
    context.fillStyle = PALETTE.text;
    context.font = `64px ${FONT}`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText('Lullock', width / 2, height * 0.2);
    context.fillStyle = PALETTE.muted;
    context.font = `italic 22px ${FONT}`;
    context.fillText('a bedtime puzzle that dims you to sleep', width / 2, height * 0.2 + 44);
    context.fillStyle = PALETTE.text;
    context.font = `18px ${FONT_UI}`;
    context.fillText('Drag the ring, slowly. Settle each phase, then breathe.', width / 2, height - 88);
    context.fillStyle = PALETTE.marker;
    context.font = `16px ${FONT_UI}`;
    context.fillText('click or press Space to begin', width / 2, height - 56);
  }

  function drawBreathing(breath, width, height, dim) {
    const cx = width / 2;
    const cy = height / 2;
    const maxRadius = Math.min(width, height) * 0.3;
    const glow = context.createRadialGradient(cx, cy, 0, cx, cy, maxRadius * 1.4);
    glow.addColorStop(0, 'rgba(201, 212, 255, 0.14)');
    glow.addColorStop(1, 'rgba(201, 212, 255, 0)');
    context.fillStyle = glow;
    context.beginPath();
    context.arc(cx, cy, maxRadius * 1.4, 0, TAU);
    context.fill();
    context.strokeStyle = PALETTE.breath;
    context.globalAlpha = 0.85 - dim * 0.2;
    context.lineWidth = 2;
    context.beginPath();
    context.arc(cx, cy, breath.radius * maxRadius, 0, TAU);
    context.stroke();
    context.globalAlpha = 1;
    context.fillStyle = PALETTE.text;
    context.font = `italic 28px ${FONT}`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(breath.label, cx, cy);
    context.fillStyle = PALETTE.muted;
    context.font = `15px ${FONT_UI}`;
    context.fillText(`breath ${breath.breathIndex} of ${breath.breaths}`, cx, cy + 56);
    context.fillText('the moon is asleep now — follow the circle', cx, height - 40);
  }

  function drawGoodnight(width, height) {
    context.fillStyle = PALETTE.text;
    context.font = `italic 52px ${FONT}`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText('Goodnight.', width / 2, height / 2 - 10);
    context.fillStyle = PALETTE.muted;
    context.font = `18px ${FONT_UI}`;
    context.fillText('sleep well — the dial will be here tomorrow', width / 2, height / 2 + 44);
  }

  function draw(state, screen, breath) {
    time += 1 / 60;
    const values = layout();
    drawSky(state.dim, values.width, values.height);
    drawStars(state.dim, values.width, values.height);
    if (screen === SCREEN_BREATHING) {
      drawBreathing(breath, values.width, values.height, state.dim);
      return;
    }
    if (screen === SCREEN_GOODNIGHT) {
      drawSleepingMoon(values.cx, values.cy, values.moonRadius * 0.8, state.dim);
      drawGoodnight(values.width, values.height);
      return;
    }
    drawSleepingMoon(values.cx, values.cy, values.moonRadius, state.dim);
    drawRing(state, screen, values);
    drawStageDots(state);
    // The title screen carries its own instructions; the hint would pile
    // onto them, so it only shows once the session has begun.
    if (screen !== SCREEN_TITLE) drawHint(state, values.width, values.height);
    if (screen === SCREEN_TITLE) drawTitle(values.width, values.height);
  }

  return { draw };
}
