// Lullock — the dial's state: three slow alignments, then the breathing cue.
// The ring holds the eight phases in their true order; each stage scrambles
// it by a fixed turn, and the player turns it back until the named phase
// rests under the top marker. Nothing here hurries: the ring turns at a
// capped speed, settles softly, and each settled stage dims the room.

import { DIM_STEPS, MAX_TURN_SPEED, PHASES, QUIET_STEPS, SNAP_TOLERANCE, STAGES, TURN_EASE } from './config.js';

export const EVENT_SETTLED = 1;
export const EVENT_BREATHING = 2;

const TAU = Math.PI * 2;
const TILE_STEP = TAU / PHASES.length;

/** A small seeded generator, so a seed always scrambles the dial the same way. */
export function createSeededRandom(seed) {
  let value = seed >>> 0;
  return function nextRandom() {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

/** The angle that puts `phaseIndex` under the top marker (tiles sit at angle + index * step - PI/2). */
export function angleForPhaseAtTop(phaseIndex) {
  return -phaseIndex * TILE_STEP;
}

/** Shortest signed distance between two angles, in (-PI, PI]. */
export function angleDistance(from, to) {
  let delta = (to - from) % TAU;
  if (delta > Math.PI) delta -= TAU;
  if (delta <= -Math.PI) delta += TAU;
  return delta;
}

export function createMoonDial(seed) {
  const random = createSeededRandom(seed);
  const state = {
    stage: 0,
    angle: 0,
    targetAngle: 0,
    velocity: 0,
    dim: 0,
    quiet: 1,
    settled: [false, false, false],
    breathing: false,
    stageTargets: [],
    stageStarts: [],
  };

  function scrambleStage(index) {
    // The next home for the named phase: the copy of its home angle nearest
    // to a point `away` radians from where the ring rests now, so the ring
    // never jumps — it simply has a slow turn ahead of it.
    const away = 0.9 + random() * 1.6;
    const direction = random() < 0.5 ? -1 : 1;
    const home = angleForPhaseAtTop(STAGES[index].keyPhase);
    const rough = state.angle + direction * away;
    const turns = Math.round((rough - home) / TAU);
    const target = home + turns * TAU;
    state.stageTargets[index] = target;
    state.stageStarts[index] = target;
  }

  function reset() {
    state.stage = 0;
    state.angle = 0;
    state.targetAngle = 0;
    state.velocity = 0;
    state.dim = DIM_STEPS[0];
    state.quiet = QUIET_STEPS[0];
    state.settled = [false, false, false];
    state.breathing = false;
    state.stageTargets = [];
    state.stageStarts = [];
    // Only the first stage is scrambled now; each later stage is scrambled
    // from wherever the ring rests when the one before it settles.
    scrambleStage(0);
  }

  /** The hand asks the ring to turn by `delta` radians (drag or arrow keys). */
  function turnBy(delta) {
    state.targetAngle += delta;
  }

  /**
   * Advance one fixed step. The ring eases toward where the hand points it,
   * never faster than MAX_TURN_SPEED, and settles with a soft snap when the
   * named phase comes home. Returns EVENT_SETTLED or EVENT_BREATHING.
   */
  function step(dt) {
    if (state.breathing) return 0;
    const wanted = angleDistance(state.angle, state.targetAngle) * TURN_EASE;
    const capped = Math.max(-MAX_TURN_SPEED, Math.min(MAX_TURN_SPEED, wanted));
    state.velocity += (capped - state.velocity) * Math.min(1, dt * 8);
    state.angle += state.velocity * dt;

    const target = state.stageTargets[state.stage];
    const distance = Math.abs(angleDistance(state.angle, target));
    if (distance < SNAP_TOLERANCE && Math.abs(state.velocity) < 0.12) {
      state.angle = target;
      state.targetAngle = target;
      state.velocity = 0;
      state.settled[state.stage] = true;
      state.stage += 1;
      state.dim = DIM_STEPS[state.stage];
      state.quiet = QUIET_STEPS[state.stage];
      if (state.stage >= STAGES.length) {
        state.breathing = true;
        return EVENT_BREATHING;
      }
      // The next stage starts from exactly where the ring rests now.
      scrambleStage(state.stage);
      return EVENT_SETTLED;
    }
    return 0;
  }

  reset();
  return { state, reset, turnBy, step };
}
