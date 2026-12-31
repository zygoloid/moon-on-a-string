# Moon on a String: how it is put together

**The idea in one line:** you have the moon on a string, so you decide where the sea is.

Everything else comes from that. The world is one seamless map. Pull the string and the sea rises over it; let it out and the sea floor is there to walk on. The creatures (Flipkins) are land animals until water covers them, then they turn into the real sea animal that shares their name: catfish, seahorse, sea lion, lionfish and so on. Those sea animals are all real, and the guidebook says true things about them.

## What was asked for, and what it became
| She asked for | It is |
|---|---|
| Creatures like Pokémon | 36 Flipkins, each really two animals |
| Things like Pokémon balls | Snugs: empty shells. You do not catch anybody. You make them curious, offer a cosy shell, then breathe together |
| Boxes you can swap with your team | Six rock pools at home, live and in 3D. Tap a friend to swap |
| A starter at the beginning, called "starter" | Three on the beach. The game calls the one you pick your **starter** |
| Something different from "blinks" | Nothing is shared with Blinkstack: 3D, open world, no stacking |
| Realistic | 3D world with real light, weather, water that behaves like water, true animal facts |
| No levels | No levels anywhere, for creatures or places. Friends grow by doing five things with you. "An open world with no levels. Except sea level." |

## Files
- `index.html`, `style.css`: the page and everything flat on it.
- `src/land.js`, `terrain.js`, `flora.js`, `sky.js`, `gfx.js`: the world, its plants, light and sea. `tools/bake.mjs` turns `land.js` into `world.png`.
- `src/mesher.js`, `models.js`, `people.js`, `creature.js`, `meshworker.js`: every animal and person is described in a few lines and grown into a 3D model on the phone.
- `src/data.js`: the Flipkins: names, facts, moves, where they live, how they like to be met.
- `src/splash.js` (rules), `show.js` (what you see): splash-offs, the friendly contests.
- `src/wild.js`: wild ones, your team, throwing, making friends. `pools.js`: the rock pools.
- `src/places.js`: houses, bells, people, hidden things. `story.js`: the story, favours, wishes, the cup.
- `src/wonders.js`: Auntie the whale, rain, rainbows, falling stars.
- `src/snarl.js`, `tangle.js`: Snarls in the world, and what they look like. `toys.js`: things to play with. `games.js`: the four little games.
- `src/save.js`: saving on the phone, and in the player's account if the page has one.
- `src/ui.js`, `input.js`, `player.js`, `audio.js`, `fx.js`, `portrait.js`, `main.js`: the rest.

There is no build step. `node test/serve.js` serves the folder; the tests start their own server.
