# THE SUBMARINE POST OFFICE — an escape room

![make.fun competition](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)
![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/gemarizkyu/best-escape-room-game-20261221-1600-entry/rank.svg)
![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/gemarizkyu/best-escape-room-game-20261221-1600-entry/reward.svg)

You are the night postman of a submarine post office, locked in with the
morning mail. The hatch is bolted three ways — **KEY**, **CODE**,
**PRESSURE** — and the whole room is one riveted frame: a porthole where
the sea counts itself, a chart that says in what order, a locked drawer,
a vent with four screws, a mail safe with a three-digit keypad, and a
rusted valve whose pressure needle must stop in the green.

![The room, mid-escape](screenshots/1-room.jpg)

## How to play

Open `game/index.html` in a desktop browser — static files, no network,
no build step. Or serve the folder: `node serve.ts`, then
http://localhost:8080.

- **Click** objects to examine and use them; hover names what you touch
- **Click an inventory item** (or press **1–5**) to hold it, then click
  where it belongs
- **Type digits** on the safe keypad when it is open, **Esc** steps back
- **H** asks for a hint (only the next true step, and it costs rank)
- **M** mutes the synthesised clunks, hisses and chimes

## The chain

Rug → brass key → drawer → screwdriver → vent → oil can + iron key.
Chart + porthole counts (fish, bubbles, stars) → safe keypad → valve
handle. Oil the valve, turn it, stop the needle in the green. Iron key
in the hatch, all three bolts drawn, turn the wheel — dawn.

Every lock answers at once: bolts light on the hatch and in the HUD,
the objective line always names the next true thing, and overshooting
the pressure vents the pipe with a scream so the dial teaches itself.

## Layout

- `game/` — the playable game (`index.html`, `style.css`, `src/` split by
  job: `state.js` puzzle chain, `room.js` the SVG room, `puzzles.js`
  keypad + dial, `audio.js` WebAudio kit, `main.js` wiring)
- `main.ts` + `vendor/makefun-game.ts` — make.fun dossier hand-in
- `screenshots/` — real renders of the game's own code
  (`?shot=cover|keypad|dial|win` reproduces them)

MIT licensed. Original code, art, names and sounds. The post cat is
asleep on duty and will not help you.

Entered in [Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600) on make.fun.

<sub>Entered on [make.fun](https://make.fun/r/yyra59b6)</sub>
