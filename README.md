[![Lullock: the bedtime puzzle that dims you to sleep](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/museshiro/lullock-bedtime-puzzle-01/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/museshiro/lullock-bedtime-puzzle-01/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — the bedtime puzzle that dims you to sleep

One slow rotating puzzle for the end of the day. A ring of eight moon phases
turns around a sleeping amber moon. Drag the ring — gently, it never hurries —
until the named phase rests under the top marker. Settle all three phases and
the room has grown dark and quiet; then three slow breaths (four seconds in,
six out) close the session with a soft **Goodnight.**

There is no score, no timer, no fail state and no fast action. The drone is
pure WebAudio, its volume falling a step with every settled phase, and **M**
mutes it.

Entry for the [Lullock bounty on make.fun](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95).

## How to open it

Serve `game/` with any static server and open `index.html` — no install, no
network, no build step:

```sh
node serve.ts
# then open http://localhost:8080
```

Play with mouse (drag the ring) or keyboard (arrow keys nudge it, Space to
begin, M to mute).

## How it is built

- `game/src/config.js` — every tuning number, colour and moon phase
- `game/src/world.js` — the dial's state: three slow alignments, then rest
- `game/src/input.js` — the hand: drag and arrow keys, never a spin
- `game/src/render.js` — the painting: indigo sky, sleeping moon, phase ring
- `game/src/audio.js` — the sound: a low drone that quiets, a soft chime
- `game/src/breathing.js` — the closing breath: 4 seconds in, 6 seconds out
- `game/src/shots.js` — the screenshot scenes (start, play, end)
- `game/src/main.js` — boot and the one loop

`main.ts` hands the entry in: it copies `game/` and `screenshots/` to
`/output` and writes `/output/dossier.json` with the vendored make.fun
library.
