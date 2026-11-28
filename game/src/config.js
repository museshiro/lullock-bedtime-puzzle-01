// Lullock — every tuning number, colour and phase in one place.
// The dial is drawn from the live canvas size, so no rule below depends on
// the window: the same layout holds at 1280x720 and at 1280x480.

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** The eight moon phases around the dial, in their true order clockwise. */
export const PHASES = [
  { name: 'New Moon', lit: 0.0 },
  { name: 'Waxing Crescent', lit: 0.22 },
  { name: 'First Quarter', lit: 0.5 },
  { name: 'Waxing Gibbous', lit: 0.78 },
  { name: 'Full Moon', lit: 1.0 },
  { name: 'Waning Gibbous', lit: 0.78 },
  { name: 'Last Quarter', lit: 0.5 },
  { name: 'Waning Crescent', lit: 0.22 },
];

/** One stage per alignment: which phase must rest under the top marker. */
export const STAGES = [
  { keyPhase: 4, hint: 'Turn the ring until the Full Moon rests at the top.' },
  { keyPhase: 0, hint: 'Turn the ring until the New Moon rests at the top.' },
  { keyPhase: 2, hint: 'Turn the ring until the First Quarter rests at the top.' },
];

/** How close, in radians, the ring must be before it settles with a chime. */
export const SNAP_TOLERANCE = 0.09;

/** The ring never turns faster than this, however hard it is dragged. */
export const MAX_TURN_SPEED = 0.45;

/** How quickly the ring catches up to where the hand points it. */
export const TURN_EASE = 5.0;

/** How much darker the scene is after each settled stage (0 = opening light). */
export const DIM_STEPS = [0, 0.32, 0.58, 0.8];

/** How much quieter the drone is after each settled stage (1 = opening volume). */
export const QUIET_STEPS = [1, 0.72, 0.48, 0.28];

/** The closing breath: 4 seconds in, 6 seconds out, three breaths, then goodnight. */
export const BREATH = { inhaleSeconds: 4, exhaleSeconds: 6, breaths: 3 };

export const PALETTE = {
  skyTop: '#2b3560',
  skyBottom: '#141830',
  nightTop: '#0b0e22',
  nightBottom: '#05060f',
  star: '#dfe6ff',
  moon: '#f6c177',
  moonGlow: '#f6c177',
  ring: '#8b93c9',
  tile: '#232a4a',
  tileLit: '#f6c177',
  tileEdge: '#6d76a8',
  text: '#e9e4d8',
  muted: '#9aa0c2',
  marker: '#f6c177',
  breath: '#c9d4ff',
};

export const FONT = '"Georgia", "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';
