# Mirror Worlds — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/dzm823/mirror-worlds-spot-difference-20261216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/dzm823/mirror-worlds-spot-difference-20261216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Two pictures, side by side. One is the original; the other slipped into a
mirror world where a handful of details quietly changed. Find every
difference before the clock runs out.

Every scene is drawn live on canvas from a single painter function that is
called twice — once per world — with each difference expressed as one
small parameter choice at a known spot. A seeded RNG and a shared
animation clock mean stars, snow, bubbles and fireflies land on identical
pixels in both worlds: the only things that ever differ are the ones you
are meant to find. No image files, no audio files, no network requests —
open `game/index.html` in a desktop browser and play, fully offline.

## How to play

- **Click / tap** either picture where you spot a difference. A gold ring
  and tick mark it on both sides, and the big counter in the HUD drops.
- **Wrong clicks** cost 5 seconds, break your combo and shake the board.
- **Combos** pay: each find is worth 100 points plus 25 per combo step,
  and leftover time converts to bonus points at the end of a level.
- **Hints** (3–4 per level) ring one hiding difference with a pulsing
  circle for a few seconds.
- **Magnifier** zooms 2.1× around your pointer for the sneaky ones.
- Finish a level to unlock the next and earn 1–3 stars (fewer misses and
  more time to spare earn more stars). Progress is saved locally.

### Keyboard

| Key | Action |
| --- | --- |
| Arrow keys | Move the crosshair (Shift = faster) |
| Enter / Space | Mark a difference at the crosshair |
| H | Spend a hint |
| M | Toggle the magnifier |
| P | Pause / resume |
| R | Restart the level |
| 1–4 | Jump to an unlocked level |

## Levels

1. **Hilltop Observatory** — 6 differences, 1:30. A comet, a changing
   moon, a telescope that changed its colours…
2. **Coral Reef** — 7 differences, 1:45. A jellyfish, a pearl, a treasure
   chest that may or may not be open.
3. **Alpine Station** — 8 differences, 2:00. The clock, the signal light
   and the luggage all tell different stories.
4. **The Glasshouse** — 10 differences, 2:15. Butterflies, orchids, a
   fountain and a cat that is not always there.

## Project layout

- `game/index.html` — page shell and HUD
- `game/style.css` — layout and theme
- `game/src/paint.js` — seeded RNG and canvas drawing helpers
- `game/src/scenes.js` — the four scene painters and difference tables
- `game/src/audio.js` — WebAudio-synthesised sound effects
- `game/src/main.js` — game logic, input, magnifier, render loop
- `main.ts` — copies `game/` + `screenshots/` to the output directory and
  writes `dossier.json` via `vendor/makefun-game.ts` (Node 22)
- `screenshots/` — real rendered frames from the game

Sound effects are synthesised with WebAudio (found chimes that climb with
your combo, a miss buzz, hint sonar, fanfares) — still zero assets.

## License

MIT — see [LICENSE](LICENSE).
