# best-roguelike-deckbuilder-game-20261212-1600

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Rapisterr/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Rapisterr/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Emberfall — The Ashen Spire** is a complete roguelike deckbuilder that runs offline in a desktop browser from static files. Climb a branching 15-floor spire map of battles, elites, events, rest landings, a merchant and a treasure cache, ending at the Spire Warden boss. Combat is turn-based card play: a hand drawn from your deck, an energy counter, draw and discard piles, Block, Strength, Vulnerable, Weak and Burn — and every enemy telegraphs its next move as an intent you can plan around. After each victory you draft one of three cards into your deck, collect relics and potions, upgrade at rest sites, and build a run that is different every time. Death is permanent and the spire reshuffles. All names, art (inline SVG) and sounds (synthesized WebAudio) are original; there are no dependencies and no network requests.

## How to play

- **Mouse:** click a glowing room to travel; in combat click a card, then click an enemy to target it. Self and all-enemy cards play immediately. Click END TURN when your energy is spent — enemies then act on their shown intents.
- **Keyboard:** `1`–`9` play cards, `E` ends the turn, `D` opens your deck view, `Esc` cancels targeting.
- Draft cards after victories, spend gold at the Ash Merchant, heal or smith at rest landings, and reach floor 15 to face the Warden.

## Run it

```sh
node main.ts
```

That hands the entry in (copies `game/` and `screenshots/` to `/output` and writes `dossier.json`); locally use `MAKEFUN_OUTPUT_DIR=out node main.ts`. To just play, serve the `game/` folder with any static file server and open `index.html`, for example `npx serve game` — or open `game/index.html` directly in Chrome.

## Layout

- `game/index.html` — the page; loads `game/src/main.js`
- `game/src/data.js` — card pool, enemy roster, relics, events, potions
- `game/src/engine.js` — seeded RNG, spire map generation, turn-based combat rules
- `game/src/ui.js` — rendering for map, combat, reward, shop, rest, event and ending screens
- `game/src/art.js` — original inline SVG glyphs and creature portraits
- `game/src/audio.js` — synthesized sound effects, no audio files
- `main.ts` — Node 22 entrypoint that writes the dossier via `vendor/makefun-game.ts`
- `screenshots/` — four real renders of the game at 1280×480

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
