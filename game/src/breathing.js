// Lullock — the closing breath: three slow breaths, four seconds in and six
// out, then goodnight. The circle swells as the player breathes in and
// settles as they breathe out; the words change with it.

import { BREATH } from './config.js';

export function createBreathingCue() {
  const cycleSeconds = BREATH.inhaleSeconds + BREATH.exhaleSeconds;
  const totalSeconds = cycleSeconds * BREATH.breaths;
  let elapsed = 0;

  function reset() {
    elapsed = 0;
  }

  /** Advance the cue; returns true once the last breath has finished. */
  function step(dt) {
    elapsed += dt;
    return elapsed >= totalSeconds;
  }

  function view() {
    const breathIndex = Math.min(BREATH.breaths, Math.floor(elapsed / cycleSeconds) + 1);
    const inCycle = elapsed % cycleSeconds;
    const inhaling = inCycle < BREATH.inhaleSeconds;
    const progress = inhaling ? inCycle / BREATH.inhaleSeconds : (inCycle - BREATH.inhaleSeconds) / BREATH.exhaleSeconds;
    // Ease in and out so the circle never jumps at the turn of the breath.
    const eased = inhaling ? progress * progress * (3 - 2 * progress) : 1 - progress * progress * (3 - 2 * progress);
    const radius = 0.42 + 0.45 * eased;
    const label = inhaling ? 'breathe in…' : 'breathe out…';
    return {
      radius,
      label,
      breathIndex,
      breaths: BREATH.breaths,
      done: elapsed >= totalSeconds,
    };
  }

  return { reset, step, view };
}
