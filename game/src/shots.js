// Lullock — the screenshot scenes behind ?shot=start|play|end. Each one plays
// the real dial forward from a fresh world, so the frame is what a short
// session really looks like and the same seed always gives the same frame:
// start is the bright opening with the ring still lost, play is one stage
// settled and the room already dimmer, end is the closing breath.

import { EVENT_BREATHING, EVENT_SETTLED } from './world.js';
import { SCREEN_BREATHING, SCREEN_PLAY } from './render.js';

const STEP = 1 / 60;

/** Turn the ring toward its target at the dial's own capped pace. */
function turnToward(dial, seconds) {
  for (let index = 0; index < seconds / STEP; index += 1) {
    const distance = dial.state.stageTargets[dial.state.stage] - dial.state.angle;
    const shortest = ((distance + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    dial.turnBy(Math.max(-0.01, Math.min(0.01, shortest)));
    const events = dial.step(STEP);
    if (events & EVENT_SETTLED || events & EVENT_BREATHING) return events;
  }
  return 0;
}

/**
 * Set `dial` and `breathing` to the named scene (start, play or end; any
 * other name is start) and return the screen to draw over them.
 */
export function stageShot(name, dial, breathing) {
  dial.reset();
  breathing.reset();
  if (name !== 'play' && name !== 'end') {
    // Opening light: the ring sits a slow turn away from its first home.
    return { screen: SCREEN_PLAY, breath: breathing.view() };
  }
  // Play: settle the first stage, then turn partway toward the second.
  turnToward(dial, 30);
  if (name !== 'end') {
    dial.turnBy(0.9);
    for (let index = 0; index < 90; index += 1) dial.step(STEP);
    return { screen: SCREEN_PLAY, breath: breathing.view() };
  }
  // End: settle the rest, then breathe halfway into the first slow breath.
  turnToward(dial, 30);
  turnToward(dial, 30);
  breathing.step(2);
  return { screen: SCREEN_BREATHING, breath: breathing.view() };
}
