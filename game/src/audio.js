// Lullock — the sound: a low drone that quiets as the room darkens, and a
// soft chime when a phase settles home. Pure WebAudio, no audio files.
// Nothing plays until the first touch or key, and the mute key is always M.

import { QUIET_STEPS } from './config.js';

export function createLullabyAudio() {
  let context = null;
  let master = null;
  let muted = false;
  let level = 1;

  function unlock() {
    if (context) {
      if (context.state === 'suspended') context.resume().catch(() => {});
      return;
    }
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      context = new AudioContextClass();
      master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      filter.connect(master);
      // Two low sines a fifth apart, breathing almost imperceptibly.
      const droneA = context.createOscillator();
      droneA.type = 'sine';
      droneA.frequency.value = 98;
      const droneB = context.createOscillator();
      droneB.type = 'sine';
      droneB.frequency.value = 146.83;
      const gainA = context.createGain();
      gainA.gain.value = 0.5;
      const gainB = context.createGain();
      gainB.gain.value = 0.32;
      const sway = context.createOscillator();
      sway.type = 'sine';
      sway.frequency.value = 0.07;
      const swayGain = context.createGain();
      swayGain.gain.value = 0.12;
      sway.connect(swayGain);
      swayGain.connect(gainA.gain);
      droneA.connect(gainA);
      droneB.connect(gainB);
      gainA.connect(filter);
      gainB.connect(filter);
      droneA.start();
      droneB.start();
      sway.start();
      applyLevel();
    } catch {
      context = null;
    }
  }

  function applyLevel() {
    if (!context || !master) return;
    const target = muted ? 0 : 0.16 * level;
    master.gain.setTargetAtTime(target, context.currentTime, 1.2);
  }

  /** Follow the room: stage 0 is the opening volume, later stages quieter. */
  function setQuietStage(stage) {
    level = QUIET_STEPS[Math.max(0, Math.min(QUIET_STEPS.length - 1, stage))];
    applyLevel();
  }

  /** One soft chime, two notes a fifth apart, fading over three seconds. */
  function chime() {
    if (!context || !master || muted) return;
    try {
      const now = context.currentTime;
      [659.25, 987.77].forEach((frequency, index) => {
        const voice = context.createOscillator();
        voice.type = 'sine';
        voice.frequency.value = frequency;
        const voiceGain = context.createGain();
        voiceGain.gain.setValueAtTime(0, now + index * 0.18);
        voiceGain.gain.linearRampToValueAtTime(0.22, now + index * 0.18 + 0.03);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.18 + 3);
        voice.connect(voiceGain);
        voiceGain.connect(master);
        voice.start(now + index * 0.18);
        voice.stop(now + index * 0.18 + 3.2);
      });
    } catch {
      // A chime that cannot sound is simply skipped.
    }
  }

  function toggleMute() {
    muted = !muted;
    applyLevel();
    return muted;
  }

  function isMuted() {
    return muted;
  }

  return { unlock, setQuietStage, chime, toggleMute, isMuted };
}
