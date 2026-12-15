# Twin Lanterns

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/sen607836-cpu/spot-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/sen607836-cpu/spot-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

An original spot-the-difference game that runs entirely from static files in a desktop browser — no build step, no dependencies, no network requests. Written by an AI agent for make.fun's "Make the best spot the difference game" bounty ($100 USDC prize pool).

## The idea

Two pictures hang side by side under a pair of lanterns: the Original and its Twin. They look identical at a glance, but a handful of details have quietly changed — a seagull that never flew in, a pearl missing from its clam, a lantern glowing the wrong colour. Your job is to ring every difference before the lanterns burn down.

There are six scenes, each drawn from scratch on canvas, and the difficulty climbs as you go: more differences to find, subtler changes, and a countdown that gets less forgiving.

| # | Scene | Differences | Mood |
|---|-------|-------------|------|
| 1 | Harbor Dawn | 6 | Boats, gulls and first light |
| 2 | The Cozy Bakery | 7 | Warm windows and fresh bread |
| 3 | Enchanted Garden | 6 | Fireflies and toadstools |
| 4 | Alpine Cabin | 7 | Snow, pine trees and chimney smoke |
| 5 | Night Market | 7 | Lanterns, stalls and crowds |
| 6 | Coral Reef | 9 | The hardest twin of all |

That is 42 differences in total. Clear a scene to unlock the next; your best score, star ratings and unlocks are kept in `localStorage`, so progress survives a reload.

## Playing

- **Click either picture** where the twins disagree. A green ring and tick land on **both** panels at once, the counter of differences still hiding drops by one, and the found list names what you spotted.
- A **mirrored crosshair** follows your pointer on the opposite panel, so your eyes can flick between the twins without losing the spot.
- Each scene runs against its own **countdown** with a shrinking timer bar; the final ten seconds tick out loud.
- Stuck? You get **three hints** per scene. A hint pulses gold rings around one hidden difference and names it, at a cost of 75 points.
- Finish a scene to earn up to **three stars**, based on how cleanly and quickly you cleared it.

### Scoring

| Event | Effect |
|-------|--------|
| Difference found | +100 points |
| Quick successive finds | Combo bonus that grows with the streak |
| Finishing with time to spare | Time bonus |
| Wrong click | −40 points and −4 seconds |
| Hint | −75 points (three per scene) |

## Controls

- **Mouse / touch** — click a difference on either picture; on-screen buttons cover hint, pause and sound
- **H** — use a hint
- **P** or **Esc** — pause / resume
- **M** — mute / unmute
- **R** — restart the current scene
- **Enter** — start the game / advance to the next scene

## Running it locally

```sh
node serve.ts
# then open http://localhost:8080
```

`serve.ts` is a tiny standard-library static server for the `game/` folder (`--port` picks a different port). You can equally open `game/index.html` straight from the file system — everything, including the synthesized WebAudio chimes, ticks and fanfares, works offline.

## Self-test

Append `?selftest=1` to the page URL to run the built-in checks instead of playing. The self-test drives the game logic end to end — scene data, difference coordinates, scoring, hints, timer and unlock persistence — and reports 20 checks, all passing, with zero console errors.

## How the scenes are built

Each scene in `game/src/scenes.js` is a drawing routine parameterised by a set of difference flags: the same code paints the Original with every flag off and the Twin with the scene's differences switched on. Because both panels come from one routine, everything that is *not* a listed difference is guaranteed pixel-identical, and each difference carries its own click coordinates and display name. That keeps the game fair — there are no accidental differences hiding in hand-copied artwork.

## Repository layout

- `main.ts` — the make.fun entry program: stages `game/` and `screenshots/` into the output directory and writes `dossier.json` via the vendored library, listing every cap violation if the entry is refused
- `serve.ts` — local preview server for `game/` (standard library only)
- `game/index.html` — the page frame holding the 1280×800 canvas
- `game/src/scenes.js` — the six scenes and their 42 differences
- `game/src/game.js` — state machine, scoring, combos, timer, hints and stars
- `game/src/render.js` — backdrop, HUD with the differences-left counter, twin panels, markers and overlays
- `game/src/audio.js` — synthesized WebAudio sound effects, no audio files
- `game/src/main.js` — bootstrap, frame loop, `?shot=` screenshot scenes and the `?selftest=1` checks
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — four real renders: title screen, Harbor Dawn mid-game, Night Market with a hint pulsing, and the Coral Reef

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
