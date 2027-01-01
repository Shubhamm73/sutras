# The day file (format 3)

One JSON file: UTF-8, plain text only, curly quotes “ ” ’, no HTML, no * or ". Save it with python3's json module and `ensure_ascii=False`. docs/gold.json holds 30 whole posts: copy the shape, never the words.

## The day
```json
{"fmt": 3, "date": "2026-12-25", "updated": "2026-12-25T07:20:00+05:30",
 "posts": [20 posts in reading order, and any extra ones for the reserve after them],
 "tomorrow": {"t": "Tomorrow: why nobody in your family will take the last samosa.", "idea": "the last piece on the plate", "s": [["Publisher", "https://the page you opened"]]},
 "hello": "spoken first line", "bye": "spoken last line",
 "dropped": "why yesterday's promise was let go; leave it out when you keep it",
 "mkt": {"rows": [{"l": "Sensex", "v": "82,179.20", "ch": "−0.95%", "d": "2026-12-24", "s": [two page addresses]}, ...]}}
```
`mkt` is the table on Explore, in this order: Sensex, Nifty 50, USD/INR (₹, the closing rate), Gold (COMEX, front month, $ an ounce) and Brent ($ a barrel). A row is the last close (`v`), its change (`ch`), the day it closed (`d`: the last day that market was open) and in `s` two pages from different sites showing that figure. Never a price from an open market.

## A post
| field | what goes in |
|---|---|
| key | short name: small letters, digits, hyphens. Never used before |
| sub | shloka, shastra, man, shayari, poem, book, saying, people, ai, sport, power, news or world |
| do | shloka, shastra and man: one small act for today, one sentence, up to 140 characters |
| corner | world: physics, chemistry, body, made things ... in small letters |
| idea | the point in a few plain words, as you'd file it ("men’s friendships last on doing things together"). |
| mood | light, warm, calm, tense or grim. A death in the news is never light |
| top | the ordinary side, up to 150 characters |
| turn | a list of 1 to 3 paragraphs, about 40 to 90 words together |
| line | the sutra, up to 115 characters |
| more | a list of 2 or 3 paragraphs, about 60 to 120 words together. One may be a question the reader taps: {"q": "...", "a": "..."}, never on a grim post or one with a verse. At most two hard words, explained like this: {fiscal deficit\|What the government spends beyond what it earns.} |
| tell | the story told aloud. Below |
| s | 1 to 4 pages you opened: ["Publisher", "https://the exact page"]. News: two different sites |
| second, floors, thread, world, when, try, real | below, More than the briefing |
| proof | [[1, "the page's own words"], ...] where 1 means the first page in s. Copy exactly, 3 to 60 words, the sentence your turn stands on, and every figure on the face must be in one (or be a year in the page's address). |
| scene | how the post opens: docs/SCENES.md |
| ph | a real photo, for news and sport whenever a free one exists |
| after, new | when a story continues: the earlier post's key, and one short line on what changed. |
| kept | true, on the one post that keeps yesterday's promise |
| who, work | book: the author and the title, with `shelf`: "self-help", "novel", "biography" or "ideas". saying: who can be shown to have said it first, or "Nobody knows", and where it stands |
| work, at | shastra: the text, and where in it: "Arthashastra", "2.9"; "Rig Veda", "10.34" |
| verse | shloka, shayari and poem, and a shastra if you like. Below |

## A verse
```json
{"by": "Mirza Ghalib", "years": "1797–1869", "year": 1869,
 "lines": ["मौत का एक दिन मुअय्यन है", "नींद क्यूँ रात भर नहीं आती"],
 "roman": ["Maut ka ek din muayyan hai", "Neend kyun raat bhar nahin aati"],
 "en": "The day of death is fixed. Then why does sleep not come all night?"}
```
For a shloka: {"by": "Bhagavad Gita", "at": "6.35", "lines", "roman", "en"} and no years; `en` is our own plain words. A Veda's lines stand without the accent strokes.
`words`, for shloka and shayari: [["निवातस्थो", "standing where there’s no wind", "नि, without; वात, wind; स्थ, standing"], ...], each word letter by letter as it stands in `lines`, its meaning in a few words, and what it is made of or where it comes from, if you know.
Hindi and Urdu lines are in Devanagari with `roman`; English poems have none. `year` is when the lines were first published, or the poet's last year, and must be before 1929. A translated verse has `tr`: "Edward FitzGerald, 1859" (also before 1929) or "Sutras" for our own. Print the wording of that year. End where the thought ends.
Find the lines on two different sites under this name and follow the better page letter by letter. For a poet marked NO LINES, write lines of our own on their idea, set `own`: true, and say in more that the lines are ours.
In `tell.say`, a Hindi, Urdu or Sanskrit verse is spoken word for word, a shloka's lines in a paragraph of their own: the voice recites that paragraph as Sanskrit. Of an English poem, speak at least the line the post rests on.

## More than the briefing
```json
"second": {"kind": "disagrees", "top": "...", "turn": ["..."], "line": "...",
  "s": [["Publisher", "https://a page opened for it"]], "proof": [[2, "the page's own words"]]},
"floors": [{"ask": "Was it the only one?", "top", "turn", "line", "s", "proof"}, {"ask": "Then how does the sea build one?", ...}],
"thread": {"name": "Your brain, behind your back", "to": "an-older-key", "join": "one line on what this post does to that one"},
"world": {"in": "sea", "sh": "Under the ice", "say": "one or two sentences that tell it to somebody passing", "after": "key-of-a-stop"},
"when": {"y": 1841, "at": "London", "what": "A tin that goes bang is strapped to a rail"},
"try": {"kind": "guess", "ask": "How fast does it go?", "min": 0, "max": 20, "a": 2.5, "suf": "km/h", "say": "what they learn"},
"real": {"u", "w", "h", "by", "lic", "pg", "alt", "what": "what the reader sees, in one line"}
```
second: `top`, `turn` (one or two paragraphs, 35 to 70 words) and `line` as in a post. Up to two pages of its own in `s`; in `proof` the pages are counted through the post's `s` and on into this one. It opens on the post's picture; add `scene` only for a better one.
floors: a list of two, each like `second`, with `ask` (70 characters) in place of `kind`. Its pages are counted through the post’s `s` and then its own only.
world: `in` and `after` from `--brief`; `sh` leads in (36 characters), `say` has 190 and names the month if it will age. The post’s `top` and scene stand there too. One post a day for each world.
when: BCE years are negative. `what` stands beside other years, so it names who and what.
try: a guess has `pre` or `suf` for the unit, and `a` is the true number. A pick has "o": [["what they choose", "what comes of it"], ...], 2 to 4, each worked out from the page. taps has "tune" (jingle-bells, happy-birthday, twinkle, ode-to-joy, wedding-march, frere-jacques, mary-lamb), "o": the names to choose from, "a": the place of the right one, from 0, and `say`.
real: a photo as below, of the thing itself, on a post without `ph`.
On a Sunday the day has "week": {"top", "text": 3 to 6 paragraphs, 150 to 250 words, "line", "keys": the 3 to 5 posts of the last seven days it joins}. They stand under it, so don’t retell them.

## Told aloud
```json
{"tone": "friend", "turn": 1, "say": ["first paragraph", "second", "..."],
 "s": [["Publisher", "https://a page opened only for this"]], "proof": [[1, "the page's own words"], [3, "..."]]}
```
`say`: 2 to 9 short paragraphs, no digits, no quote marks but “ ”. `turn`: the paragraph where the underside starts, counting from 0. `s`: up to two more pages, or leave it out. In `proof` the pages are counted through the post's `s` and on into this one: with two pages in the post, 3 is the first here. tone: verse for a shloka, poem for every shayari and poem, sad for any other grim post, play only when mood is light.

## A photo
Look on Wikimedia Commons for the thing itself (the person, the ground, the street), never a stand-in.
https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=Eden%20Gardens%20stadium&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=960&format=json
```json
{"u": "thumburl, its 960px size, nothing after the ?", "w": 960, "h": 640, "by": "Artist, plain name", "lic": "CC BY-SA 4.0", "pg": "descriptionurl", "alt": "what the photo shows, 20 to 160 characters"}
```
The address may be on upload.wikimedia.org or thumb.wikimedia.org. Allowed: CC0, Public domain, CC BY, CC BY-SA, OGL 3; also Unsplash, Pexels and NASA images. Nothing hurt or dead, no maps, charts or scans, no photo we've used before. Not allowed: India's government licence (GODL). If the photo is of another day, `alt` says the year. No honest photo, or only one that jars? Leave it out.
