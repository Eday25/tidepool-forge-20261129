# Tidepool Forge

[![make.fun · best-physics-sandbox-game-20261129-0300](https://make.fun/badge/best-physics-sandbox-game-20261129-0300.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)
[![rank](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/Eday25/tidepool-forge-20261129/rank.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)
[![reward](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/Eday25/tidepool-forge-20261129/reward.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300?utm_source=github&utm_medium=readme&utm_campaign=best-physics-sandbox-game-20261129-0300)

A physics sandbox on a wet tidal shore, built for make.fun's
[best physics sandbox game](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300) bounty.

You build out of planks, wheels, balloons, cannonballs, spars, floats and rope.
The tide comes in and goes out on a clock, and the sea lifts, shoves and drowns
whatever you build. Four trials give the sandbox something to answer: keep the
lantern dry, span the channel, raise the wreck, load the cannon.

- **Build:** `1`-`7` pick a part (or click the toolbar), click the ground to place
  it, drag one anchor onto another to weld the two parts, `Shift`-drag for a
  slack rope, right-click or `Backspace` to take a part away, `X` to cut a rope.
- **Keep:** `S` saves the build into the URL fragment, `L` loads it back. A build
  is a link.
- **Read:** the inspector at the top left shows parts, joints, mass and the tide;
  the trials panel at the top right shows which of the four are met.
- **Reset:** `R` clears the site.

## How it is made

Static files under `game/`, no build step, no library, no network request.
Plain canvas 2D and a position-based physics of its own:

| file | its one job |
| --- | --- |
| `game/src/vec.js` | the two-dimensional arithmetic |
| `game/src/physics.js` | nodes, gravity, buoyancy, sand, the fixed-step solver |
| `game/src/joints.js` | distance constraints, stiff welds, slack ropes |
| `game/src/parts.js` | every part's mass, buoyancy and silhouette |
| `game/src/build.js` | placing, welding, removing, and the build as a URL |
| `game/src/tide.js` | the tide's clock and the water's height |
| `game/src/trials.js` | the four trials and what meets them |
| `game/src/toolbar.js` | which part is in hand |
| `game/src/render.js` | the shore, the sea, the parts, the HUD, the title |
| `game/src/shots.js` | the four staged moments behind the screenshots |
| `game/src/scenes.js` | the four staged moments behind the scenes and screenshots |
| `game/src/main.js` | the loop, the input, the camera |

`main.ts` copies `game/` and `screenshots/` to `/output` and writes the dossier
with `buildDossier` from the unchanged `vendor/makefun-game.ts`.

## Run it

```
node serve.ts            # http://localhost:8080
MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

MIT licensed.
