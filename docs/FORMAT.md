# The day file (format 3)

One JSON file: UTF-8, plain text only, curly quotes “ ” ’, no HTML, no * or ". Save it with python3's json module and `ensure_ascii=False`. docs/gold-thread.json holds six whole lessons: copy the shape, never the words.

## The day
```json
{"fmt": 3, "date": "2027-01-03", "updated": "2027-01-03T07:20:00+05:30",
 "path": {"name": "When to let go", "open": "Everybody tells you not to give up. This thread is about the other skill.",
          "next": {"idea": "what answers the last question", "s": [["Publisher", "https://the page you opened"]]}},
 "posts": [six lessons in the order of the thread, then 4 or 5 short posts, the poem last],
 "hello": "spoken first line", "bye": "spoken last line",
 "mkt": {"rows": [{"l": "Sensex", "v": "82,179.20", "ch": "−0.95%", "d": "2027-01-01", "s": [two page addresses]}, ...]}}
```
`mkt` is the table on Explore, in this order: Sensex, Nifty 50, USD/INR (₹, the closing rate), Gold (COMEX, $ an ounce, the nearest contract that hasn’t run out) and Brent ($ a barrel). A row is the last close (`v`), its change (`ch`), the day it closed (`d`: the last day that market was open) and in `s` two pages from different sites showing that figure. Never a price from an open market.

## A lesson
| field | what goes in |
|---|---|
| key | short name: small letters, digits, hyphens. Never used before |
| sub | "lesson" |
| topic | its id in lib/topics.json: micro, psych, veda ... |
| voice | overheard (always for veda), story, friend or quiet |
| mood | light, warm, calm, tense or grim, honestly |
| idea | the point in a few plain words, as you'd file it, 16 at most |
| top | its name, 60 characters at most, no number: "The ticket you’ve already paid for", never "How sunk costs shape us" |
| turn | how it begins: one or two short paragraphs, 20 to 75 words. They stand on Home too, and the lesson goes on from there |
| body | the lesson after that: a list of paragraphs and the pieces below |
| line | the one line they keep, up to 115 characters, not said before |
| ask | the question it leaves, 30 to 230 characters, one to three sentences, ending in "?" |
| answer | the sentence of **this** lesson that answers the question before it, copied exactly. The day's first lesson has it when a question was waiting |
| origin | {"who": "Hal Arkes and Catherine Blumer, Ohio University", "y": 1985, "what": "The psychology of sunk cost", "p": 1}: who found, wrote or did it and where they worked, as the work's own first page says, the year (−300 for 300 BCE; none for a scripture), the work, and which page in `s` it is |
| s | 1 to 5 pages you opened: ["what it is, in plain words", "https://the exact page"] |
| read | how much of each page you read, in the same order: "whole", "part" or "summary". The reader sees it |
| proof | [[1, "the page's own words"], ...]: at least four (a verse counts as two), copied exactly, 2 to 60 words, where 1 is the first page in `s`. Every number in digits stands in one |
| scene | how it opens: docs/SCENES.md |
| tell | the lesson told aloud. Below |

### The pieces of a body
A paragraph is a plain string, 80 words at most. {word\|what it means} explains a word. Between paragraphs, where they help:
```json
{"h": "Counting the stubs"}
{"who": "Krishna", "at": "Gita 18.11", "u": "https://the page of this very verse", "lines": ["न हि देहभृता शक्यं", "..."], "roman": ["na hi dehabhṛtā śakyaṃ ..."],
 "en": "our own plain wording", "lit": "that page's translation, word for word", "big": true}
{"who": "Martin Shubik", "q": "A total of payments between three and five dollars is not uncommon.", "by": "1971", "p": 2}
{"say": "Your cousin", "t": "Ninety-five."}
{"pick": "You’re at a hundred. Would you rather lose a hundred, or ten?", "o": [["I’m stopping", "what you say to that"], ["A hundred and ten!", "what you say to that"]]}
{"photo": {a photo, below}, "cap": "what to look at in it"}
```
- **h:** a heading named after a thing in this story, at most five, never "Background" or "Why it matters". Never first or last.
- **who with lines:** somebody in a scripture speaks. `big` for the one or two verses that should have the screen to themselves, `shaken` for somebody who trembles. At least two in an overheard lesson.
- **who with q:** a real person's own words, 32 at most, from page `p`, and the same words in `proof`.
- **say:** the friend's voice only: a line that somebody of **your own scene** calls out (You, Your cousin). Never a “student in group two” or a “shopkeeper, 1661”: beside real history it reads as a true quote.
- **pick:** one a lesson, two or three answers, and each answer teaches.
- A real photo only of the thing itself. At most one.

### A drawing
At most two in a lesson; in a day at least two, and three lessons with something to look at or choose. `cap` says what to see in it, never what it is. Its numbers stand in a proof, or it says `"invented": true`. No drawing repeats the sentence beside it.
```json
{"fig": "bars", "rows": [["Potassium", 70.1], ["Calcium", 10.9]], "suf": "%", "of": 100, "cap": "..."}
{"fig": "pairs", "cols": ["First five plays", "Last five"], "rows": [["Full price", 4.11, 2.28], ...], "cap": "..."}
{"fig": "line", "x": "minutes", "y": "berries", "pts": [[0, 0], [4, 9], [8, 24]], "mark": [5, "go now"], "cap": "..."}
{"fig": "turns", "names": ["You", "Your cousin"], "v": [80, 85, 90, 95], "pre": "₹", "mark": [100, "what it is worth"], "cap": "..."}
{"fig": "share", "n": 14, "of": 50, "yes": "ended in a fight", "no": "one of them walked away", "cap": "..."}
{"fig": "chain", "nodes": ["you", "the work", "the fruit"], "rows": [["Let go because it hurts", 1, "cut"], ["Let go of the fruit", 2, "cut"]], "cap": "..."}
{"fig": "years", "rows": [[-320, "what happened"], [1905, "..."], [1971, "..."]], "cap": "..."}
```
bars: how much of each (2 to 7). pairs: the same things before and after (1 to 4). line: how something grows or falls (3 to 24 points). turns: two who answer each other (4 to 20). share: some out of all. chain: which link breaks: 1 is the first link, 0 none, and "cut", "knot" or "whole". years: what came after what (3 to 7).

## A short post
| field | what goes in |
|---|---|
| key, mood, idea, scene | as above |
| sub | news, ai, sport or power, and last shayari or poem |
| top | the ordinary side, up to 150 characters: what a person sees or does, no figure, never the news itself. Not “India cut the duty on Scotch to 71.1%” but “The Scotch at your shop costs what it did in December.” |
| turn | 1 to 3 paragraphs, 40 to 90 words together, at most three figures |
| line | up to 115 characters |
| more | 2 or 3 paragraphs, 60 to 120 words together |
| s, proof | 1 to 4 pages; news needs two different sites. The sentence your turn stands on, and every figure on its face, in `proof` |
| ph | a real photo, for news and sport whenever a free one exists |
| after, new | when a story continues: the earlier post's key, and one short line on what changed |
| tell | below |
| verse | the poem. Below |

## The poem’s verse
```json
{"by": "Mirza Ghalib", "years": "1797–1869", "year": 1869,
 "lines": ["मौत का एक दिन मुअय्यन है", "नींद क्यूँ रात भर नहीं आती"],
 "roman": ["Maut ka ek din muayyan hai", "Neend kyun raat bhar nahin aati"],
 "en": "The day of death is fixed. Then why does sleep not come all night?"}
```
For shayari, `words` explains each hard word: [["मुअय्यन", "fixed, settled", "from Arabic"], ...], letter by letter as it stands in `lines`.
Hindi and Urdu lines are in Devanagari with `roman`; English poems have none. `year` is when the lines were first published, or the poet's last year, or for an English translation its own year, and must be before 1929. A translated verse has `tr`: "Edward FitzGerald, 1859" (also before 1929) or "Sutras" for our own. Print the wording of that year. End where the thought ends.
Find the lines on two different sites under this name and follow the better page letter by letter. For a poet marked NO LINES, write lines of our own on their idea, set `own`: true, and say in more that the lines are ours.
In `tell.say`, a Hindi or Urdu verse is spoken word for word. Of an English poem, speak at least the line the post rests on.

## Told aloud
```json
{"tone": "friend", "turn": 1, "say": ["first paragraph", "second", "..."],
 "s": [["Publisher", "https://a page opened only for this"]], "proof": [[1, "the page's own words"], [3, "..."]]}
```
`say`: 2 to 9 short paragraphs, no digits, no quote marks but “ ”. `turn`: the paragraph where the underside starts, counting from 0. `s`: up to two more pages, or leave it out. In `proof` the pages are counted through the post's `s` and on into this one; a lesson needs none beyond its own, and a short post told for more than forty seconds brings one more true thing, with its proof here. tone: verse for an overheard lesson, poem for the poem, sad for any other grim one, play only when mood is light, news, friend or story.
An overheard lesson says one of its verses, `lines` copied letter by letter, in a paragraph of its own. A lesson's last paragraph holds its question.

## A photo
Look on Wikimedia Commons for the thing itself (the person, the ground, the street), never a stand-in.
https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=Eden%20Gardens%20stadium&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=960&format=json
```json
{"u": "thumburl, its 960px size, nothing after the ?", "w": 960, "h": 640, "by": "Artist, plain name", "lic": "CC BY-SA 4.0", "pg": "descriptionurl", "alt": "what the photo shows, 20 to 160 characters"}
```
The address may be on upload.wikimedia.org or thumb.wikimedia.org. Allowed: CC0, Public domain, CC BY, CC BY-SA, OGL 3. If your tool can’t open Commons, try https://images-api.nasa.gov/search?q=PLACE&media_type=image (the file on images-assets.nasa.gov, `pg` https://images.nasa.gov/details/ID, `lic` "NASA (public domain)"). `w` and `h` are the file’s own, never swapped. Nothing hurt or dead, no maps, charts or scans, no photo we've used before. Not allowed: India's government licence (GODL). If the photo is of another day, `alt` says the year. No honest photo, or only one that jars? Leave it out.
