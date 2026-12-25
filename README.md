# ⛵ Arusara — Kurir Kepulauan

[![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/Veynordx/arusara-kurir-kepulauan/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/Veynordx/arusara-kurir-kepulauan/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

An original open-world courier game built for the [make.fun best open world game bounty](https://make.fun/bounty/best-open-world-game-20261224-0000).

You are the young courier of the Arusara archipelago. Five tropical islands — a
harbour, a mangrove forest, a smoking volcano, rice terraces and a night market —
are joined by one continuous sea. Walk the beaches, board your little sailboat at
any shore, follow the dashed route on the map, and deliver six parcels from
island to island before the night market closes. Twelve glowing shells hide along
the coasts for couriers who wander.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). It runs fully offline — every pixel and sound is procedural, no assets,
no network.

- **WASD / arrow keys** — walk or sail
- **Shift** — sprint
- **E / Space** — talk, pick up and deliver parcels, board or leave the boat
- **Mouse click** — set a waypoint; the courier heads there
- **Mouse wheel** — zoom the camera
- **M** — mute the procedural sea ambience

The minimap always shows the islands, your position, the dashed route to your
current task and the shells still hiding. A full day–dusk–night cycle turns
every few minutes: windows light up, stars come out, and the market glows.

## Layout

- `game/` — the static game (`index.html`, `style.css`, `js/` split by job:
  world data, quests, rendering, minimap, audio, main loop)
- `screenshots/` — four real renders of the game
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the output
  and writes `dossier.json` via `vendor/makefun-game.ts` (kit library, unchanged)
- `LICENSE` — MIT

Run the hand-in locally with `MAKEFUN_OUTPUT_DIR=out node main.ts`.
