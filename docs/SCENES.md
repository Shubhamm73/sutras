# Scenes: how a post opens (APP, 24 Dec 2026, v1)
A scene is one ordinary thing and its underside. It stays on screen while the reader scrolls: they see the ordinary thing with `top`, and as they reach `turn` it opens and the other thing appears. So a scene is the post told a second time, without words.

**The same names as a list for the checker: `scenes.json` beside this file** (it goes to `lib/scenes.json` in the repo; APP owns it).

## What to write
```json
"scene": {"how": "opens", "a": "cooker", "b": "thermometer", "light": "steel", "light2": "ember"}
```
| field | what | needed |
|---|---|---|
| how | how it opens: one of the nine ways below | yes |
| a | the ordinary thing, the one in `top` | yes |
| b | the underside, the one in `turn` | yes, except still. In counts only if it is true |
| light, light2 | the colour before and after. Two different ones make the turn felt | light2 may be left out |
| place | where a stands | may be left out: a plain dark surface |
| n, of | counts only: 3 of 10 people | counts only |

A wrong or missing scene never breaks a post: the app picks one from the words, the subject and the mood. A chosen one is always better.

## How to choose, in this order
1. Take the one object in `top` that a reader could touch. That is **a**. (“Your mother counts whistles”: cooker.)
2. Take the one object the `turn` is really about. That is **b**. (Hotter water: thermometer.) If it is a feeling, take the thing that stands for it: a lock, a knot, a puppet, a bare tree.
3. Pick the way whose sentence below is true of this post. If two fit, take the one nobody has used today.
4. Look at it with no words: would a stranger guess there is more to this thing than they thought? If b only repeats a, choose again.

Never use the same way more than 3 times in a day, or the same pair twice in a month.

## The nine ways
| how | the sentence that must be true | what the reader sees | example |
|---|---|---|---|
| shadow | It says one thing and means another | a stands in a lit room. Its shadow on the wall grows into b | person-suit, person-low: he said he was fine |
| over | It is the opposite of what it looks like | the whole picture turns over like a coin, and b was standing on the other side all along | person-suit, puppet: the boss has a boss |
| opens | This is what is in it | the thing splits down the middle, or its lid comes off, and b stands in the light inside | phone, banknote: your free app |
| under | What you see is the small part | the picture sinks through the floor, and b was below it | raindrops, germs: the smell of rain |
| behind | Someone or something bigger is behind it | we step back, a turns small, and b stands huge behind it | pawn, king |
| inside | This is what he or it carries within | a goes dark, and b lights up in its chest | person-stand, birdcage. Best with a person, robot, phone, house, clay-pot, and a small compact b. A crowd or a train is too wide for a chest: use shadow |
| reaches | Something far away touches your home | a line of light runs along the ground from a to b, and b lights up | tanker, cooker: oil and your gas bill |
| counts | It is so many out of so many | a row of the same thing, and n of them light up | person-stand, 3 of 10. `of` is 20 at most: more would be too small to see. For a big number, use 1 of 10. With a b, n of them turn out to be b, and the rest light up: person-phone, robot, 2 of 3 |
| still | There is nothing to turn. Stand here a moment | only the light rises, slowly. **Every grim post uses this** with light grey | mine-tower |

## A post with a real photo (`ph`)
The photo is the ordinary side, so there is no `a`. Either name what it opens to: `"scene": {"b": "hourglass", "light2": "sun"}`, and the photo’s lower half melts into the light while that thing rises in front of it. Or point at the detail everyone missed: `"scene": {"focus": [30, 45]}` (percent from the left, percent from the top), and the light closes in on it. Do that only if you have looked at the picture. With neither, or on a grim post, the light simply settles on the photo.

## Things (a and b)
**People:** person-stand, person-walk, person-run, person-sit, person-think, person-low, person-phone, person-suit, person-kurta, person-old, person-read, person-point, person-push, person-climb, worker, couple, parent-child, family-table, two-talking, tug, puppet, rope-walker, queue, crowd, people-walking.

**Cricket and games:** batter, bowler, bat-and-ball, cricket-ball, stumps, helmet, floodlight, stadium, trophy, medal, pawn, pawns, king, seesaw, spinning-top, kite, dumbbell.

**Kitchen and home:** cooker, pot, clay-pot, tiffin, chai, cup, kettle, rice, roti, samosa, empty-plate, packet, biscuits, basket, banana, melon, fridge, sofa, bed, chair, tv, window, door, lamp-post, lantern, diya, candle, match, matchbox, tap, umbrella, birdcage, stairs, ladder, house, brick-wall, fence.

**Things people carry, want and show:** phone, laptop, camera, headphones, wallet, briefcase, suitcase, shoe, shirt, ring, gift, crown, mirror, mask, two-masks, key, lock, clock, hourglass, bell, calculator, receipt, price-tag, banknote, coin, coins, newspaper, envelope, book-open, books, quill, exam-paper, magnifier, microscope, telescope, compass, needle, spool-of-thread, knotted-thread, knot, chain, loom, drum, tabla, sitar, mic, pills, thermometer, battery, bulb, magnet, flask, prism, sword.

**Signs of what is really meant:** heart, brain, eye, tooth, hand, speech-bubble, search-box, map-pin, signpost, flag, anchor, hook, mousetrap, spider-web, dominoes, scales, weighing-scale, gears, gavel, ballot-box, podium, empty-plinth, globe, cubes, crates, mosaic, pigeonholes, bolt, flame, sun, raindrop, cloud.

**Machines, places and power:** car, bus, truck, banana-truck, rickshaw, scooter, cycle, train, plane, drone, satellite, spaceship, missile, launchpad, cargo-ship, tanker, steamer, sailboat, rowboat, submarine, tank, cart, factory, pumpjack, barrel, pipes, pylon, turbine, windmill, radio-mast, crane, mine-tower, servers, chip, robot, network, decision-tree, skyline, village, market, bank, parliament, temple, mosque, gate, ruins, lighthouse, howrah-bridge, mri.

**Nature and science:** tree, bare-tree, banyan, palm, pines, roots, sprout, leaf, flower, reeds, mushrooms, nest, egg, birds, crow, bat, bee, butterfly, butterflies, ant, snake, turtle, fish, whale, octopus, reef, cat, dog, cow, sheep, elephant, iceberg, volcano, wave, raindrops, balloon, party-balloon, germs, virus, dna, neuron, molecule, atom, planet.

A few that need a word: person-low is someone sitting on the floor with their head on their knees. raindrops is rain falling on cracked earth. germs is bacteria seen close. tug is two people pulling a rope. empty-plinth is where a statue would stand. mine-tower is the wheel above a coal mine. match is a burning match. empty-plate is a wiped thali with its katori. mic on a stage is the moment everyone turns to you. sun is a plain bright disc, also a full moon. With a lid that comes off in “opens”: cooker, pot, clay-pot, tiffin, kettle, gift, ballot-box.

Need a thing that isn’t here? Use the nearest. Never invent a name.

## Lights
**sun** (midday gold), **dawn** (soft peach), **dusk** (warm orange), **ember** (hot orange), **flame** (candle orange), **lamp** (yellow room light), **gold** (deep gold), **copper** (copper brown), **river** (teal), **sea** (deep blue), **ice** (pale blue), **rain** (grey blue), **steel** (cold white), **moon** (moonlight), **leaf** (green), **moss** (dull green), **glass** (sea green), **rose** (pink), **plum** (mauve), **brick** (brick red), **red** (alarm red), **violet** (violet), **paper** (old paper), **grey** (no colour, for grief).
Warm (lamp, dusk, dawn, flame) for people and home. Cold (steel, ice, rain, moon) for the polite surface of things. Going from cold to warm feels like the truth coming out. red and brick only for danger or anger. grey only for grief.

## Places
**table** (a plain dark surface (safe for any object)), **room** (a room with a window), **street** (a street at night), **city** (a city skyline), **hall** (a pillared hall, power and offices), **stage** (a stage with one spotlight), **racks** (rows of servers), **hills** (hills), **field** (open field), **forest** (trees), **desert** (desert), **water** (sea or river), **deep** (under the sea), **night** (night with a moon), **space** (stars, nothing to stand on), **aurora** (northern lights), **doors** (a lift or doorway).

## The sample day, done this way
| post | scene |
|---|---|
| gym-excuse | `{"how": "shadow", "a": "person-phone", "b": "sofa", "light": "lamp"}` |
| un-woman-two-months | `{"b": "hourglass", "light2": "sun"}` |
| smell-of-first-rain | `{"how": "under", "a": "raindrops", "b": "germs", "light": "rain", "light2": "copper", "place": "field"}` |
| google-pays-apple | `{"how": "opens", "a": "phone", "b": "banknote", "light": "ice", "light2": "leaf"}` |
| batters-look-ahead | `{"how": "reaches", "a": "cricket-ball", "b": "eye", "light": "brick", "light2": "leaf"}` |
| chinakuri-divers-stop | `{"how": "still", "a": "mine-tower", "light": "grey", "place": "hills"}` |
| cooker-whistles | `{"how": "opens", "a": "cooker", "b": "thermometer", "light": "steel", "light2": "ember"}` |
| ai-never-leaves-a-blank | `{"how": "inside", "a": "robot", "b": "exam-paper", "light": "ice", "light2": "sun", "place": "racks"}` |
| friend-since-diwali | `{"how": "over", "a": "two-talking", "b": "person-stand", "light": "dusk", "light2": "moon", "place": "street"}` |
| tankers-hit-oil-falls | `{"b": "dominoes", "light2": "sea"}` |
| emperor-in-bed | `{"how": "shadow", "a": "crown", "b": "bed", "light": "gold", "light2": "dawn"}` |
| ghalib-neend-kyun | `{"how": "inside", "a": "person-low", "b": "clock", "light": "moon", "light2": "violet", "place": "night"}` |
| bahut-busy | `{"how": "over", "a": "person-suit", "b": "puppet", "light": "steel", "light2": "rose", "place": "hall"}` |
| ten-rupee-biscuit | `{"how": "opens", "a": "packet", "b": "biscuits", "light": "gold", "light2": "brick"}` |
| ai-great-idea | `{"how": "over", "a": "robot", "b": "mirror", "light": "ice", "light2": "rose"}` |
| crows-remember | `{"how": "behind", "a": "crow", "b": "mask", "light": "rain", "light2": "brick", "place": "forest"}` |
| sachin-no-cover-drive | `{"how": "shadow", "a": "batter", "b": "lock", "light": "leaf", "light2": "sun"}` |
| thoreau-went-home | `{"how": "behind", "a": "house", "b": "tiffin", "light": "leaf", "light2": "flame", "place": "forest"}` |
| rahim-the-knot | `{"how": "over", "a": "couple", "b": "knotted-thread", "light": "plum", "light2": "rose", "place": "water"}` |
| kenya-ebola-nothing-happened | `{"how": "opens", "a": "globe", "b": "empty-plinth", "light": "sea", "light2": "paper"}` |
