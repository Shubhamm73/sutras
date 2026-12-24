# Sutras quality rules

The bar every day must clear. `docs/DATA-SPEC.md` says what a day file may contain; this file says what makes a
day good. The daily run follows `DAILY-EDITION.md` and reads both files fresh on every run. Rules marked **[checked]** are enforced by
`scripts/check_day.py` or `scripts/render_check.mjs`; the rest need judgement and are listed again at the end
under "What the checkers cannot verify".

## 1. The feel

- The app should feel like a calm, well-made X-style timeline on black: one column, real stories, original
  pictures, numbers you can read at a glance. Never busy, never shouty, never a slideshow.
- Every card earns its place. If a story would not make a thoughtful friend say "oh, I didn't know that",
  it does not go in.
- Plain words. A 16-year-old should follow every headline and the first line of every story without
  looking anything up. Jargon is explained the first time it appears, in the same sentence.
- Headlines say what happened, in words and with no numbers (section 5): "The Fed raises rates again", not
  "Fed makes a move"; the figure goes in the text, picture or strip. No clickbait, no questions as headlines on
  news, no exclamation marks.
- No notifications, ever: no push, reminder, badge or permission prompt (Shubham, 20 Dec 2026).
- No read-aloud of single cards; the spoken briefing is the only audio (Shubham, 20 Dec 2026).
- Today is 12 new posts plus up to 3 review cards (Shubham, 20 Dec 2026).

## 1a. Insight on the card face (from 18 Dec) **[checked]**

Every card teaches before it is tapped, as market cards do. For news and world the face is the headline, the
first sentence of `b`, the picture and the fact tiles; for a lesson it is the hook and headline. The face line
gives the concrete what, who, where and how much (90 to 240 characters); 2 or 3 fact tiles with at least one
figure; `why` (at least 80 characters) says what it means and for whom; a composed picture labels at least 2
parts with the story's own facts so it reads as a diagram of what happened; a chart sets the key figure against
something (never a lone number about a side detail); a lesson hook states the insight, not only a question. No
stock phrases ("raises the stakes", "remains to be seen", "is being watched", "a reminder that") and no teasers
("read on", "here's why"). DAILY-EDITION.md "Insight on every card" has the full list and what went wrong on 17 Dec.

## 2. Facts and sources

- Every news, market and world fact is real and current, from pages actually read that day, with https
  sources. Never invent a number, quote or source. **[checked: https sources present; truth is not]**
- A claim from one side is reported as that side's claim ("Iran says…; the US says…"), never as fact.
- Numbers in a chart come from the card's sources. No illustrative numbers; ideas without numbers use
  `steps` or `quad`. **[checked: shapes and counts; values are not]**
- Times and dates in IST unless the story is about another place's local time, and then it says so.
- Markets: the close or level, the move, and why, in that order. Say which session ("Monday close").

## 3. Tone and respect

- `tone` matches the story honestly: `grim` for deaths and disasters, `tense` for conflict and risk,
  `steady` for routine, `hopeful` and `upbeat` only when the news is genuinely good.
- Grim and tense cards get no cheerful scenes, skies, poses or parts, and soft motion only (DATA-SPEC 7 lists the
  soft parts; checked from 18 Dec, for poems too). The checker also
  checks that `tone` and `mood` agree (a grim story is never `up`, an upbeat market is never `down`).
  **[checked]**
- Deaths, disasters and violence: name the place and the number, show the response (rescuers, aid), never
  the injured or dead. No gore, no faces of victims, no jokes.
- People are drawn with dignity: no caricature, no mocking features, skin tones from the kit's range chosen
  to fit the people in the story, never as a joke.
- Religion, caste, nationality, gender and politics: describe what happened and who said what. No sides, no
  sneering, no loaded words ("regime", "terror state") unless quoting someone and saying so.
- Real leaders and public figures appear as generic kit figures with a label and a flag, never as a likeness.

## 4. Pictures

- All art is original: drawn from the app's own kit of shapes. No photos, no copied artwork, no logos, no X
  or Twitter branding (the feel only). The owl mascot stays retired.
- Every news, markets and poem card has a picture planned from its own facts (`art`). A hero card (top 3 to 5
  news stories) gets its picture in the taller frame. **[checked]**
- Each picture is specific to its story: the place, the people, the object, the number. A G20 picture shows
  the venue, the leaders with their flags and who was missing; it is not a generic "summit" scene.
- Labels are short (≤ 22 characters), never overlap each other or a figure, and never run outside the frame.
  **[checked: length, frame and cut-off in Chrome, and the length of each quad box's text; other overlaps between labels are not]**
- Since 15 Dec (round 3) the app draws each picture as a line-art news graphic: lines, numbers and line
  icons only, no figures, characters or people (see DATA-SPEC 6.5). The `facts` tiles sit under the picture on
  the card face: make the first pair the number that matters most, short enough to read on a phone (value ≤ 14
  characters), and give `v` real numbers so the chart is not empty.
- Pictures never show a person or a likeness of one.
- Motion is calm: a picture draws once when its card settles on screen and then stays still. Nothing
  bounces, springs or loops.
- No picture, chart or composed scene identical to one from the last 7 days; a preset scene is used by at
  most 2 cards a day. **[checked]**

## 4a. Every picture says something (from 19 Dec) **[checked]**

Shubham, 18 Dec: pictures that are only "a design animated card" give the reader nothing. Every card's picture
carries one insight that belongs to its post: the line `see` drawn on it says what the picture shows and what that
means, and the chart or diagram beside it is the evidence. A lesson has a diagram of its idea (`v`: steps or four
boxes when there are no numbers), a poem a line drawing of its own image. The checker refuses a missing or cut
`see`, digits or a question in it, stock phrases and teasers, a lesson with no diagram, a chart the app can only
draw as an icon, a poem motif the app cannot draw and a quad caption that would be cut (DATA-SPEC 6.7). What it
cannot judge: whether `see` is true to the chart and is the most useful thing to say, rather than a caption that
could sit under any story. The reviewer scores that (section 12; a `see` that fits any story is a 2), and the
writer looks at the pictures with `node scripts/picture_sheet.cjs` before saving the day.
A card field the app does not keep (vocab `cardFields`) is refused too, because it would never be drawn.

## 4b. Every card opens onward ideas (from 19 Dec) **[checked]**

Shubham, 18 Dec: he wants to open Sutras and get lost in it, following one idea into the next, the way a feed pulls
you along, but ending wiser. Every card names 2 or 3 onward ideas in `go`, and the app shows them as chips under the
card and as "Wander on" at the end of its story, with a trail back. The checker refuses a card without 2 or 3, a
`to` that is not a card today, on an earlier day or in the built-in lessons, a card with no idea beyond today, the
same idea twice or the card itself, a `w` outside 20 to 80 characters, a question, stock phrase or teaser in `w`, a
`w` that only repeats the headline it points at, and a day where one card is named by more than 3 cards (DATA-SPEC
3.1). What it cannot judge: whether each idea is one a curious reader would want next and whether `w` tells them
truly what they will find. The reviewer scores that under depth (section 12).

## 4c. Timeless cards keep the feed going (from 19 Dec) **[checked]**

Shubham, 18 Dec: an endless feed that replaces scrolling and leaves you wiser, never forced. Each day adds 7 to 10
timeless cards (history, how things work, big ideas, true stories, nature, words) and the starter library
`lib/timeless.json` keeps For you going after the day is read (DATA-SPEC 3.2). A good one opens on a real surprise,
tells it with names and dates in under a minute, and leaves one line worth keeping. The checker refuses a day
without 7 to 10, with fewer than 4 topics, with two of one topic side by side or with no `ask` card; and a card
with a field outside the list, a part outside its length, a digit in `t` or `see`, not exactly one key phrase, an
`ask` that is not a question or whose answer is copied from `b`, no `see` or one that won't fit the picture, a
stock phrase or teaser, no source or a cache copy, or a key or headline already used on an earlier day or in the
library. `scripts/check_library.py` holds the library to the same rules, at least 120 cards, every topic at least
10 percent, at least 10 percent with `ask`, a chart `v` on every card; with `--live` it opens every source. What it cannot judge: whether each
claim matches its sources and whether a legend or disputed origin is called disputed. The reviewer scores that
under story (section 12), and the writer checks it by hand.

## 4d. Simple, Standard and Expert on every card (from 19 Dec) **[checked]**

Shubham, 18 Dec: every card, news included, can be read at three depths, with a default under You. Standard is
`b`; `rl.s` tells it simply and `rl.x` in expert depth (DATA-SPEC 3.3). A good simple telling is what you would say
to a curious 14-year-old: the same point, the one idea they need, no new figures. A good expert telling is what a
specialist would add: the mechanism, the right terms, the number that matters, what to watch, every claim on the
card's sources. The checker refuses a news, markets, world, lessons or timeless card without `rl`; a telling outside
its length (simple 100 to 320 and at most 40 longer than `b`, expert 220 to 600 and at least 40 longer than `b`), a
telling that is `b` word for word, one that drops or unstars `b`'s key phrase, a simple telling with long sentences
(over 16 words on average, or one over 24) or a figure `b` lacks, and a number or four-word run in either telling
that also sits in another part of the card. The starter library meets the same rules. What it cannot judge: whether
the simple telling keeps the point and stays right, and whether the expert telling adds real, sourced depth. The
reviewer scores that under depth and story (section 12).

## 4e. Both sides of a hard question (from 19 Dec) **[checked]**

Shubham, 18 Dec: one or two stories a day ask a real question and give the strongest case each way, so the reader
thinks rather than is told (DATA-SPEC 3.5). A good one is a question informed people truly split on, each side put
as its best defenders would put it, in calm words, with neither a straw man. The checker refuses a day with no
`sides` or more than two, `sides` on a card that is not news or world, a question outside 30 to 140 characters or
without "?", labels outside 3 to 28 characters or the same on both sides, anything but exactly two points a side,
a point outside 40 to 170 characters, a figure or a *star* anywhere in `sides`, one side more than 1.4 times as long
as the other, and a run of four words shared by the two sides or with another part of the card. What it cannot
judge: whether the question is real and each case is fair and strong; the reviewer scores that under depth (12).

## 4f. Series that build over days (from 19 Dec; one part a day from 20 Dec) **[checked]**

A lesson may be part of a short series (DATA-SPEC 3.6). Each part is a full lesson that stands alone and builds on
the part before; `next` names a real next step of the same idea. The checker refuses a malformed `arc`, a series of
fewer than 2 or more than 7 parts, a missing `next` before the last part or one on the last, a part 1 whose key ran
in the last 21 days, a later part whose part before it did not run on an earlier day within 21 days or that changes
the series name or length, a part that already ran, two parts of one series in a day, more than 2 series parts a
day, and `arc` on anything but a lessons card. What it cannot judge: whether the parts truly build; the reviewer
scores that under depth.

## 4g. For you lines (from 19 Dec; on at least 2 cards from 20 Dec) **[checked]**

A card may say what it means for one part of a reader's life (DATA-SPEC 3.8): mine {area: line}. Write one only where
the link is plain and comes from the card's own sources; a forced line ("this matters for travel too") is worse than
none. Each line is concrete ("Home loans linked to the repo rate get cheaper only if your bank passes the cut on"),
adds something the card doesn't already say, and gives no advice to buy, sell or take a medicine. The checker
refuses an area outside money, tech, biz, health, exams, home and travel, more than 4 areas on a card, and a line
under 20 or over 160 characters or on more than one line. What it cannot judge: whether the link is honest; the
reviewer reads it as part of the card.

## 4h. Wait, what? (from 20 Dec) **[checked]**

One or two surprising true facts a day (DATA-SPEC 3.9): wow [{t, why, s, k?}]. Each is the kind of fact a curious
reader repeats at dinner, true and sourced from a page read today, never a myth, a half-truth or a rounded legend.
why says why it is so or why it matters, in new words. The checker refuses a day from 20 Dec without 1 or 2, a
fact under 60 or over 220 characters, a why under 40 or over 240 or equal to the fact, a source that is not
["name", "https://..."], two facts on the same page, a k that names no card of the day, and a figure that a card
of the day already gives; --live refuses a page that is not found. What it cannot judge: whether it surprises and
whether the page truly says it; the reviewer and the writer's own read decide that.

## 4i. Every look, every day (from 20 Dec) **[checked]**

Shubham, 19 Dec: days kept falling back to flat, plain cards because the edition left out the fields the mockup's
looks are drawn from (DATA-SPEC 3.10). From 20 Dec the checker (check_looks) refuses a day with no series part
(`arc`), with `mine` on fewer than 2 news, world or markets cards, with no `qt` on the Wisdom card, with a news card
with facts but no `big` (the plain sentence under a big figure on what it counts; "9%" over "Peak share" tells a
reader nothing; from 24 Dec also a first fact that is a year, a span of years or a date such as "Dec 10", BIGFIG_FROM [checked]: "2015–2025" drawn big
over a pollution study told the reader nothing, 23 Dec; not checked but read for: a first figure that surprises, a count of
people, money or a share, and never a short span like "2 days" or a bare unit like "24 units", as in the 22 and 23 Dec editions), with a timeless card that has no chart `v`, or with fewer than 2 timeless cards that have `ask`. Both sides (4e) and Wait, what? (4h)
are checked on their own. What it cannot judge: whether a series truly builds, whether each For you line is an
honest link and whether a timeless chart shows the idea rather than decorating it; the writer reads each one as a
reader would, and the morning review scores it under picture and depth.

## 4j. Memes (from 20 Dec) **[checked]**

Shubham, 19 Dec: the best, trending and viral memes from around the world, as pictures, GIFs or clips, never
repeated (DATA-SPEC 3.11). Pick a mix of what is genuinely funny and everywhere today and all-time favourite classics (his word, 19 Dec: old is fine if it is an all-time favourite; never one Sutras already showed), from different places (Reddit, Giphy,
Imgur, YouTube, Know Your Meme, Tenor), not the first page of one feed. Each one is shown from its original post and
credited to its maker; the caption is ours, short and plain, and `why` lets a reader who missed it get the joke.
Safe for everyone: nothing hateful or demeaning, sexual, gory or cruel, no joke at a real private person's cost, no
party politics or election jokes, no jokes about a disaster, a death or an illness in the news. The checker refuses
a day from 20 Dec without 3 to 6, a meme whose media is not on its original host (i.redd.it, i.imgur.com, Giphy's
media, v.redd.it or a YouTube embed) or whose post is not an original post page, a missing size, maker, why or alt, a
part outside its length, a key, post, media address or caption that any earlier day used, one site for every meme,
and one kind for every meme; --live refuses a post or media that is gone. What it cannot judge: whether it is funny,
safe and truly trending; the writer looks at each one in full before choosing, and the morning review checks them.

## 4k. Simple, Standard and Expert truly differ; the full story is one tap away (from 20 Dec) **[checked]**

Shubham, 19 Dec: the three levels barely differed, and a reader who wants more should reach the full story. Simple
is the gist: short, everyday words, one picture, one line to carry. Standard is the story with its parts. Expert
feels like expert mode: the mechanism underneath, the numbers as a table that goes past the card, the history, what
is uncertain or argued, the key terms and the primary sources (DATA-SPEC 3.12). The checker refuses a day from 20
Dec where a news, markets, world or lessons card has no `xp` or one outside its shape and lengths (a table of 3 to 8
rows, 2 with figures, none copied from `facts`, with its source page; 2 to 5 terms; 1 to 3 primary sources), where
Simple is longer than 80% of Standard, or where a news, markets or world story has no `full`, one that is not among
its sources, or one that is a home or section page. What it cannot judge: whether the expert layer is truly expert
and every figure matches its page; the writer checks each against the page, and the morning review scores it under
depth.

## 4k2. Expert on every post, not only news (from 20 Dec) **[checked]**

Shubham, 19 Dec: "apart from the news, for other topics or lessons or anything, it's not really working that effectively.
Make sure going forward ... it works for each and every post topic." From 20 Dec the checker also refuses a day where a
timeless card has no full `xp`, a poem has no `rl` or no `xp` of a poem's shape (how the poem works, its tradition,
devices), a meme has no `xp` (why it spread, where it comes from, a page on its origin) or a Wait, what? fact has no `xp`
(why it is true underneath, a primary page) (DATA-SPEC 3.12). What it cannot judge: whether a poem's reading is apt or a
meme's origin true; the writer checks each against the page.

## 4o. Once only, links with proof (from 21 Dec) **[checked]**
- An idea already in the library or taught on an earlier day is never taught again, under any key or headline.
- A link from a story to an idea quotes the story's own sentence where the idea happens (`ev`); no sentence, no link.
  The checker proves the quote is real; whether it truly shows the idea is the writer's judgment, and the quote makes
  a forced link plain to anyone reviewing.
- The Expert table (both row labels and values) adds figures; it never repeats a year or an amount that `b`, `rl.x` or the Expert words already say.

## 4n. No garbage: tables, repeats, pictures, quizzes, links (from 20 Dec) **[checked]**
- A table says each thing once and compares side by side (`cols`), never the same rows for two things back to back.
- b, the expert telling and every part of the expert layer say different things.
- A picture teaches: no quad of vague single words when the idea has figures; draw sourced figures instead.
- The right quiz answer is not always in the same place.
- A link from a story to an idea is a real example of that idea.
- The Expert view adds what a curious reader wants, and the app's Expert check proves every part is on screen.

## 4m. Signal over spin: where the facts stand, the document's own words, the long view (checked when present) **[checked]**

Shubham, 19 Dec (his second list): separate what is confirmed from what is argued, quote documents not reports, and
show whether a number is news or noise. The checker refuses `tv` (DATA-SPEC 3.14) outside its shape, an open question
that is not a question, or one that repeats `xp.unk`; from 21 Dec fewer than 2 news or world stories with `tv`. It
refuses `pq` (3.15) linked to a news site rather than the document, and with --live a `pq.q` that is not on the
document's page word for word (a paraphrase is a fabricated quote). It refuses `out` (3.16) off a follow-up or dated
after the day, `zo` (3.17) whose low, today and high are out of order or without a source, and `gs` (3.18) whose right
option is not the card's own figure. Never invent a figure, a date or a quote to fill a field: leave it out.

## 4l. Real photos where they add something (news from 20 Dec) **[checked]**

Shubham, 19 Dec: a proper, high-quality photo every day on news, and on other topics only where it makes sense, never
the same photo twice. Only freely licensed photos (Wikimedia Commons, Unsplash, Pexels, NASA), each credited with its
author and licence and linked to its own page; never a news site's photo. People may be shown; nothing graphic or
distressing. The checker refuses a day from 20 Dec where a news story has no `ph`, and any day where a photo is not
from those hosts, has no credit or an NC/ND licence, is wider than 1280 pixels, was used on an earlier day or twice
today, or sits on a card where it adds nothing (poems, verses, quotes, most lessons) (DATA-SPEC 3.13). What it cannot
judge: whether the photo truly shows the story and helps; the writer picks one that does, and the morning review
checks it.
From 22 Dec (the newcomer review, item 11): the photo shows the story's own subject, in this order of choice: the
event itself, the people or the exact place it names, the object it is about; a generic venue, skyline or stock scene
only when none of those has a free photo, and then the most specific one there is (the 21 Dec cricket final used a
2019 view of a different Dubai stadium). A news card with no fitting photo still needs `ph`, so choose the closest
true one and let `alt` say plainly what it shows. **[not checked: the morning review]**

## 4m. Six new topics, never repeated (one of each every day from 20 Dec) **[checked]**

Physics, Everyday chemistry, Environmental science, Mother nature, Animal kingdom, and Manhood and mental toughness
(DATA-SPEC 4.1), each a full lesson at the usual bar: a real source read today, a picture with an insight, and three
reading levels that truly differ. The checker refuses a day from 20 Dec that lacks one of them, and any day where one
reuses an earlier day's source page, headline idea or real example, or where a Manhood card uses manosphere talk or
speaks down to women or anyone else. What it cannot judge: whether the science is right and the mindset card is wise
and kind; the writer checks every claim against its page.

## 5. Charts and numbers

- Readable at a glance on a phone: one idea per chart, 2 to 6 bars, labels that fit. **[checked]**
- Honest shapes only: never stack amounts that don't add up, never draw plain amounts as areas or in 3D,
  estimates and forecasts dashed, small moves on a fixed scale so they look small. **[checked where the
  data says so]**
- Every chart has a caption (≤ 60 characters) that says what is measured and in what unit.
- The chart is drawn once, in the card's picture; the story page shows that same picture at the top and
  no second copy or table (round 5). Item names must read on their own (no bare codes) and values share one unit.
- No numbers in headlines (Shubham, 15 Dec). **[checked]**

## 6. Lettering and motion

- Lettering (`ty`) suits the story: sombre stories get the quiet styles (`elegy`, `ink`, `essay`), markets
  the clean ones, lessons the friendly ones. No two neighbouring cards in the same style unless the day has
  run out of fitting styles.
- Motion is felt, not watched: the card on screen moves, the rest are still. Every loop plays a few times and
  rests. Nothing flashes. With reduce motion on, everything lands in place at once. No sound, no vibration.
- `fx` varies: no part equal to the card before it, at least 7 entrances and 6 backgrounds a day, and no topic
  reuses yesterday's `fx`. **[checked]** Today the app draws only the headline part of `fx`.

## 6a. Key words, key points and quotes

- Every card marks 1 or 2 key words or phrases in `b` with stars (DATA-SPEC 5.1): the decision, the change
  or the idea's name, never filler like "today" or "said". **[checked: present, paired, short]**
- `why`, `take` and `try` are the key-point lines: one plain sentence each, the point a reader keeps.
- A pull quote (`qt`) is optional and only when a person's exact words carry the story. Copy it word for
  word from a page read that day and listed in `s`; never invent, merge or trim a quote so it changes
  meaning. Grief stories quote with care, never for shock. **[checked: shape and a source; the words are not]**
- Short quotations inside text use curly quotes and are balanced. **[checked]**

## 6b. One fact, one place (round 5)

- Each fact is said once per card: in the text, the picture, the number strip or one story-page part, never
  two of them (DATA-SPEC 5.2). Before writing a part, ask what it adds that the reader has not seen yet; if
  nothing, leave it out. "20 million" in the text and "20M" in a tile is the same fact said twice.
  **[checked: numbers in any spelling, and 4-word phrases; meaning is not]**
- Each part has one job: `b` what happened, the picture what words can't show (a split, a change, a
  comparison, a timeline), `why` why it matters, `dt.d` background, `dt.n` extra numbers, `dt.w` what to
  watch, `take` the line to keep.
- Across the day the markets snapshot holds the closing levels; no figure or story is told on two cards.
- Each snapshot tile names in `x` the two pages its figure was read on today, from two sites that agree
  (checked from 18 Dec). Agreeing is not enough by itself: both must show the same kind of figure, the official
  close or settlement of the last completed session, never a live or "last" price (DAILY-EDITION "Market figures").
  **[checked]**
- Across days nothing repeats in any topic (Shubham, 15 Dec): a story, teaching, verse or world card that ran
  in the last 60 days is not written again. A story that moved on gets a new card about what changed.
  **[checked: keys, 4-word phrases, verse citations]**

## 7. Lessons

- One idea per lesson, tied to today's news when there is an honest link ("Today's deal sets a 17% tariff…").
- `hook` is a question or a surprise; `b` explains with one concrete example; `take` is the one line to keep;
  `try` is something to notice or do today. The quiz has one clearly right answer and plausible others.
- Every lesson topic appears at least once a day; a lesson may build on an earlier one with `ref`. **[checked]**
- **From 17 Dec, full but brisk** (DATA-SPEC 4 "Lessons, from 17 Dec"). A reader should finish a lesson knowing how
  the idea works, seeing it in one real case, knowing where people get it wrong, and with a concrete way to use it.
  Each part says something new: the steps are not a retelling of `b`; the real example is a real case told with
  enough detail to picture it, not "for example, a company"; Watch out names a real mistake or limit; In your life
  gives places a reader will actually meet this week. Plain, short sentences: deep, never slow or padded.
  **[checked: every part present, lengths, an https source; that it is good is not]**
- **No idea twice, ever** (DATA-SPEC 9.2): no lesson repeats an idea, book or work from any earlier day or a
  built-in starter lesson, in any topic, except one level deeper with `lv` and `ref`. **[checked: idea words
  against every earlier idea, key and starter title; a new name for an old idea is not, so read --ideas]**
- **Economics** (`macro`) explains the whole economy; **Finance** (`fin`) turns between world, country, business
  and personal and never tells anyone to buy or sell a named product; **Wisdom** (`wis`) is one great work a day,
  credited (author, title, kind), explained in our own words with at most one short quote, saying what it
  strengthens in a reader and how to bring it into an ordinary day. Never a work's long passages; never a
  made-up quote; nothing that glorifies cruelty or despair. **[checked: fields, quote length, no repeat work,
  author gap, kind turns; that the summary is faithful is not]**
- **Shastras and Vedas** (`veda`, DATA-SPEC 5.4): one real verse or passage, copied in Devanagari from a source
  and checked against a second, with its transliteration, its meaning and its citation (text, chapter,
  verse). Key Sanskrit or Hindi terms in Devanagari with transliteration and a short meaning, every time.
  Never invent, reconstruct or misquote a verse or translation; say where readings differ; respectful, not
  preachy, and no claims that a text proves modern science. **[checked: Devanagari present, citation shape,
  2 sources, no repeat verse; that the text is right is not]**

## 8. Poems

- Three a day from 23 Dec (two or three before), in Roman script (Hindi and Urdu written in English letters), with word notes
  for any word a casual reader may not know.
- Real writers, in turn (Shubham, 23 Dec; DATA-SPEC 5.5): two from his own list and one under-recognised writer who deserves the
  room, from lib/writers.json; his prose thinkers on the Wisdom card when due. **[checked: `WRITERS_FROM`, whose turn it is]**
- Tell the person, not only the lines: who they were in one concrete scene, what they saw differently, and what it can do for a
  reader today. Never a list of dates, never the roster's own sentences copied.
- Never copyrighted lines: only work and translations from before 1929, or our own translation from the original. For Jaun Elia,
  Nirala, Dinkar and Bachchan our own lines on their idea, and the card says so. **[checked: credit line, work, year, translation, two
  pages from different sites, lines that already ran, known false credits]** Not checked: that the two pages really print these
  words under this name, and that lines of ours do not follow a real one too closely. Do both by hand, every time.
- Never glorify despair, self-harm or giving up. A sad poem ends on reflection, dignity or a small way
  forward.
- From 22 Dec every poem carries `en`: what it means, in one plain English sentence of 8 to 30 words, so a reader who
  does not read Hindi or Urdu still gets it (DATA-SPEC 3.22). Say the meaning, not a word-for-word translation and not
  the lines again. **[checked: present, length, one sentence, English]**

## 9. Uniqueness

- No key repeats history; no headline shares more than 4 fingerprint words with an earlier one. **[checked]**
- Within a day, no two cards share the same picture, composed scene (same set and parts), chart or whole
  motion; a preset scene is used by at most 2 cards. **[checked]**
- Nothing repeats the last 7 days: no identical picture, composed scene, chart or headline, and no topic
  reuses yesterday's motion. **[checked]**
- No story, teaching, verse or world card repeats the last 60 days, in any topic (section 6b). **[checked]**
- Two stories on the same event are merged into one card with the strongest facts.

### 9a. Follow-ups and the spoken briefing (round 6)

- A story that moves on gets a follow-up card with `fu` pointing to its last card, telling only what is new.
  Checked: the earlier card exists within 14 days and no figure is repeated.
- The `listen` script, from 23 Dec, is natural Hinglish: 60% English and 40% Hindi inside the sentences of the talk, and 90% Hindi in
  the poems and the verse, explanations included (Shubham, 23 Dec; DATA-SPEC 12). A poem's lines stand between “ and ”. One voice and
  one style read all of it in one go, the same every day. **[checked: the two shares, the runs, the lines]** In
  chapter order, 5 to 6 minutes when read (about 650 to 760 words; Shubham, 16 Dec), every figure taken from the card it reads. Checked. Not checked: that it sounds natural and kind;
  read it aloud in your head once.

## 10. On screen

- Every card renders in Chrome at 390x844 and 1440x900 with no console errors, no cut-off text and no blank
  pictures, in the feed and in its full story. **[checked by render_check]**
- The same holds for what visitors are served: the minified build from tools/publish.mjs renders the newest day at
  390x844 and 1440x900 with no console errors (DATA-SPEC 3.24). **[checked by render_check in Checks, published build]**
- Tapping a picture opens it full screen; the cross, Back or Escape closes only the picture and keeps your
  place in the feed or the story. **[checked by render_check]**
- A card's picture plays the first time it is reached scrolling down; scrolling back up shows it finished.
- The newest day opens first; a missing day shows the newest one and says which day it is.
- For you shows only unread posts (Shubham, 18 Dec). A post read to its end in its full story (its last part on
  screen, the story open at least 2.5 seconds) or marked read with its check button leaves For you for good, on
  that day and every later one, and stays in History by day and under History's Read chip; the check button
  undoes it. Marking from For you folds the card away calmly (a fade, then its space closes) with an Undo. The
  unread posts come in a new order each time the app is opened, and the order holds while it stays open.
- Unread posts from earlier days stay on For you (Shubham, 18 Dec), from the first edition on, with no limit: after
  today's posts comes "Still unread from earlier days", then every unread lesson (Shastras and Vedas included) and
  poem from an earlier edition, newest day first, each labelled with its day ("From 17 Dec"). Read one and it leaves
  For you for good and lives in History under its day. News, markets and world stories never carry over as their own
  post; a follow-up chip on a newer card still opens the earlier story. Read state is per person: on the device when
  signed out, synced when signed in. **[checked by feel_check]**
- Pacing: For you never shows three hard-news cards in a row, and hard news never follows a Sombre story; so a day
  needs lighter cards to place between them, and every card's `tone` must be honest. **[checked by feel_check]**
- The Wisdom card is always a quote on For you (21 Dec): it never sits beside the poem or a verse, so it never loses
  its quote look. **[checked by feel_check: DR_QUOTE over 500 shuffles, and the quote on screen]**
- Explore offers rabbit holes to start and the Ideas map; long stories show a reading line; story text keeps to about
  65 letters a line on a wide screen; trails can be saved and walked again; Calm motion stops every loop and stays
  on after a reload. None of it may scroll sideways. **[checked by feel_check]**
- A story left half-read comes back under Pick up where you left off and opens where it was left; the ⋯ sheet says
  why the card is on For you. **[checked by feel_check]**
- The installed app's shortcuts (Listen, Saved, Search) open their place and leave a clean address. **[checked by feel_check]**
- For you matches mockup-flow/: no card leads with a headline, every card has Read and More, the top is one row
  (briefing, date, new today) with no cover list, verse box or reading ring, questions show Show me and never sit two in
  a row, a day's Wisdom quote (`qt`) shows as a quote card, and a Wait, what? fact shows its why only on a tap.
  **[checked by feel_check]**
- Coming back from Google sign-in, the page stays at phone scale with the phone layout and is never wider than the
  screen, even with a long e-mail address in the signed-in box. **[checked by feel_check]**
- The menu is the same four on every size (his ask, 19 Dec): For you, Explore, Listen and You (plus Install app
  when it can install). The tablet and laptop side menu lists no sections, topics or Archive (those are in Explore,
  topics also in For you's chips), and the top bar shows no second You beside it. **[checked by feel_check]**
- Nothing in the app scrolls sideways at phone, tablet or laptop size: not the page, not a story's buttons, not You's
  tabs, not For you's filter chips or the briefing's and search's chips, and every tab label and
  chip shows whole. The exceptions are the X-style tab rows of Lessons and Search, which follow the swipe between
  their lists and keep the chosen tab in view, and a story's part tabs, an X-style row that slides when its names don't fit. **[checked by feel_check]**

## 11. Good and bad, by example

The good examples are real cards from 15 Dec 2026 (the full JSON is in DATA-SPEC section 11).

### A picture made for its story

- Good: the Gansu earthquake. A snowy mountain village with collapsed mud-brick houses, rescuers and a
  relief tent, pines on the slope. It shows the place, the season and the response, and nobody hurt.
- Good: the India–US trade deal. Indian and US flags at a port, a cargo ship and crates, two officials
  shaking hands: who agreed, and what it is about (goods crossing).
- Good: Saudi Arabia skipping the G20. An empty chair with a Saudi flag between two seated leaders. One
  object carries the whole story.
- Bad: a generic "earthquake" icon, a cracked-ground clip-art or a red alert sign. It could sit on any
  quake story in any country.
- Bad: two smiling figures and confetti for a summit that ended in a walk-out (wrong tone), or the same
  handshake scene on two cards in a day (repeats; the checker rejects it).
- Bad: a likeness of a real leader, a photo, a logo or anything traced from someone else's art.

### A headline treatment that fits

The headline treatment is the lettering (`ty`, chosen by tone unless set) plus the headline part of `fx`.

- Good: the Gansu earthquake uses the quiet `blur` landing, so the words settle slowly, in the sombre
  lettering the app picks for grim cards.
- Good: Oracle's results use the clean report lettering with a crisp `drop`: a business story, told
  plainly.
- Good: a poem in `ink` lettering with a calm `rise`, so it reads like a page, not a poster.
- Bad: a bouncy `scale` or a spinning headline on a disaster, a famine or a death toll.
- Bad: the same lettering and landing on every card, so the feed has one voice from top to bottom.
- Bad: ALL CAPS, exclamation marks or puns on serious news.

### A data visual that says one thing

- Good: "US tariff on each country's goods": five bars, India highlighted at 17% beside Bangladesh,
  Indonesia, Vietnam and China. One look tells you India got the best deal.
- Good: Monday's Nifty and Sensex on a fixed scale of 1% either way, so a near-flat day looks near-flat.
- Good: "Of at least 57 dead, 32 were due to be exchanged": a donut that shows the part inside the whole,
  with the total in the middle.
- Good: Planet X2's distance with the model estimates dashed, and the caption saying they are estimates.
- Bad: a 12-bar chart with long labels that wrap on a phone, or two ideas on one chart.
- Bad: a half-point market move drawn on a scale that fills the frame, so it looks like a crash.
- Bad: plain amounts drawn as circles of different sizes, a 3D bar, or a stacked bar whose parts don't add
  up to the total.
- Bad: the same chart form on every card in a list (five bar charts in a row); pick the shape that fits
  each story (bars, split, donut, timeline, gauge, stat, steps).

## 12. The quality gate (from 19 Dec) **[checked]**

From the day of 19 December 2026, a day goes live only after three gates, whoever or whatever wrote it:

1. **The checker** (`scripts/check_day.py`) with these rules, which used to need judgement:
   - Every news and world card cites at least two different sites, counting its `s` and its `dt.s` sources (two
     publishers reporting the same fact; two pages on one site count once).
   - Fresh sources: when every source address of a news or world card carries a date, the newest is at most 4
     days before the day.
   - Spread: one site is a source on at most 3 news and world cards in a day.
   - No old pages: a news or world card that is not a follow-up never cites a page that a news or world card
     already cited in the last 60 days.
   - One fact, one place, for exact figures: a figure with 3 or more significant digits and a decimal point
     (2.75, 1.25) appears on one card only (the markets snapshot chart aside).
   - The briefing's language. From 23 Dec (`BRIEF_MIX_FROM`): the talk 37% to 43% Hindi words (each part 27% to 53%, at most 8 Hindi or 9
     English words in a row), and the poems and the verse, counted apart, 86% to 95% Hindi (each at least 80%; an English poem's own
     lines left out). On 22 Dec (`BRIEF_EN_FROM`) it was mostly English, until 21 Dec led by Hindi. Always: Hindi words are written in
     Devanagari, never in Roman letters ("hai", "aur", "nahi").
   - The writer's self-score `self` (DATA-SPEC section 2, docs/GOLD.md): every point 4 or more, and `weak` names
     the weakest card by key.
2. **The live source check** (`scripts/check_day.py --live`, run by the publishing workflows): every source page
   opens (a page that is gone, 404 or 410 twice, fails the day), and each news or world card's newest page date is
   at most 4 days old where the page shows one. A page the robot cannot read for other reasons (a paywall, a block)
   is not held against the day.
3. **The reviewer: the morning review, after the day is live** (from 19 Dec). No AI key is used on GitHub to write,
   check or publish a day: by the owner's rule of 18 Dec his AI Studio key is used only for the spoken briefing.
   Around 8:30 AM IST (first on 19 and 20 Dec, while the Gemini app's daily task is new) Claude, in the owner's own
   Claude app, reads the live day with these rules and the gold cards (docs/GOLD.md) and scores every card 1 to 5
   on story, picture, depth and writing, and the day on Hinglish, the verse and the sources. 5 means as good as the
   gold card of its kind. **The bar:** a card below 3 on any point, an average of all card scores below 3.6, or
   Hinglish, the verse or the sources below 3 is a miss. The review never edits a live day unless the owner asks
   (AGENTS.md "If something breaks"); each miss becomes a clearer or stricter rule in DAILY-EDITION.md, these docs or
   scripts/check_day.py, so the next run gets it right. `scripts/review_day.py` (the old Gemini reviewer) stays in
   the repository for a person to run by hand with their own key; no workflow runs it.

## What the checkers cannot verify

These need a careful read by the writer before it saves the day, and by a person when something looks off. From 19 Dec
the morning review (section 12) judges items 3 to 6 and 8 too, after the day is live, but it cannot open sources, so items 1 and 2 stay with the writer:

1. Whether a fact, number, quote or date is true, current and matches its source. The checker only sees that
   sources exist, are https links and are not cached or archived copies. For market tiles, follow DAILY-EDITION
   "Market figures, which number wins"; the checker only sees that each tile's change agrees with yesterday's tile.
   For a shloka, follow DAILY-EDITION STEP 3 "Copy exactly" (which differences between two sources count).
2. Whether a poem is really original or public domain, and whether a quoted line is attributed correctly.
3. Whether the tone, mood and lettering fit the story, beyond the hard rules (no cheerful parts on grim cards).
4. Whether a picture tells this story well: right place, right people, sensible placement, and whether its
   `see` sentence is true to the chart and says the most useful thing (section 4a). render_check finds blank
   pictures and labels outside the frame, but not labels that overlap each other or a figure, or a figure placed
   somewhere odd. Its screenshots, or scripts/picture_sheet.cjs without a browser, make this a quick look.
5. Whether a chart's numbers are the right ones and its shape is the most honest choice.
6. Whether the writing is plain, kind and free of loaded words.
7. Real devices: 120 Hz scrolling, Safari, and a physical S23. The checks run in Chrome at 60 Hz.
8. Whether a lesson's idea is really new (the same idea under a new name passes the checker), whether its real
   example is true and told fairly, and whether a Wisdom card's summary, credit, year and quote match the work.
9. Whether a timeless card (section 4c) is true to its sources, really new (the same idea under new words passes the
   checker) and calls a legend or disputed origin disputed. The same goes for every card added to lib/timeless.json.

## 13. 20 Dec 2026 upgrades (from 21 Dec) **[checked]**

- **Finite Today (`TODAY_FROM = 2026-12-21`) [checked]:** `today` names exactly 12 unique picks (3 news/world, 1 markets,
  4 lessons [money, science, mind, wis|veda], 1 poem or the other of wis|veda, 1 timeless, 1 `wow:0|1`, 1 meme key).
  From 22 Dec (`WISTODAY_FROM`) [checked] the Wisdom card is always one of them, so the quote card shows on For you.
- **Hook first (`HOOK_FROM = 2026-12-21`) [checked]:** every news, markets, world, lesson and timeless card carries a
  concrete `hook` of 8 to 18 words with no wire-style opener.
- **Picture on every lesson & timeless card (`PIC_ALL_FROM = 2026-12-21`) [checked]:** every lesson and timeless card
  carries a photo (`ph`) or diagram (`v`) and a teaching `see` line of at least 6 words.
- **Guess first (`GUESS_FROM = 2026-12-21`) [checked]:** lesson quizzes offer 2 to 3 choices (one right); timeless `ask`
  cards carry `o` (2 to 3 choices) and `i` (right index). Every `q.q` and `ask.q` is a whole question ending in `?`;
  a stem to finish ("Occam's razor favours...") reads as cut off on the card.
- **The top of For you (20 Dec night):** only the briefing row and Morning stories above the first card; the first card
  starts within the first screen at phone, tablet and laptop sizes; every card has Read; a photo tap opens the story; no
  card repeats a Wander chip. Enforced in the app and verified by `feel_check.mjs` (DATA-SPEC 3.4).
- **Corrections reach every phone:** a correction or a redo always carries a later `updated` than the copy it replaces
  (scripts/import_day.py sets it), so a phone that opened the earlier copy takes the new one.
- **No unread counts, no reading ring, varied adjacent looks, one card design, World folded into News:** enforced in the
  app and verified by `feel_check.mjs`.
- **Laptop Markets now (`MKT_FROM = 2026-12-21`) [checked]:** top-level `mkt` carries exactly 5 `{l, v, ch}` rows
  covering Sensex, Nifty 50, Gold, Brent and USD/INR.
- **You Overview & Sunday card (R11, R14):** You opens on `What you understand`; Sunday card lists `SUBJ`/`TOP` topic
  names only, 3 ideas to keep and 3 quick recall questions, fixed for the week (on For you only the short card shows).
- **Morning stories (`STORIES_FROM = 2026-12-21`) [checked]:** at least 8 cards carry a 4 to 12 word `stl` line; no
  autoplay, Back closes overlay, viewed frames dim.
- **Morning stories circles (`STORYPIC_FROM = 2026-12-22`) [checked]:** every circle shows a picture, never an empty
  one: every lesson and timeless card's `tp` has a story icon (`storyIcons` in scripts/vocab.json) and every news story
  carries `ph`. In the app, a story not yet watched has a ring and sits on the left; a watched one turns grey and slides
  to the right end. feel_check fails a circle with no photo or icon, a new story right of a seen one, a watched story
  that did not move, or a frame over 50 ms while they move.
- **One thing to understand today (`ONE_FROM = 2026-12-21`) [checked]:** top-level `one` (`t`, `b` 10–60 words, `see`,
  `from` card key today, optional `v`) draws as the first card on For you with its diagram.
- **Daily recall & End-of-day check (N3, N7):** one recall surface per day after card 7 on For you (skippable, max 3, never a card already on For you that day);
  up to 3 end-of-day questions from today's read cards on `A good place to stop`; days learned stay only in You.
- **Story so far (`FU_FROM = 2026-12-21`) [checked]:** follow-ups point strictly earlier; up to 7 parts tappable on card
  and story top. From 24 Dec (`FUSAME_FROM`) [checked] `fu` names a card that exists and is the same story (a shared name
  or two shared content words); the app walks `fu` only, never related links (23 Dec: unrelated stories in the Starship chain).
- **Words I learned (`GLOSS_FROM = 2026-12-21`) [checked]:** every non-numeric `*marked term*` in `b`/`rl` carries a
  `gloss` triple `[term, meaning, example]` (40/120/140 chars max); kept words sync and join recall.
- **Make a call (`CALL_FROM = 2026-12-21`) [checked]:** one neutral daily prediction (`?`, 15–140 chars, `by` 1–90 days
  ahead, `key` today); resolved items show outcome banners to readers who picked.
- **Why this matters to you (`YOU_FROM = 2026-12-21`) [checked]:** every `news` and `markets` card carries 5 to 25 words
  with a concrete India daily-life anchor and no banned vague phrases.
  From 22 Dec (`YOU_REAL_FROM`, his yes of 21 Dec, "Loosen all three") only where the link is real: never on a grim story,
  and never the same impact phrase twice in a day [checked].
- **How it works in 4 frames (`FRAMES_FROM = 2026-12-21`) [checked]:** every `how` lesson/timeless card carries 4
  distinct 14–100 char captions for the interactive 4-frame explainer.
- **Share the takeaway (N10):** Share builds a `1080x1350` image under 300 KB with idea, picture, mark and link back.

## 14. New readers and word of mouth (the 21 Dec newcomer review) **[checked]**

Friends who opened Sutras on 20 Dec treated it as one more app. The first five seconds must say what Sutras is and
why it is different, the first screen must not repeat itself, and every day must give a reader something worth
passing on (DATA-SPEC 3.22).
- **One thing explains a story (`ONE_STORY_FROM = 2026-12-22`) [checked]:** `one.from` names a news, world or markets
  card, never a lesson. Pick the day's idea that makes a real story of today make sense, and keep the lesson that
  would teach the same idea for another day. The app also keeps `from`'s card no higher than 7th on For you.
- **A poem's meaning (`EN_FROM = 2026-12-22`) [checked]:** every poem's `en`, as in section 8.
- **The day's idea travels:** data/og.png, the picture a shared link shows, is drawn from `one.t` (else the first
  news `hook`), and Share today in 3 draws the first news hook, the Wait, what? fact and One thing's title. So write
  `one.t` as a short line that makes someone want to tap (under 70 characters reads whole on a link preview), the
  first news `hook` as a plain fact, and the Wait, what? fact as a true surprise. **[not checked: the morning review]**
- **New readers' days (app only):** the welcome screen, interests, the calmer first three days, the reading line, Today
  in 3, Challenge a friend and the counts with no names are app behaviour; feel_check opens the app with `?fresh=1`
  and taps through them (welcome, interests, Start, the reading line, a guess, Challenge a friend, the end card).

## 15. Plain English (from 22 Dec) **[checked]**

Shubham, 21 Dec: the explanations across the app were "very tough to follow"; even he got lost and could not see the
whole picture. A feed for learning that can't be followed misses its whole purpose. So every card's everyday text
(DATA-SPEC 3.23: headline, hook, b, why, you, mine, rl.s, a lesson's take, try and sections, a timeless card's ask
answer, links' r, One thing, Wait, what?) is written for a 14-year-old reading once. Poems and the verse card keep
their own words; the Expert level may go deeper.

- **Short sentences, one idea each (`PLAIN_SENT_MAX` 24, `PLAIN_SENT_MEAN` 16) [checked].** About 15 words a sentence.
  Split any sentence that carries "while", "as", "yet" or a dash joining two facts.
- **Reading grade 8 or lower (`PLAIN_GRADE_MAX`) [checked].** Everyday words: "rose" not "climbed nine basis points",
  "money rushes out" not "capital flight".
- **The point first (`PLAIN_OPEN`, `PLAIN_OPEN_BAN`) [checked].** b's first sentence, 6 to 20 words, says what
  happened or what the idea is. Then why it matters to the reader's own life, then the detail.
- **Every hard word explained (`PLAIN_JARGON`) [checked].** In the same or the next sentence, as a gloss, or replaced
  by a plain word. A headline uses no hard word its card leaves unexplained.
- **One thing to try today (`PLAIN_TRY_WHEN`) [checked].** Every lesson's try is one small act, 6 to 25 words, saying
  when.
- **One picture in the mind [not checked: the writer and the morning review].** One concrete example or number the
  reader can picture.
- **Same truth [not checked: the writer and the morning review].** Simpler words never change a fact or a figure;
  every figure stays exactly as its source has it.

Before (21 Dec, as first published), the Bank of Japan card's b: "The Bank of Japan’s quarter-point rate hike takes
effect today—its highest policy benchmark since 1995 and third increase this year. Even so, the yen stayed stubbornly
weak as investors focused on wide interest-rate gaps with the United States."
After (the 21 Dec correction): "The Bank of Japan, which sets the country's interest rates, has raised its main rate
again. This rate hike takes effect today. The rate is now the highest since 1995. Still, the yen stayed weak.
Investors earn much more interest in the United States, so money keeps flowing there."

## 16. Every post a find, not a pile (the 22 Dec round) **[checked]**

Shubham, 21 Dec: "give them interesting and surprising thing in every post and help them learn something new, rather than
dumping things in a redundant design and manner back to back". DATA-SPEC 3.12, 3.14 and 3.26.

- **Say it once (`SAYONCE_FROM = 2026-12-22`) [checked].** A card's hook, stl, see, take, why and b's first sentence each do
  their own job; no two share half their content words. Before (21 Dec), the trilemma card said "two of three" in seven
  places: hook, title, stl, b, rl.s, take and see. After: the hook asks or surprises, b explains, take says what it
  changes for you, see says what the picture shows.
- **A picture adds to the text (`PICSAY_FROM = 2026-12-23`) [checked].** A lesson or timeless card's steps or quad picture
  shows the shape of the idea (an order, a contrast, a cycle) in short labels of its own. It is refused when three quarters
  or more of its items (and at least 3) are sentences of `b` cut short. Before (19 Dec), the snowflake card's four boxes
  were four of its sentences; a better picture shows the order in its own words (vapour, six-sided seed, arms grow, no two
  alike) and leaves the story to `b`. Published days keep their pictures.
- **A drawing shaped like the idea (`SHAPE_FROM = 2026-12-23`) [checked].** At least one lesson a day draws its idea as a
  shape: `tri` for a three-way trade-off (the trilemma's triangle, not a 1 → 2 → 3 line), `cycle` for a loop that comes
  back to its start, `balance` for two sides that weigh against each other. Choose the shape the idea has; never force one.
- **A rupee-level example in every money lesson (`RUPEE_FROM = 2026-12-23`) [checked].** A micro, macro or fin lesson
  lands on a price he pays: "₹40 a litre", "an EMI of ₹12,000", "a ₹500 note". The rupee sign and digits, once.
- **An everyday Indian example wherever it is honest (his "Add all", 21 Dec, extended 23 Dec).** Every lesson, not only
  money, lands where it can on something he meets in India: a train platform, a chai stall's queue, a cricket score, a
  monsoon power cut, a UPI payment. Use one only when it truly shows the idea; a physics law or a verse with no honest
  Indian case gets none, and a forced one is worse than none. Not checked: it needs judgment.
- **The expert layer only where it adds (`XPONE_FROM = 2026-12-22`) [checked].** At least one of how, past, unk and data;
  leave out a part that would only fill its box. The app leads with one of them as a find at the story's end.
- **Where the facts stand only when they are disputed (`SIGNAL_REAL_FROM = 2026-12-22`) [checked].** No daily count.
- **A word explained once is explained everywhere [checked: scripts/terms.py --check].** Gloss a hard term on the first
  card that uses it; data/terms.json carries it into every later story.
- **A sad number is not a show [app].** A grim story's toll never gets the big-number look, never counts up, and is never
  the expert layer's lead table.
