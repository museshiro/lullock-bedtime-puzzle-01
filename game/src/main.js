// Lullock — boot and the one loop: input is read every frame, the dial
// advances in fixed 1/60 s steps, and the renderer paints what is there.
// The session moves through four screens: title, play, breathing, goodnight.
//
// ?seed=N fixes the dial's scramble. ?shot=start|play|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.

import { STEP } from './config.js';
import { createMoonDial, EVENT_BREATHING, EVENT_SETTLED } from './world.js';
import { createBreathingCue } from './breathing.js';
import { createLullabyAudio } from './audio.js';
import { ACTION_CONFIRM, ACTION_MUTE, createRingInput } from './input.js';
import { createMoonDialRenderer, SCREEN_BREATHING, SCREEN_GOODNIGHT, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const dial = createMoonDial(seed);
const breathing = createBreathingCue();
const audio = createLullabyAudio();
const renderer = createMoonDialRenderer(canvas);

/** Keep the canvas at the window's size, so the dial always fills the room. */
function fitCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

function runShot(name) {
  const scene = stageShot(name, dial, breathing);
  let painted = 0;
  function paint() {
    renderer.draw(dial.state, scene.screen, scene.breath);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createRingInput(canvas, dial, audio);
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function beginSession() {
    dial.reset();
    breathing.reset();
    audio.unlock();
    audio.setQuietStage(0);
    screen = SCREEN_PLAY;
    announce('Playing. Drag the ring, slowly, until each phase rests at the top.');
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Drone muted.' : 'Drone on.');
    }
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_GOODNIGHT)) beginSession();
  }

  function step() {
    if (screen === SCREEN_TITLE) return;
    if (screen === SCREEN_BREATHING) {
      if (breathing.step(STEP)) {
        screen = SCREEN_GOODNIGHT;
        announce('Goodnight.');
      }
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    dial.turnBy(input.keyDelta(STEP));
    const events = dial.step(STEP);
    if (events & EVENT_SETTLED) {
      audio.chime();
      audio.setQuietStage(dial.state.stage);
      announce(`Settled. The room grows darker and quieter.`);
    } else if (events & EVENT_BREATHING) {
      audio.chime();
      audio.setQuietStage(dial.state.stage);
      breathing.reset();
      screen = SCREEN_BREATHING;
      announce('The moon is asleep. Breathe in… breathe out…');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen !== SCREEN_GOODNIGHT) {
      while (accumulator >= STEP) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(dial.state, screen, breathing.view());
  }

  // Leaving the tab quiets the drone rather than letting it play unheard.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !audio.isMuted()) audio.setQuietStage(dial.state.stage);
  });

  announce('Lullock. Press Space or click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
