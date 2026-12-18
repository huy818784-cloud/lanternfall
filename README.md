# LANTERNFALL: The Last Tidekeeper — 84 Cards · 6 Factions · 12 Rivals · 5 Modes · 24 Achievements · 18 Relics · 8 Puzzles

[![make.fun competition](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/huy818784-cloud/lanternfall/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/huy818784-cloud/lanternfall/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A story-driven deck-duel card game in one long night. The harbour's Last Lantern has burned for
three hundred years, and tonight twelve rivals are climbing the lighthouse path to put it out —
a wick-thief, a drowned queen's herald, a living harbourwall, and something vast between the
stars. You are the Tidekeeper. Your deck is your argument.

## The numbers (all real, all counted by the in-game autotest)

- **84 unique cards** — 14 per faction, Commons to Legendaries, each with name, Energy cost,
  readable effect text and flavour line
- **6 factions** with distinct mechanics: Ember (Burn), Tide (heal/shield/draw), Thorn
  (poison/drain), Storm (multi-hits/energy), Stone (huge shields), Void (draw/weaken/blood prices)
- **12 named rivals** with titles, quotes, story intros, faction decks and escalating AI skill,
  from Pell the Wick-Thief to The Unlit God
- **5 modes**: Campaign, Quick Duel, Draft, Endless Ascension, Lethal Puzzles
- **24 achievements** and **18 relics** (choose 1 of 3 after each campaign victory)
- **8 hand-crafted lethal puzzles**, **3 difficulties**, a full 84-card Codex

## How to play

Open `game/index.html` in any desktop browser — fully offline, no network requests, no build step.

- Your hand is at the bottom; your rival's hand is face-up at the top — plan around what they hold.
- Click a card, or press **1–9**, to play it. **E** ends your turn. **Esc** goes home, **M** mutes.
- Energy refills and grows each turn (3, 3, 4, 4, 5…). Shield absorbs damage and resets each
  turn; Burn/Poison ticks at the start of the victim's turn; Weakened cuts card damage.
- The rival AI actually plays its hand: it hunts lethal, heals when hurt, shields, draws and
  stacks poison, sharper at higher skill levels.
- Win and loss screens report HP, turns, cards played and lifetime stats, with story text.

## Modes

1. **Campaign** — 12 story duels in order, a relic choice after each win, progress saved.
2. **Quick Duel** — any of the 12 rivals at Easy / Normal / Hard.
3. **Draft** — build a 15-card deck from 15 choices of 3, then duel with it.
4. **Endless Ascension** — escalating waves, heal 30% between them, best run saved.
5. **Lethal Puzzles** — 8 one-turn boards; find the exact lethal line through shield and Energy.

Progress, relics, achievements and puzzle solutions persist in `localStorage`. Sound effects are
synthesised with WebAudio — there are no audio or image files; all art is CSS.

## Files

- `game/index.html` — page shell and all styling
- `game/data.js` — the 84 cards, 6 factions, 12 rivals, 18 relics, 24 achievements, 8 puzzles
- `game/app.js` — battle engine, AI, 5 modes, draft, codex, achievements, keyboard, audio,
  deterministic screenshot setups (`?shot=cover|battle|campaign|codex`) and the autotest
  (`?autotest=1`, 28 checks including every scale number above and puzzle solvability)
- `main.ts` — `node main.ts` writes `out/dossier.json` via `vendor/makefun-game.ts`
- `autotest.mjs` — headless-browser verification harness (counts, console, network)

Everything — names, cards, rivals, story, art direction — is original to this entry.
