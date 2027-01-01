# Reviews of the game, and what was done

## Round 1: does it work from start to end?
Found by playing the whole story with a robot player.
- Captain Nobody could not be reached unless you guessed to let the sea out. The goal now says "It's below you! Let the sea out".
- The game froze after the Dimming scene. Fixed.
- Animals that come to you when you keep still never came if you were floating. Fixed; the tortoise and flamingo can now be befriended.

## Round 2: does it look right?
- Underwater was murky. Now it has sunbeams, ripples of light, and a bright surface overhead.
- Team animals walked in front of the camera. They now walk beside you, and step out of sight when too close.
- Signs on the map, item counts and hat pictures were cut off or overlapped. Fixed.
- In the deep, ledges hid your legs. The camera now rises to see over bumps.
- The bottom of the Dimming was bare, and it is the most important place in the story. It now has a ring of glowing mushrooms.

## Round 3: is it still fun after a while?
The world was too predictable, crossing open sea was dull, and there was little to do after the ending. Added:
- Auntie, a whale the size of a house with a bus stop on her back. She goes round the islands.
- Rain, rainbows whose end you can reach, and falling stars that grant a wish.
- Three wishes from islanders each new day, for ever.
- The Bobbin Cup: five splash-offs in a row, harder each time you win.

## Round 4: speed and last checks
- Riding could freeze for most of a second when an item picture was made. Those are now modelled in the background: worst frame 921 ms before, 17 ms after.
- Snacks thrown for a team-mate were ignored if they rolled more than 7 m away. Now 16 m.
- An unfinished favour stopped that person ever telling you their wish. Fixed.
- The moon hid the words on the title page, and "takes 8" did not say 8 of what. Fixed.

## Round 5: the first person to play it
- They ran past the beach before choosing a starter, and Madame Frill offered a splash-off with friends they did not have. The game stopped on an empty blue screen. Now: a golden light and three small voices mark the beach, you are turned back if you wander off before you have a starter, nobody offers a splash-off until Captain Biscuit and Juno have shown you how, and if a splash-off ever fails you are put back in the world. Games already stuck mend themselves when opened. `test/wander.js` plays this way on purpose.
- Clouds and sea broke into rectangles on a real phone. The pattern used decimals that graphics chips can round differently on each side of a line. It now uses whole numbers.
- The kite jumped onto the moon. It now flies there and stays caught.
- Also found: an empty white button at the start, and trees that could block the whole view. Fixed.

## Round 6: the hill in the way
- The game began facing a steep hill, with the beach hidden behind it. To a player that says "don't go this way", so they turned and went to the sea they could see. The light added in round 5 was hidden by the same hill; it had only been looked at from past the crest.
- The hill is now an open slope with a footpath from your feet to the beach, no trees in the way, and the camera swoops down it to the starters before you begin.
- Checked the later journeys for the same thing. A low rise hid Bobbin from the beach, so the light marks Bobbin too.

## Round 7: docks, kite, and where did my friend go?
- The docks in Bobbin were loose rafts that never met. They are now one joined network with landings at every bend, including a way to Pudge's stall. `test/docks.js` runs a ruler along all of them at several tides.
- The kite could still jump if you tapped through the words at a middling speed, because its slow climb was fighting its fast one. Fixed.
- When the sea rose quickly, friends sank to mid-water and were hard to find. They now leap out as they flip, wear a name label the first few times, and swim beside you at the surface.

## Round 8: trees, chimneys and clipping
- The hut had its chimney pot beside the chimney. Fixed.
- Trees lost their trunks in the rough model (and the tall kind had a shredded one even close up). Trunks are now drawn as tubes in every version; `test/woods.js` checks them.
- Trees were cut away as soon as the girl passed them. They now stay whole until they reach the lens, apart from a small soft window when they would hide her. Friends do the same.
- Trees popped in because a fixed limit of 130 ran out in woods. Now there are three versions that melt into each other, and simple far trees out to 420 m that grow in. With a still camera the biggest change in any patch is 6 out of 255.

## Round 9: arms, trunks and leaves
- People's arms were modelled touching their clothes, so half of each arm was missing and a raised arm was a thin sliver. Arms are now modelled held away and lowered by the animation. Waving and cheering were redone with a bending elbow.
- The moon's string now starts in the girl's hand; before, it started at a guessed point near her.
- Trunks stopped short of the leaves on tall trees. They now go at least 0.7 m in (`test/woods.js` checks). The gaps at leaf edges showed sky; the inside of the foliage is now drawn, so nothing shows through.

## Round 10: the glider
- It stayed in the sky after use: its visibility was set to `undefined`, which three.js draws. It now folds away in about 0.1 s. It also failed to show when swinging in from the map; fixed.
- It floated about a metre above her hands. It now hangs from a bar she holds. `test/glider.js` checks all of this.

## Round 11: taps
- One tap could open a choice and answer it, and quick tapping through words picked choices nobody had read. A tap now counts only if the finger went down on that same button, and choices cannot be pressed until they have been on screen for 0.38 s without tapping (at most 1.6 s). `test/taps.js` checks this with real touches.

## Round 12: wishes
- After any wish on a fallen star, all the buttons stayed hidden. Fixed, and the game now brings the controls back by itself whenever the player is free and nothing is open. `test/wish.js` checks both.

## Round 13: the long walk
- Only the first friend in the team had its walking counted, so the others stayed at "0.0". The whole team now walks, the notebook shows metres, and old saves get some of the distance back. `test/walk.js` checks it.

## Round 14: kelp
- Kelp left by the tide lay flat at the height of its root, so on slopes it stuck out into the air. Each strand now follows the ground, or floats on the water where there is some.

## Round 15: long hair
- New "Long" hair, worn down. Hanging hair, the plait included, now streams out behind when running and gliding; the plait used to swing into her back.

## Round 16: turning on the spot
- A small push of the left thumb (inside the inner ring) turns her without walking; past the ring she walks. Friends stay put while she turns, so she can look at them. `test/turn.js` checks it with touches.

## Round 17: "look at that!"
- When the game points something out (a new goal, a falling star, a rainbow, the whale, a bell coming free, a sniffed-out secret, a curious creature…) she and the camera turn to face it, then she carries on the way she was going. It waits for scenes and for busy hands, and gives way to any new push or drag. `G.attend` in `src/player.js`; `test/attend.js` checks it.

## Round 18: the whale bus
- Getting on meant gliding onto a small deck. Now she stops and waits when you come near, a "Hop on the bus" button lifts you up from the water, and landing from the air is forgiving. `test/bus.js` checks it.

## Round 19: docks and splash-offs
- Friends at the docks could flip many times a second: the dock counted as their floor when they swam under it, and where they stood depended on their shape. Swimmers now go underneath or stay alongside, walkers follow in her footsteps along a dock, and no friend can flip twice within 1.2 seconds. `test/flutter.js`.
- A flipped opponent is immune for its next turn, but nothing said so, which made it look as if only some flips work. The rule has to stay: without it 488 of 1224 pairings can be locked for ever by going sea up, sea down. So now Juno explains it, the opponent says it is holding on, the buttons show it, and "Held on!" pops up. `test/rules.mjs`.
- "takes 5 puff" is now "they lose 5 puff" or "you lose 5 puff".

- The whale sometimes coasted past the edge of her waiting distance and left without you. Once she decides to wait, she now does.

## Round 20: steering the whale
- Once aboard, "Steer the whale" hands her to the walking thumb. She feels for deep water ahead, slides round obstacles and says when it is too shallow; raising the sea opens new ways. Let go and she waits, or finds her own way back. After one ride, the map has "Call the whale bus". `test/steer.js`.
- The deck used to dip under when the sea rose fast, and her back came up through the planks. Both fixed.

## Round 23: the whale as strong as she was, finding friends, hats
- The whale keeps her 320 health and her GREAT WAVE when she joins. In 300 simulated battles each, she won every kind of fight, using about 50 to 170 health in a big one, so she manages two or three before she needs a rest. Teams of four without her already won 90% or more.
- Guide: every animal, met or not, has "Where to look" and "Help me find one". An elephant appeared within 2 seconds of arriving in the right place, five times out of five.
- Hats can be put on from the Bag, and come first on the You page.
- Fixed: the first full-size ride after opening the game threw her to the edge of the world.
- `test/extras.js` covers all of this (22 checks).

## Round 22: battle the whale
- New: a boss battle with Auntie, started by swimming up beside her. If you win she joins the team, floats beside you on land, and grows to full size when ridden in deep water.
- Difficulty, 400 simulated battles each. Careful player: halfway through the story 61%, whole story 80%, best possible team 95%. Casual player: 5%, 9%, 43%. Tapping at random: 1%, 2%, 15%.
- The first version knocked out a friend with every ordinary slap. Her hits are now weaker and her health higher (320), and the wave no longer wears out a fresh friend who dazzles her first.
- `test/whale.js` plays the whole thing (29 checks, two phone sizes). `test/whale.mjs` is the difficulty table.

## Round 21: things to defeat, things to play with
- **Health** replaces "puff" everywhere, with numbers in the bars. 23 of the creatures now have a move that heals them or makes them stronger for the rest of the splash-off (15% a time, up to three times), and each starter has one. `test/balance.mjs`, `test/rules.mjs`: still no way to be locked out.
- **Snarls** can be defeated. They are knots of the moon's string, not animals, so nobody cuddly gets beaten. Little ones wander once a bell has rung; nine Big Snarls, named after real knots, give every friend +2 health. They lose more health in the sea. `test/knots.mjs`: a careful player always wins, one tapping at random wins 85% or more.
- **Four games** with yellow signs: Moon Hoops, Copycat Song, Bun Drop, Hide-and-Seek. **Toys**: bouncing mushrooms, beach balls friends kick back, sandcastles, snowmen, singing shells, blowholes, a telescope, marshmallows.
- **Sitting down**, on benches and on the whale. `test/play.js` covers all of this.
- Found on the way: the whale jumped up to seven metres when she rejoined her route, now smooth; a Snarl's introduction could cut into a race; shapes for the new things are made in the background.

## Measurements
The table is from an earlier round and a busier test machine. In round 21 a run on the same settings had a typical time of 1.1 to 1.6 ms and a worst of 17.0 ms. The first Snarl's shape takes about 150 ms, so it is made while loading; a Big Snarl's takes about 60 ms, once.

Processor slowed six times to stand in for an ordinary phone. A smooth 60 pictures a second allows 16.7 ms each. **Drawing is not included**: there was no graphics chip to measure.

| Where | Typical | Worst 5% | Worst |
|---|---|---|---|
| Running at home | 6.7 ms | 11.7 ms | 22.6 ms |
| Riding | 6.6 ms | 11.1 ms | 16.9 ms |
| Tide rushing in | 7.3 ms | 12.2 ms | 20.3 ms |
| Coral Rooms | 8.2 ms | 12.0 ms | 31.2 ms |
| Village | 7.0 ms | 10.9 ms | 13.6 ms |

## What has not been checked
- It has not been on a real phone. Heat, battery and drawing speed are unknown. The game lowers its picture quality by itself if it runs slowly.
- No person has played it. Whether the splash-offs are the right difficulty for her, and how long the story takes, are guesses until she tries.
- Sound has not been listened to by a person.

## Ideas for later
- Photographs you can keep in the notebook. Two players on one phone in a splash-off. Decorating the rock pools. A second whale route to somewhere new.
