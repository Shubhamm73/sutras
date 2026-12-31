# Scenes: how a post opens
A scene is one ordinary thing and its underside. It stays on screen while the reader scrolls: they see the ordinary thing with `top`, and as they reach `turn` it opens and the other thing appears.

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

A wrong or missing scene never breaks a post: the app picks one.

## How to choose, in this order
1. Take the one object in `top` that a reader could touch. That is **a**. (“Your mother counts whistles”: cooker.)
2. Take the one object the `turn` is really about. That is **b**. (Hotter water: thermometer.) If it is a feeling, take the thing that stands for it: a lock, a knot, a puppet, a bare tree.
3. Pick the way whose sentence below is true of this post. If two fit, take the one nobody has used today.
4. Look at it with no words: would a stranger guess there is more to this thing than they thought? If b only repeats a, or is only pretty (a sun under a cup), choose again.

Never the same way more than 3 times in a day, a thing twice in a day (people may return), a pair twice in a month.

## The nine ways
| how | the sentence that must be true | what the reader sees | example |
|---|---|---|---|
| shadow | It says one thing and means another | a stands in a lit room. Its shadow on the wall grows into b | person-suit, person-low: he said he was fine |
| over | It is the opposite of what it looks like | the whole picture turns over like a coin, and b was standing on the other side all along | person-suit, puppet: the boss has a boss |
| opens | This is what is in it | the thing splits down the middle, or its lid comes off, and b stands in the light inside | phone, banknote: your free app |
| under | What you see is the small part | the picture sinks through the floor, and b was below it | raindrops, germs: the smell of rain |
| behind | Someone or something bigger is behind it | we step back, a turns small, and b stands huge behind it | pawn, king |
| inside | This is what he or it carries within | a goes dark, and b lights up in its chest | person-stand, birdcage. Best with a person, robot, phone or house, and a small b |
| reaches | Something far away touches your home | a line of light runs along the ground from a to b, and b lights up | tanker, cooker: oil and your gas bill |
| counts | It is so many out of so many | a row of the same thing, and n of them light up | person-stand, 3 of 10. `of` is 20 at most. With a b, n of them turn out to be b |
| still | There is nothing to turn. Stand here a moment | only the light rises, slowly. **Every grim post uses this** with light grey | mine-tower |

## A post with a real photo (`ph`)
The photo is the ordinary side, so there is no `a`. Either name what it opens to: `"scene": {"b": "hourglass", "light2": "sun"}`, and the photo’s lower half melts into the light while that thing rises in front of it. Or point at the detail everyone missed: `"scene": {"focus": [30, 45]}` (percent from the left, percent from the top), and the light closes in on it. Do that only if you have looked at the picture.

## Things (a and b)
**People:** person-stand, person-walk, person-run, person-sit, person-think, person-low, person-phone, person-suit, person-kurta, person-old, person-read, person-point, person-push, person-climb, worker, couple, parent-child, family-table, two-talking, tug, puppet, rope-walker, queue, crowd, people-walking.

**Cricket and games:** batter, bowler, bat-and-ball, cricket-ball, stumps, helmet, floodlight, stadium, trophy, medal, pawn, pawns, king, seesaw, spinning-top, kite, dumbbell.

**Kitchen and home:** cooker, pot, clay-pot, tiffin, chai, cup, kettle, rice, roti, samosa, empty-plate, packet, biscuits, basket, banana, melon, fridge, sofa, bed, chair, tv, window, door, lamp-post, lantern, diya, candle, match, matchbox, tap, umbrella, birdcage, stairs, ladder, house, brick-wall, fence.

**Things people carry, want and show:** phone, laptop, camera, headphones, wallet, briefcase, suitcase, shoe, shirt, ring, gift, crown, mirror, mask, two-masks, key, lock, clock, hourglass, bell, calculator, receipt, price-tag, banknote, coin, coins, newspaper, envelope, book-open, books, quill, exam-paper, magnifier, microscope, telescope, compass, needle, spool-of-thread, knotted-thread, knot, chain, loom, drum, tabla, sitar, mic, pills, thermometer, battery, bulb, magnet, flask, prism, sword.

**Signs of what is really meant:** heart, brain, eye, tooth, hand, speech-bubble, search-box, map-pin, signpost, flag, anchor, hook, mousetrap, spider-web, dominoes, scales, weighing-scale, gears, gavel, ballot-box, podium, empty-plinth, globe, cubes, crates, mosaic, pigeonholes, bolt, flame, sun, raindrop, cloud.

**Machines, places and power:** car, bus, truck, banana-truck, rickshaw, scooter, cycle, train, plane, drone, satellite, spaceship, missile, launchpad, cargo-ship, tanker, steamer, sailboat, rowboat, submarine, tank, cart, factory, pumpjack, barrel, pipes, pylon, turbine, windmill, radio-mast, crane, mine-tower, servers, chip, robot, network, decision-tree, skyline, village, market, bank, parliament, temple, mosque, gate, ruins, lighthouse, howrah-bridge, mri.

**Nature and science:** tree, bare-tree, banyan, palm, pines, roots, sprout, leaf, flower, reeds, mushrooms, nest, egg, birds, crow, bat, bee, butterfly, butterflies, ant, snake, turtle, fish, whale, octopus, reef, cat, dog, cow, sheep, elephant, iceberg, volcano, wave, raindrops, balloon, party-balloon, germs, virus, dna, neuron, molecule, atom, planet.

person-low sits on the floor, head on knees. raindrops is rain on cracked earth. tug is two people pulling a rope. sun is a bright disc, also a full moon. Lids that come off in “opens”: cooker, pot, clay-pot, tiffin, kettle, gift, ballot-box.


## Lights
sun, dawn (peach), dusk (warm orange), ember (hot orange), flame, lamp (yellow), gold, copper, river (teal), sea (deep blue), ice (pale blue), rain (grey blue), steel (cold white), moon, leaf, moss, glass (sea green), rose, plum, brick, red, violet, paper, grey (for grief).
Warm (lamp, dusk, dawn, flame) for people and home. Cold (steel, ice, rain, moon) for the polite surface of things. Going from cold to warm feels like the truth coming out. red and brick only for danger or anger. grey only for grief.

## Places
table (plain and dark, safe for any object), room, street, city, hall (power and offices), stage, racks (servers), hills, field, forest, desert, water, deep (under the sea), night, space (nothing to stand on), aurora, doors (a lift or doorway).

