// Who lives here, what they do, and what is true about their real-life namesakes.
// Styles: B bold beats S sly, S beats W showy, W beats B.
export const STYLE = { B: { n: 'Bold', c: '#e8543a' }, S: { n: 'Sly', c: '#3f8f6a' }, W: { n: 'Showy', c: '#d9962a' } };
export const BEATS = { B: 'S', S: 'W', W: 'B' };
// What a move does: pw health taken, t tide change, g guard, h heal, u makes you stronger until the splash-off ends, d dazzle (their next move is halved), x leaves you wobbly
export const MOVE = {
  hit: { pw: 9 }, big: { pw: 14, x: 1 }, up1: { pw: 7, t: 1 }, up2: { pw: 5, t: 2 }, up3: { pw: 3, t: 3 }, dn1: { pw: 7, t: -1 }, dn2: { pw: 5, t: -2 }, dn3: { pw: 3, t: -3 },
  gd: { g: 9, pw: 2 }, gdu: { g: 7, t: 1 }, gdd: { g: 7, t: -1 }, heal: { h: 9, u: 1 }, hup: { h: 6, u: 1, t: 1 }, hdn: { h: 6, u: 1, t: -1 },
  sip: { pw: 7, h: 4 }, sipd: { pw: 5, h: 4, t: -1 }, pow: { pw: 6, u: 1 }, powu: { pw: 5, u: 1, t: 1 }, powd: { pw: 5, u: 1, t: -1 }, daz: { pw: 5, d: 1 }, dzu: { pw: 3, d: 1, t: 1 }, dzd: { pw: 3, d: 1, t: -1 },
};
export const SNACKS = { berry: { n: 'Berries', c: '#e8384a', d: 'Picked from bushes on dry land.' }, crisp: { n: 'Kelp crisps', c: '#7f8f2a', d: 'Crunchy. The sea leaves them on the sand.' }, bun: { n: 'Honey buns', c: '#e8a83a', d: 'Pudge bakes them in Bobbin.' }, jelly: { n: 'Glow jelly', c: '#6ad8ff', d: 'Wobbles. Shines. Found where it is dark or deep.' } };
export const WAYS = {
  still: ['Stand still', 'It is nosy. Stand very still and let it come to you.'], sneak: ['Sneak', 'It is nervous. Push the stick only a little and creep up.'], snack: ['Share a snack', 'It is always hungry. Throw it something to eat.'],
  show: ['Splash-off', 'It only makes friends with a good show-off. Challenge it!'], tag: ['Play tag', 'It wants a game. Touch it three times.'], flip: ['Flip it', 'It loves changing shape. Use the tide to flip it twice.'], shy: ['Look away', 'It hides when you look. Turn your back and it will come closer.'],
};
export const SKILLS = {
  ride: ['Ride', 'Climb on. Fast on land, faster in the sea, and it can dive.'], dig: ['Dig', 'Digs up what is buried under swirly sand.'], leap: ['Big leap', 'Throws you high into the air. Open your kite at the top!'], lift: ['Up-draught', 'Beats up a wind that carries your kite.'],
  sniff: ['Sniff', 'Points its nose at the nearest secret.'], smash: ['Smash', 'Cracks open cracked boulders.'], glow: ['Glow', 'Lights the dark, and shows what is hidden in it.'],
};
// id, name, land animal, sea animal, land style, sea style, flip line 1-5, regions, when (d/n/a), way, skill, snack, how common, land moves, sea moves, voice [hz, kind], facts
const R = `
cat|Purrl|kitten|catfish|S|W|3|kite|a|sneak|sniff|crisp|2|Pounce:hit,Tail Flick:up2|Whisker Wiggle:daz,Slurp:sipd|620,mew|Cats use their whiskers to feel if they will fit through a gap.|A catfish tastes with its whiskers. They are called barbels.
dog|Barkle|puppy|dogfish|B|S|3|kite|d|tag|dig|bun|2|Big Woof:pow,Puddle Shake:up2|Zoomies:hit,Tail Swish:dn2|300,bark|A dog can smell which way you walked, even hours later.|A dogfish is a small shark. Dogfish swim in big groups, like a pack of dogs.
hedge|Urchling|hedgehog|sea urchin|S|B|2|kite|n|still|smash|berry|2|Roll Up:gd,Happy Snuffle:hup|Spiky Hug:big,Bubble Roll:dn1|760,squeak|A baby hedgehog is called a hoglet.|"Urchin" is a very old word for hedgehog. So a sea urchin is a sea hedgehog!
hare|Lollop|hare|sea hare|B|W|3|kite,stairs|d|sneak|leap|berry|4|Boxing:hit,Splash Kick:up1|Purple Cloud:daz,Frilly Dive:dn2|520,squeak|Hares really do box each other in spring.|A sea hare is a sea slug. Its two "ears" are for smelling the water.
butter|Flitterfin|butterfly|butterflyfish|W|S|4|kite,coral|d|still|lift|berry|3|Colour Flash:daz,Flutter Up:up2|Fake Eye:gdd,Quick Turn:hit|1200,trill|A butterfly tastes with its feet.|Many butterflyfish have a fake eye near their tail, to fool anyone hungry.
mouse|Squeakle|mouse|sea mouse|S|W|2|kite,kelp|a|snack|dig|bun|4|Nibble:sip,Tiny Dash:up2|Rainbow Fuzz:daz,Wriggle:dn2|1400,squeak|A mouse can squeeze through a hole as small as a penny.|A sea mouse is really a worm, with hairs that shimmer green, blue and red.
pony|Kelpony|pony|seahorse|W|B|3|kelp,kite|d|snack|ride|berry|3|Mane Toss:daz,Gallop Splash:up2|Tail Twirl:hit,Curl Down:dn2|260,neigh|A horse can sleep standing up.|Seahorse dads carry the babies in a pouch on their tummy.
squir|Nutkip|squirrel|squirrelfish|S|S|4|kite,kelp|a|tag|leap|berry|3|Acorn Toss:hit,Tail Umbrella:gdu|Big-Eye Stare:daz,Dart:dn1|980,chirp|Squirrels forget where they bury some nuts, and those nuts grow into trees.|A squirrelfish has huge eyes because it comes out at night.
frog|Hopplop|frog|frogfish|W|S|2|kelp,mirror|a|flip|leap|crisp|3|Big Croak:hit,Belly Flop:up3|Wiggle Bait:daz,Gulp:sipd|180,croak|Frogs drink through their skin.|A frogfish walks along the seabed on its fins, and gulps faster than you can blink.
bat|Smoocher|bat|batfish|S|W|3|kelp,lost|n|shy|lift|berry|2|Echo Ping:daz,Wing Wrap:gdu|Big Kiss:sip,Shuffle:dn2|1600,squeak|Bats find their way in the dark by listening to their own echoes.|The red-lipped batfish is real. It has bright red lips and walks on its fins.
flam|Flaminglow|flamingo|flamingo tongue snail|W|S|3|mirror|d|still|glow|crisp|3|One-Leg Pose:gd,Pink Parade:powu|Spotty Cloak:gdd,Slow Glide:hit|420,honk|Flamingos are pink because of what they eat.|The flamingo tongue snail pulls its spotty skin right over its shell, like a coat.
zebra|Zibble|zebra|zebrafish|B|W|3|mirror,stairs|d|sneak|ride|berry|3|Stripe Blur:daz,Stampede:up2|Stripe Dash:hit,Flicker:dn2|330,neigh|No two zebras have the same stripes.|Baby zebrafish are see-through. You can watch their hearts beat.
tort|Dawdle|tortoise|sea turtle|S|B|4|mirror,ember|d|still|ride|berry|2|Tuck In:gd,Slow Stomp:powu|Flipper Sweep:big,Glide Down:dn2|150,grunt|Some tortoises live for more than 150 years.|A sea turtle cannot pull its head into its shell. A tortoise can.
cow|Mootide|cow|sea cow|B|S|3|kite,kelp|d|snack|ride|crisp|2|Moo:hit,Puddle Stomp:up2|Gentle Lean:heal,Sea Graze:dn1|130,moo|Cows have best friends, and miss them when they are apart.|Sea cow is another name for a manatee. Manatees munch sea grass all day.
goat|Gruffin|goat|goatfish|B|S|5|stairs|d|show|smash|berry|3|Head Bonk:big,Cliff Hop:up2|Beard Dig:hit,Sand Puff:dn2|360,bleat|Goats have rectangle-shaped pupils, so they can see nearly all the way round.|A goatfish digs in the sand with two whiskers on its chin, like a beard.
eagle|Skyray|eagle|eagle ray|B|W|4|stairs|d|still|lift|crisp|1|Swoop:hit,Wing Wind:up2|Somersault:daz,Long Glide:dn2|900,screech|An eagle can spot a rabbit from more than two kilometres away.|Eagle rays flap through the water as if flying, and sometimes leap right out of it.
lion|Roarl|lion|sea lion|B|W|3|stairs,ember|d|show|ride|crisp|1|Mighty Roar:big,Mane Shake:powu|Ball Balance:daz,Barrel Roll:dn2|110,roar|A lion's roar can be heard eight kilometres away.|Sea lions have little ears you can see. True seals just have holes.
monkey|Cheekling|monkey|sea monkey|S|W|2|ember,stairs|d|tag|leap|berry|3|Funny Face:pow,Cannonball:up3|Feather Kick:hit,Loop the Loop:dn1|840,chatter|Monkeys clean each other's fur to say "I like you".|Sea monkeys are tiny shrimps. Their eggs can wait for years, then hatch when they get wet.
parrot|Squabble|parrot|parrotfish|W|B|4|coral,ember|d|snack|sniff|berry|3|Copycat:hit,Rainbow Swoop:up1|Coral Crunch:big,Sand Shower:dn2|1100,squawk|Parrots do not have voice boxes. They make words in their throat.|Parrotfish crunch coral and poo it out as sand. Lots of white beaches are parrotfish poo!
peacock|Strutter|peacock|peacock mantis shrimp|W|B|3|coral|d|show|smash|crisp|1|Grand Fan:pow,Strut:up2|Super Punch:big,Eye Swivel:dn1|700,honk|Only the boys are peacocks. The girls are peahens, and together they are peafowl.|A peacock mantis shrimp has one of the fastest punches of any animal.
leopard|Dapple|leopard|leopard seal|S|B|3|frost,ember|n|shy|leap|crisp|2|Silent Paws:hit,Branch Drop:up2|Deep Song:heal,Ice Slide:dn2|240,growl|A leopard can carry its dinner up a tree.|Leopard seals sing under the water. Their songs can go on for hours.
pig|Snortle|pig|porpoise|B|S|3|kite,ember|d|snack|dig|bun|3|Mud Bath:heal,Belly Bounce:up3|Snort Jet:hit,Barrel Dive:dn2|210,oink|Pigs are clever. Some have learned to play simple video games.|The word porpoise comes from old words that mean "pig fish".
wolf|Howlet|wolf|wolffish|B|S|4|frost,lost|n|show|sniff|bun|2|Howl:pow,Pack Rush:up2|Rock Crunch:big,Cold Stare:dn1|230,howl|Wolves howl to find their family, not because of the Moon.|A wolffish lives in freezing water. Its blood has something in it that stops it turning to ice.
spider|Webble|jumping spider|spider crab|S|B|2|lost,kelp|a|shy|leap|bun|3|Silly Dance:daz,Thread Swing:up2|Long-Leg Stomp:hit,Pinch Parade:dn2|1500,click|Jumping spiders dance to impress each other.|The biggest crab in the world is a spider crab. Its legs stretch nearly four metres.
uni|Twinkorn|unicorn|narwhal|W|W|4|frost|n|shy|ride|jelly|0|Rainbow Mane:heal,Sparkle Leap:up2|Tusk Salute:hit,Ice Breaker:dn2|480,chime|Real life: we are still looking. We will let you know.|A narwhal's tusk is a very long tooth. Long ago, people sold them as unicorn horns.
dragon|Leafwyrm|dragon|leafy sea dragon|B|S|4|ember|n|show|lift|jelly|0|Warm Puff:big,Wing Clap:up2|Seaweed Act:gd,Slow Sway:dn2|160,roar|Real life: dragons are only in stories. Komodo dragons are real, but they are lizards.|A leafy sea dragon looks just like floating seaweed. The dads look after the eggs.
tiger|Stripeling|tiger|tiger shark|B|B|3|ember|n|show|ride|crisp|1|Stripy Roar:big,Paw Splash:up2|Long Patrol:hit,Tail Sweep:dn2|140,roar|Tigers love swimming. Their skin is stripy, not just their fur.|Young tiger sharks have stripes, which fade as they grow up.
sala|Axolittle|salamander|axolotl|S|W|2|mirror,dim|n|flip|glow|jelly|2|Warm Wiggle:hit,Puddle Slip:up2|Frilly Smile:heal,Tiny Paddle:dn1|1050,chirp|Salamanders breathe partly through their skin.|An axolotl is a salamander that never quite grows up. It can grow a new leg!
eleph|Trumpelo|elephant|dumbo octopus|B|W|4|lost,dim|a|snack|smash|berry|1|Trumpet:hit,Trunk Hose:up3|Ear Flap:daz,Tentacle Twirl:dn2|170,trumpet|Elephants can hear with their feet.|A dumbo octopus lives in the deep and flaps two fins that look like ears.
bear|Grumbear|bear|water bear|B|S|3|frost|d|show|ride|bun|1|Bear Hug:big,Big Yawn:hup|Curl and Wait:gd,Wobbly Walk:dn1|120,growl|A polar bear's skin is black under its white fur.|Water bears are smaller than a grain of rice, and some have been to space and back.
fox|Frisk|fox|foxface|S|S|3|stairs,frost|n|sneak|dig|berry|3|Snow Dive:hit,Sly Grin:up1|Quick Disguise:gdd,Spine Flick:hit|560,bark|A fox can hear a mouse moving under deep snow.|Foxface fish go blotchy when they sleep, so nobody spots them.
sheep|Baabloom|sheep|leaf sheep|W|S|3|stairs,mirror|d|still|glow|crisp|3|Woolly Bounce:gdu,Baa Choir:hit|Sun Snack:heal,Leaf Rustle:dn2|380,bleat|Sheep can remember the faces of fifty other sheep.|The leaf sheep is a sea slug. It keeps the green bits from its food, and they can catch sunlight.
fire|Glimmet|firefly|lanternfish|W|S|3|kite,dim|n|still|glow|jelly|2|Flash Dance:daz,Loop:up1|Deep Glow:pow,Lights Out:dzd|1300,chime|Fireflies are beetles. Each kind has its own secret flash.|Lanternfish make their own light. They are some of the most common fish in the deep sea.
star|Twinkling|starling|starfish|W|S|3|coral,lost|d|flip|lift|berry|3|Swirl Cloud:daz,Copy Song:up2|Five-Arm Hug:sip,Slow Cling:dn1|1250,trill|Thousands of starlings fly together in one swirling cloud, called a murmuration.|A starfish is not a fish, and it has no brain. It can grow back a lost arm.
moon|Moon|hare|moonfish|W|S|3||n||leap|jelly|0|Moonbeam:big,High Tide:up3|Silver Drift:heal,Low Tide:dn3|660,chime|All over the world, people look at the Moon and see a hare.|This giant fish is called a moonfish in French, German and lots of other languages.
sun|Sun|cockerel|sunfish|B|W|3||d||lift|bun|0|Sunrise:big,Dawn Chorus:up2|Golden Drift:heal,Warm Current:dn2|520,crow|A cockerel can tell when the sun is about to rise.|In English this fish is called a sunfish. It is the same fish as the moonfish!`;
export const SP = {}; export const IDS = [];
R.trim().split('\n').forEach(l => {
  const [id, name, la, se, ls, ss, line, reg, when, way, skill, snack, rare, lm, sm, voice, lf, sf] = l.split('|'), mv = s => s.split(',').map(m => { const [n, k] = m.split(':'); return { n, k, ...MOVE[k] }; });
  SP[id] = { id, name, land: { animal: la, st: ls, mv: mv(lm), fact: lf }, sea: { animal: se, st: ss, mv: mv(sm), fact: sf }, line: +line, reg: reg.split(',').filter(Boolean), when, way, skill, snack, rare: +rare, voice: [+voice.split(',')[0], voice.split(',')[1]] }; IDS.push(id);
});
// Snarls: knots that shook loose from the moon's string and went bad. Not animals, so they are not in the guidebook. Soggy string is floppy string: in the sea they lose more health.
// id | name | land style | sea style | flip line | land moves | sea moves | region | strength | health | hat | colour | what is true about the real knot
const K = `
snarl|Snarl|B|S|3|Whip:hit,Yank Up:up2|Flop:hit,Yank Down:dn2
granny|Granny Knot|B|S|3|Wag a Finger:hit,Yank Up:up2|Wet Slap:hit,Pull Tight:powd|kite|1.05|62|beanie|#b06ac8|A granny knot is what you get when you tie a reef knot the wrong way round. It slips, and sailors tut at it.
sid|Slipknot Sid|S|W|2|Lasso:daz,Yank Up:up2|Slither:sipd,Wet Slap:hit|kelp|1.25|74|captain|#5a9a4a|Pull one end of a slipknot and it gets tighter. Pull the other end and it falls apart.
bow|Beau the Bow|W|B|4|Show Off:pow,Loop the Loop:up2|Ribbon Whip:hit,Swish Down:dn2|coral|1.3|76|flower|#f07aa8|You know this knot! A bow is how most people tie their shoelaces.
eight|Figure-Eight Fred|S|B|3|Round and Round:daz,Yank Up:up2|Wet Slap:big,Pull Tight:powd|mirror|1.5|92|party|#8aa4d8|Climbers trust the figure-eight knot to hold them on a cliff. It looks just like the number 8.
shank|The Sheepshank|B|W|4|Hoof It:big,Yank Up:up2|Woolly Wrap:gd,Swish Down:dn2|stairs|1.55|96|pot|#d8b45a|A sheepshank makes a long rope shorter without cutting it.
clove|Clove Hitch|W|S|3|Grab:sip,Yank Up:up2|Barnacle Bash:hit,Yank Down:dn2|lost|1.7|108|captain|#8a7a6a|On old sailing ships, the rope ladders were tied with hundreds of clove hitches.
fist|The Monkey's Fist|B|B|3|Knuckle Down:big,Pull Tight:powu|Splash Punch:hit,Yank Down:dn2|ember|1.85|120|crown|#e8693a|A monkey's fist is a round, heavy knot. It helps sailors throw a rope from a ship to the shore.
hitch|Half Hitch|S|W|4|Frosty Flick:hit,Yank Up:up2|Shiver:daz,Yank Down:dn2|frost|1.95|128|beanie|#7ac8e0|One half hitch is a weak knot. Two half hitches together are a strong one.
gordian|The Gordian Knot|W|B|3|Tangle Up:pow,Yank Up:up2|Deep Squeeze:sip,Yank Down:dn2|dim|2.1|150|wizard|#6a5ad0|An old story says nobody could undo the Gordian Knot. Then a king called Alexander cheated, and cut it with his sword.`;
export const KNOTS = [];
export const STARTERS = ['cat', 'dog', 'hedge'];
export const NAMES = 'Biscuit Pickle Mango Button Pebble Waffle Noodle Acorn Marble Bramble Toffee Dumpling Figgy Socks Pancake Wellie Crumpet Pudding Bean Tuppence Clover Sprout Tango Domino Muffin Rocket Pippa Olive Maple Nacho Bubbles Skipper Ziggy Dot Truffle Bandit Sunny Misty Rolo Kiwi Peach Barnaby Hazel Moss Flapjack Tilly Ravioli Peanut Custard Jellybean Scout Wobble Zuzu Bao Coco Tofu Chutney Banjo Fern Plum'.split(' ');
export const MEM = [
  ['Flipped together', 'Let the tide change it while it walks with you.'], ['Show-offs', 'Win 3 splash-offs side by side.'], ['Favourite snack', 'Give it the snack it loves most.'], ['A long walk', 'Travel 1 kilometre together.'], ['A wish come true', 'Take it to the place it dreams about.'],
];
export const SNUGS = { snug: { n: 'Snug', c: '#e8b48a', d: 'An empty shell, just the right size for a friend.' }, cosy: { n: 'Cosy snug', c: '#c88ae0', d: 'Lined with moss. Breathing together is easier.' }, pearl: { n: 'Pearl snug', c: '#e8f0ff', d: 'So comfy that one good breath is enough.' } };
export const HATS = { party: ['Party hat', 20], crown: ['Paper crown', 40], beanie: ['Bobble hat', 25], flower: ['Flower', 15], captain: ['Captain hat', 45], wizard: ['Wizard hat', 60], bow: ['Bow', 15], pot: ['Saucepan', 30] };
export const COATS = { yellow: ['Yellow', '#f2b81e', 0], red: ['Red', '#d9402e', 25], sky: ['Sky blue', '#3a8fd8', 25], green: ['Green', '#4a9a4a', 25], pink: ['Pink', '#ee7aa8', 25], purple: ['Purple', '#7a54b8', 25], stripy: ['Stripy', '#ffffff', 60], star: ['Starry night', '#1c2450', 90] };

K.trim().split('\n').forEach(l => { const [id, name, ls, ss, line, lm, sm, reg, pow, hp, hat, c, fact] = l.split('|'), mv = s => s.split(',').map(m => { const [n, k] = m.split(':'); return { n, k, ...MOVE[k] }; }); SP[id] = { id, name, knot: 1, land: { animal: 'dry knot', st: ls, mv: mv(lm) }, sea: { animal: 'soggy knot', st: ss, mv: mv(sm), soft: 1 }, line: +line, reg: [], voice: [reg ? 95 : 150, 'growl'], skill: null }; if (reg) KNOTS.push({ id, reg, pow: +pow, hp: +hp, hat, c, fact }); });
// Auntie, the whale who is also a bus. She is a Flipkin like the rest, but both of her shapes are whales: one for the sea and one for the sky.
// 'auntie' is the full-sized one you battle: three moves to a shape, and a Deep Breath is always followed by her Great Wave. 'whale' is the same whale once she has joined you, small until you climb on.
const W = (la, ls, lm, sa, ss, sm) => ({ land: { animal: la, st: ls, mv: lm, fact: 'A whale’s nearest living cousin on dry land is the hippo. Long, long ago, whales had legs, and walked.' }, sea: { animal: sa, st: ss, mv: sm, fact: 'Humpback whales sing songs that go on for hours, and they learn new ones from each other.' }, line: 3, reg: ['kite'], when: 'a', way: 'show', skill: 'ride', snack: 'crisp', rare: 0, voice: [98, 'sing'] }), mv = (n, k) => ({ n, k, ...MOVE[k] });
export const BREATH = { n: 'Deep Breath', k: 'breath', c: 1, g: 10 }, WAVE = { n: 'GREAT WAVE', k: 'wave', pw: 18, t: 2 };
export const MYWAVE = { ...WAVE, pw: 24 }; // hers on your side: two turns' work, so it hits about as hard as two ordinary moves
const SKY = [{ n: 'Cloud Bump', k: 'bump', pw: 11, x: 1 }, mv('Rain Dance', 'up2'), BREATH], DEEP = [mv('Tail Slap', 'hit'), mv('Low Song', 'dzd'), BREATH];
SP.auntie = { id: 'auntie', name: 'Auntie', boss: 1, ...W('sky whale', 'B', SKY, 'sea whale', 'W', DEEP) };
SP.whale = { id: 'whale', name: 'Auntie', whale: 1, ...W('sky whale', 'B', SKY, 'sea whale', 'W', DEEP) };
export const AUNTIE = { pow: 2.1, hp: 320 }; SP.whale.hp = AUNTIE.hp; /* as much health as when you fought her. But hers does not fill up again between splash-offs: see rest() in wild.js */
