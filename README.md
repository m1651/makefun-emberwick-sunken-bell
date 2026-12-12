[![make.fun competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/m1651/makefun-emberwick-sunken-bell/rank.svg)](https://make.fun/leaderboard)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/m1651/makefun-emberwick-sunken-bell/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

# Emberwick — The Sunken Bell

A complete roguelike deckbuilder for the desktop browser, in plain HTML/CSS/JS
with no libraries, no build step and no network requests. Every character,
card picture, backdrop and sound is generated in code (layered SVG shapes and
WebAudio synthesis), so the game ships as a handful of static files.

You are **Wren**, the last lantern-keeper. The clocktower drowned a hundred
years ago and its great bell still tolls beneath the flood. Descend two
flooded acts — the Flooded Nave and the Belfry Deep — build a deck from what
the water gives up, and silence the Drowned Bell.

## How to play

- **Map:** each act is a branching climb of rooms — battles, elites (relic
  rewards), rest fires, shops, mysteries, treasure, and a boss at the top.
  Click a glowing room to enter it; the road you travelled turns gold.
- **Combat:** you have 3 Energy and draw 5 cards a turn. Click a card to play
  it (attacks then ask for a target — click an enemy; right-click cancels).
  Number keys 1–9 play cards, Space ends the turn.
- **Intents:** every enemy shows its next move above its head — attack damage,
  block, buffs, curses, summons. Plan around the big tolls.
- **Statuses:** Vulnerable (+50% attack damage taken), Weak (−25% dealt),
  Strength, Poison (ticks through Block), Thorns, Ritual, Regen, Frail.
- **Deckbuilding:** after battles draft 1 of 3 cards (or skip to stay lean),
  upgrade cards or heal at rest fires, buy cards/relics/potions and remove
  weak cards at shops, and gamble on mystery events.
- **Relics & potions:** 12 relics with real combat effects (poison moths,
  first-attack boots, extra draw…) and 4 potions usable mid-combat.
- **Bosses:** the Rust Choir ends Act I; the Drowned Bell — with its
  26-damage Drowning Note — ends the run, one way or the other.

## Features

- 38 distinct cards (attack / skill / power; common / uncommon / rare), each
  with an upgraded form, original names and procedural card art
- 13 enemy types with patterned intents, summons, rituals and elite variants
- Branching two-act map with 7 room types, 6 mystery events, shops, rests
- Floating damage numbers, particles, screen shake, turn banners, combat log
- Synthesized WebAudio SFX and a drowned-bell ambient loop, with mute (M)
- Seedable runs (`?seed=12345`) and deterministic screenshot scenes
  (`?shot=combat|map|reward|boss&seed=7`)
- Best-run record kept in localStorage; responsive stage that scales to fit

## Run it

Serve the `game/` folder with any static server (for example
`node serve.ts` from the repository root) and open it in a desktop browser.
