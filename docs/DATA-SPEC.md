# Sutras day-data format (format 2)

Status: **in use from 15 Dec 2026.** This file is the single source of truth for what a day file may contain.
`docs/QUALITY-RULES.md` says what makes a day good; `DAILY-EDITION.md` is how the daily run makes and publishes one; `scripts/check_day.py` checks a day against both, and
`scripts/render_check.mjs` checks how every card looks in Chrome. A change to what the app can draw updates
this file, QUALITY-RULES.md, the checker and `scripts/vocab.json` in the same commit. Section 11 has a full
worked example of every kind of card.

The rule behind format 2: **every card carries its own drawing plan** (art, lettering, chart, motion, mood).
The app holds no per-day tables. Anything the app guesses from words is only a fallback for old files.

## 1. Files

| File | What | Written how |
|---|---|---|
| `data/day-YYYY-MM-DD.json` | one day | compact JSON (`,` `:` separators, keys sorted, UTF-8, no trailing newline) |
| `data/latest.json` | byte-identical copy of the newest day | same |
| `data/index.json` | `{"days":[{date,news,markets,world,lessons,poems}]}`, one entry per day, oldest first | appended, never rewritten |
| `data/history-YYYY-MM.json` | `{"month","entries":[{k,kind,tp,t,fp,c,d,lv,fx,by?}]}` for every non-world card ever published; `kind` is `news markets lesson poem`, `fp` the headline fingerprint (section 9), `c` the first 160 characters of `b` | appended, never rewritten |

A past day's file is never deleted or overwritten by the daily run. Plain text only inside strings: no
`< > " \` \\` (curly quotes are fine), no HTML, no empty strings, no NaN.

## 2. The day

```
{ "fmt": 2, "date": "2026-12-15", "updated": "2026-12-15T06:55:00+05:30", "note": "...",
  "news": [8–10], "markets": [5–7], "world": [0–5], "lessons": [14–18 from 17 Dec; 13–17 before], "poems": [3 from 23 Dec; 2–3 before],
  "timeless": [7–10 from 19 Dec], "wow": [1–2 from 20 Dec] }
```

- `fmt` — 2 for this format. Every published day is format 2 (13 and 14 Dec were redrawn on 15 Dec).
- `updated` — IST, `+05:30`.
- `timeless` — from 19 Dec, required: 7 to 10 short sourced cards that never go out of date (section 3.2).
- `note` — one line on the day, < 200 characters.
- `wow` — from 20 Dec, required: 1 or 2 "Wait, what?" facts (section 3.9).
- `self` (from 19 Dec, required) — the writer's own score of the day against the gold cards in `docs/GOLD.md`:
  `{"story": 4, "picture": 5, "depth": 4, "hinglish": 5, "verse": 5, "weak": "..."}`. (`hinglish` scores the briefing's language: from 23 Dec, natural Hinglish at 60% English and 40% Hindi, section 12.) Each point is a whole number
  1–5 for the day as a whole (5 = as good as the gold card of its kind); every point must be at least 4, or the
  checker refuses the day. `weak` is one line, 30–240 characters, naming the weakest card by its key and what was
  done to lift it. The app never shows it; the reviewer reads it (QUALITY-RULES 12).

## 3. Fields every card has

| Field | Rule |
|---|---|
| `key` | lower-case slug, unique in this day and never used in the last 60 days, world cards included (section 9) |
| `tp` | `news`, `markets`, `world`, `poem`, or a lesson topic: `micro game psych pers ethics math cs ai ml philo veda macro fin wis phys chem envs mnat anim grit` (`veda` is Shastras and Vedas, section 5.4; `macro`, `fin` and `wis` from 17 Dec, section 4; `phys chem envs mnat anim grit` from 20 Dec, section 4.1; the timeless topics `hist how big story nature words` are only for the `timeless` list, section 3.2) |
| `t` | headline, < 90, with no numbers in it (section 5.2) |
| `sh` | 2–3 word short name |
| `tone` | `grim tense steady hopeful upbeat` — how the story feels; drives palette, lettering and motion strength |
| `mood` | markets `up down flat`; news and world `good bad tense neutral`; lessons and poems `curious thinking playful tender proud calm` |
| `fx` | `entrance/background/headline` — see section 7 |
| `ty` | lettering style, optional — section 5 |
| `art` | picture plan — section 6. Required on news, markets and poems. Optional on World now (it draws its own panel) and lessons (chalkboard fallback) |
| `prop` | the story's subject, drawn small on its section pages: one of `oil chip coins bank capitol parl factory ship blast storm tree globe dish house wheat car`, or `flags:xx` / `flags:xx,yy` (2 flags max) |
| `links` | `[{to, r <90, an:1 if it is our analysis, ev: on a story-to-idea link from 21 Dec, the story's own words where the idea happens (3.21)}]`; every `to` is a key in this day; each news card links to at least one card |
| `s` | sources `[[name, https url], ...]` from pages actually read that day |
| `go` | from 19 Dec, checked (section 3.1): 2 or 3 onward ideas `[{to, w}]`; `to` a key today, on an earlier day or of a built-in lesson, at least one beyond today; `w` 20 to 80 characters, what the reader finds there |
| `rl` | from 19 Dec, checked (section 3.3): on news, markets, world, lessons and timeless cards, `{s, x}`: `b` told simply and told in expert depth |
| `see` | from 19 Dec, checked (section 6.7): one plain sentence, 40 to 110 characters, drawn on the picture: what the picture shows and what that means for this card. No digits, no question, not the headline again |

Only the fields named in this spec reach the screen: the app keeps the card fields listed in `scripts/vocab.json`
`cardFields` when a day loads and drops any other. From 19 Dec the checker refuses a card with a field outside that
list, so a new field is added to the app first (AGENTS.md).

### 3.1 Wander on: `go` (from 19 Dec, checked)

Shubham, 18 Dec: rabbit holes. Every card names where a curious reader goes next:

```json
"go": [{"to": "loss-aversion", "w": "Why a fall in price hurts sellers more than a rise pleases them"},
       {"to": "ecb-third-hike", "w": "The same rate squeeze, seen from Europe today"}]
```

- 2 or 3 entries. `to` is the key of another card in this day, of a card on an earlier day, or of a built-in lesson
  (every key in `data/history-*.json` before this day, `starter` entries included;
  `python3 scripts/check_day.py --keys` lists them). At least one `to` is beyond today. Never the card itself,
  never the same `to` twice, and one card is named by at most 3 cards' `go` in a day.
- `w` is 20 to 80 characters: a plain statement of what the reader finds there and why it follows from this card.
  No question, no stock phrase or teaser (the face lists), and not the headline it points at.
- `links` (same day, with `r`) stays as it is; the app shows `go` first, then `links`, then the earlier lesson
  (`ref`) and the story followed (`fu`), without repeats. Cards before 19 Dec have no `go`: the app joins them to
  cards that share their words (src/js/24w-wander.js).
- On screen: chips under the card in a list ("Wander"; up to three on For you, as the mockup has them), and "Wander on"
  at the end of its story with all of them and their `w`. When those ideas sit on an earlier day not yet on the device,
  Wander on waits for the history file before it decides there is nothing to offer. Opening one from a story keeps a
  trail at the top of the story; back steps along it.

### 3.2 Timeless cards: `timeless` (from 19 Dec, checked)

Shubham, 18 Dec: an endless feed that never runs dry and leaves you wiser. Besides the day's sections, each morning
adds 7 to 10 timeless cards: ideas, true stories and how things work that will still be worth reading in ten years.
They mix into For you with the day's cards, fill the Lessons tab "Timeless", and once today's cards are read, For you
keeps going with timeless cards the reader hasn't read (earlier days' first, then the starter library
`lib/timeless.json`), a few at a time, never two of the same topic in a row (src/js/24t-timeless.js).

```json
"timeless": [{"key": "wald-bullet-holes", "tp": "story", "sh": "Missing holes",
  "t": "Why the safest place for armour was where no bullet holes were",
  "hook": "In the Second World War, planes came back riddled with holes, and the obvious fix was the wrong one.",
  "b": "Officers wanted armour where returning bombers had the most holes. Statistician *Abraham Wald* ...",
  "take": "Ask what is missing from the data, not only what is in it.",
  "see": "The holes you can count belong to survivors; the fatal hits never came home to be counted.",
  "s": [["Abraham Wald (Wikipedia)", "https://en.wikipedia.org/wiki/Abraham_Wald"]],
  "ask": {"q": "Why might a list of successful dropouts be a bad reason to drop out?",
          "a": "You only see the ones who succeeded; the many who struggled aren’t on the list."},
  "go": [{"to": "confirmation-bias", "w": "Why we look for proof we are right, not proof we are wrong"},
         {"to": "base-effect", "w": "Another way a number can mislead when you forget what it leaves out"}]}]
```

| Field | Rule |
|---|---|
| `key` | lower-case words joined by hyphens, 3 to 60 characters; never a key used on an earlier day or in the library |
| `tp` | `hist` History, `how` How things work, `big` Big ideas, `story` True stories, `nature` Nature, `words` Words |
| `sh` | short name, 3 to 16 characters |
| `t` | headline, 12 to 89 characters, no digits; a new idea (its words never match an earlier headline or a library card's) |
| `hook` | 40 to 109 characters: the surprising fact or question that opens the card |
| `b` | 160 to 379 characters: the facts, with names and dates, and exactly one `*key phrase*` |
| `take` | 20 to 150 characters: the lasting lesson in one line |
| `see` | required, 40 to 110 characters, no digits, no question: what the picture shows. With no `v` the app draws `see` beside the topic's icon, in at most 6 lines |
| `v` | a chart, one of `vocab.json` `lineCharts`: required on a day's timeless cards from 20 Dec and on every library card (`steps` or `quad` for an idea without numbers; section 3.10) |
| `s` | 1 to 3 sources `[name, https address]`, no cache copies, none twice. Every claim is on these pages |
| `ask` | optional `{q, a}`: a question (15 to 150 characters, ends with ?) shown on the card, and its answer (15 to 200) behind a "Show me" button. Not word for word in `b`. At least one card a day has `ask`, at least two from 20 Dec (section 3.10) |
| `go` | in a day file, 2 or 3 onward ideas as in section 3.1 (library cards may leave it out) |
| `rl` | required, as in section 3.3: the simple and the expert telling of `b` |

No other field. A day's timeless cards cover at least 4 of the 6 topics and never put two of one topic next to
each other. History, word origins and famous stories carry myths: a claim that is disputed is called disputed.
Timeless cards live in `history-*.json` like other cards (kind `timeless`), so a later day never repeats one.

The starter library `lib/timeless.json` (`{"v": 1, "cards": [...]}`) holds at least 120 cards under the same rules,
with at least 10 percent of them in each topic, at least 10 percent with `ask`, and a chart `v` on every card (so the
endless tail of For you never shows a sentence beside an icon in place of a picture). `python3 scripts/check_library.py`
checks it and `--live` opens every source; both run on GitHub (Checks, and "Library sources" when lib/ changes).
Adding to the library is an upgrade (AGENTS.md); a library card is never removed once published.

### 3.3 Reading levels: `rl` (from 19 Dec, checked)

Shubham, 18 Dec: Simple, Standard and Expert on every card, news included, with a default. Standard is `b` itself;
`rl` carries the other two, written by the daily run from the same sources (the app never makes them up):

```json
"rl": {"s": "In one day, drones hit oil ships in three places near the Gulf ... Most carried *crude oil*.",
       "x": "Strikes landed off Fujairah, near Basra and well out to sea ... Most hulls were laden with *crude oil*. The spread matters more than the count: ..."}
```

| Part | Rule |
|---|---|
| `s` Simple | 100 to 320 characters, at most 40 longer than `b`. Everyday words, short sentences: at most 16 words a sentence on average and none over 24. Explains the one idea a newcomer needs. No figure that `b` does not have; fewer is better |
| `x` Expert | 220 to 600 characters, at least 40 longer than `b`. The mechanism, the right terms, the numbers that matter and what an expert watches next. Every claim is on the card's own sources (`s`, or `dt.s`) |
| both | Not `b` word for word. Each marks 1 or 2 `*key phrases*`, and keeps the phrase that `b` marks, starred the same way. Each fact in one place (section 5.2): a number or a run of four words in `s` or `x` is in no other part of the card except `b` |

- Required from 19 Dec on every news, markets, world, lessons and timeless card that has `b`, and on every card in
  the starter library. Poems have none. Cards before 19 Dec and the built-in lessons have none: they read as
  Standard and show no switch.
- On screen: a three-way switch (Simple, Standard, Expert) under the headline on the card's page swaps `b` in place;
  the card in a list shows the first sentence of the chosen telling. The default level is under You, Settings, and a
  choice made on one card is kept for that card (src/js/15v-levels.js, 24v-levels.js).
- **Standard first, Expert by topic (his item 6, 22 Dec):** once on each device every saved level went back to Standard
  (`dr_lvreset`). Expert chosen on any card stays on for that card's topic (`dr_lvt`), with a toast that says so; Standard
  or Simple on a card of that topic turns it off again. Simple stays a choice for one card (`dr_lvc`). Nothing in a day file.

### 3.4 Where else the app shows a card's fields (app only, from 19 Dec; no new field)
Nothing new goes in a day file for these; they reuse fields already described, so write those fields to stand alone.
- `take` (or a news card's `why`) can show on its own as "One line to carry" at the end of today's For you, under
  "A good place to stop": the line of the last card read today, else of the first news card.
- A timeless card's `ask.q` can show the evening before as "Tomorrow", and that card comes first in For you the next
  day until it is read. Only library cards are chosen.
- `go`, `links`, `ref` and `fu` (and shared words) are the ideas a story connects to. In the story's text, the first
  mention of each connected idea's short name (`sh`, else `idea`) is underlined; a tap shows its headline and first
  line with "Go deeper". Once a day, "Remember this?" in For you brings back a card read on an earlier day that one of
  today's connects to, with the `go` reason (`w`) as the link.
- Between 10 pm and 5 am (the reader's clock), For you leaves out markets cards and grim news (the disaster area)
  unless the reader taps "Show everything tonight"; You, Settings, "Calmer after 10 pm" turns this off.
- Every card in a list has a ⋯ (also a right-click, or More in the long-press peek): its reading level, Not for me
  (hidden from every list but History, Saved, Liked and Notes; kept on the device, dr_hid), Share and Copy text.
  src/js/24y-more.js.
- You, Map draws every card read on the device as a dot, grouped by section, with a line between two cards that
  `go` or `links` connect and a brighter line for each hop the reader made (Wander on, an underlined idea, a series
  part; kept as dr_walk). On Sundays the week card adds "Your week in ideas": the count, a small map, one `take` (else
  `why`) to carry and the next part of a series. "Share as a picture" in the ⋯ sheet draws `t`, the first two
  sentences of the chosen telling of `b` (a poem's `lines`) and `take` (else `why`) as a 1080 by 1350 picture with a
  link back. So `t` and `take` read well with nothing around them. src/js/24yb-map-week-share.js.
- Back (Android's back gesture, the browser's back) closes the top layer first: the ⋯ sheet or the idea peek, then the
  picture viewer, then the story, never the app. You → Settings → Text size (Standard, Larger, Largest; dr_tsz) grows a
  card's body and the story's parts as a whole, pictures included, so a day needs nothing for it: a `see` line and
  a chart still have to fit the standard size. src/js/24yc-back-size.js.
- You keeps its settings (text size, reading level, light mode, sound, calmer after 10 pm, install, Fresh install and
  the account) in a tab of their own, the last one, drawn as a cog with no word, so Saved, Liked, Notes and
  Highlights start right under the tabs. Nothing in the app scrolls sideways: a story's buttons share its width, each
  an icon over a short word that may take two lines but is never cut. You's tabs sit in a grid of four, two rows, every label whole. For you's filter chips, the briefing's chapters
  and search's "Also searching" chips wrap onto a second line. Only the X-style tab rows of Lessons and Search, which
  follow the swipe between their lists, and a story's part tabs scroll sideways. src/js/24yg-fit.js,
  src/css/30-more.css, src/css/30h-home.css.

- Unread lessons and poems from earlier days stay on For you until read (18 Dec, app only): after today's posts,
  under "Still unread from earlier days", newest day first, each card's time reading "From 17 Dec". News, markets
  and world stories show on For you only on their own day. So write every lesson, verse and poem to read well days
  later: no "today" or "this morning" in it. The app loads the last week of day files at every open, and an older
  day only while one of its lessons or poems is unread on that device (dr_cdone remembers days fully read).
  src/js/18-what-goes-in-each-list.js (compose, CY), 24yh-carry.js, src/css/30-more.css.
- For you, as the mockup showed it (18 Dec, app only; src/js/24yi-home.js, src/css/30h-home.css):
  filter chips at the top (All, News, Markets, Ideas, Verses & poems, Timeless, Wait, what?; the last only when a
  day has `wow`); The thread, a box after the first of today's news or world cards whose `links` name a lesson of
  today, joining the story (`sh`) to the idea (`t`) with the link's reason `r`; Back again, once a day, a card the
  reader liked at least two days ago (not shown in the last week), with its `take` and their note; one news card in
  three whose first fact is a figure leads with it big and the number strip keeps the rest (so the fact is still in
  one place); one lesson in three (not Wisdom or Shastras and Vedas) asks its question `q.q` first on the card with
  Show me in place, showing `q.o[q.a]` and `q.w`; a Wisdom card with `qt` shows it as a quote with the author from
  `wk`; a verse's words that match its `sk` can be tapped for their meaning. So write `sh`, `r`, `take`, `q.w`, `qt`
  and `sk` to stand alone.
- Pacing (src/js/24yhp-pace.js): For you never shows three hard-news cards in a row (a news or world story whose tone
  is not good news or hopeful), and after a Sombre story the next card is a lighter one; lighter cards are pulled
  forward, nothing is dropped, and the cards carried from earlier days keep their order. So set `tone` honestly: it
  decides the order as well as the label. The Wisdom card is always drawn as a quote (his pick, 21 Dec: "Always a
  quote"): two quote cards never sit side by side, so when the Wisdom card lands next to the poem or a verse it moves
  down (or, if no place below fits, up) to the first place with no quote card beside it that keeps the pacing rule
  (`quoteApart`), and the look picker never trades its quote for another look. Nothing for the day to write: Today
  holds the Wisdom card (`WISTODAY_FROM`).
- Explore shows Start a rabbit hole (up to four unread ideas, each with at least two ideas leading on from it through
  the links of 9.2 and its topic) and Ideas map (opens You, Map). A story longer than about two and a half screens
  has a thin reading line under its top bar; on a wide screen story text keeps to about 65 letters a line. Save trail
  on the trail bar keeps the ideas walked through (dr_trails, synced when signed in) and You, Saved lists them under
  Trails. You, Settings has Calm motion: pictures draw once and then stay still, nothing loops (src/js/24yj-finish.js).
- Pick up where you left off: a story closed part-way and not marked read comes back at the top of For you for up to
  three days with how far you got (dr_half, on the device), and opens at the same spot. The ⋯ sheet says in one line
  why a card is on For you (src/js/24yk-upgrades.js). The card's `sh` names it in Pick up where you left off.
- App shortcuts: press and hold the installed app's icon for Listen to today, Saved posts or Search
  (manifest.webmanifest `shortcuts`, opening ./?go=listen|saved|search; 24yk-upgrades.js opens the place and tidies the address).

- The menu (his ask, 19 Dec; NAV in src/js/14-shell-icons-topics-colours.js, the side menu in src/js/19-the-app.js): the
  phone's bottom bar and the tablet and laptop side menu hold the same four, For you, Explore, Listen and You. News,
  Markets, World now, the Lessons shelves, Poems and Past days are reached from Explore on every size, and For you's
  chips filter by kind; the side menu adds only Install app, and the top bar's You button shows on the phone alone.
- For you draws each card as mockup-flow/ does (his ask, 19 Dec; src/js/24ym-mockup.js, src/css/30h-home.css). A
  card never leads with its headline `t` (that is in the story). Under the name, when and `sh` line: a news or world card
  shows the first sentence of `b` and its picture; one news card in three whose first `facts` value is a plain figure
  shows that figure big with its label and `hook`; a markets card with `art.tick` shows its first sentence and the day's
  moves as a board; a lesson with `q`, or a timeless card with `ask`, shows the question with Show me and the answer
  (`idea`, the right option and `q.w`) under it, except right after another question, when it shows its `hook` (also when a card read or hidden leaves two
  questions side by side); a
  timeless story shows its `hook`; a `veda` card shows `vr.dv` in its own panel with `vr.en`, `vr.src` and the `sk` words
  to tap; a Wisdom card with `qt` shows `qt.q` as a quote with `qt.by` and the work from `wk`; a poem shows its lines and `by`. Then the series line (`arc`),
  the For you line (`mine`), up to three Wander chips, and Read (opens the story), Mark read, Like, Save, Share and More. A tap on a card's photo or picture on For you opens the story (the full-screen picture viewer is on the story page). A news card's `sides` is
  its own Both sides card right after it, both cases with I lean yes, Not sure and I lean no (dr_lean) and a button
  to read both cases in full. Wait, what? shows the fact and its source, and its `why` on a tap. The Thread and Back
  again are cards of their own. The top of For you is one row: play the briefing, the edition's date, how many new
  cards today; no cover list, no verse box and no reading ring on For you. Never two question cards in a row.
- The top of For you (20 Dec night, his ask: "a whole pile of things, then the post started"; src/js/24yz-top.js,
  src/css/30u-top.css; feel_check "top of For you"): above the first card sit only the briefing row and the Morning stories
  strip (and, after 10 pm, the one-line calm note). The briefing row carries two small buttons: a clock that folds
  "How long have you got?" out under it (it shows the limit, such as "10 min", once one is set) and a filter that folds the
  chips out. Everything else stands between the cards, in fixed places: the day's Wait, what? fact is the first card and a news
  story with a real photo (not grim or tense) the first post (G22, 22 Dec: the newcomer start for everyone, so the day
  opens on a surprise and not on its heaviest idea; that post is drawn with its photo, never as a big number, 23 Dec); Pick up where you left off after card 1; One thing to understand
  today after card 3, then You wrote this; the Sunday card after card 5; Daily recall after card 7; Make a call after
  card 9 (what a short list leaves over goes after its last card). On For you the Sunday card is short: the biggest story,
  3 ideas to keep, the days read and "The whole week ›", which opens Past days, This week (the chart, the verse, the recall
  questions, your numbers and the map stay there). The first card starts within the first screen at every size.
- On tablet and laptop the side menu (For you, Explore, Listen, You, and the laptop's Today's outline) stays where it is
  while the feed scrolls, so any place is one tap away from deep in the feed; a menu taller than the screen scrolls inside
  itself (src/css/30u-top.css).
- A story's page reads in this order: the section line, the headline, the photo, the words (at the chosen reading level,
  then the Expert part and Read the full story), and only then the diagram, the For you line, the figures and the parts.
- Daily recall never asks about a card already on For you that day (today's posts and the ones back for review), and a
  card's Wander chips never repeat a name.
- Polish from the 19 Dec audit (app only, no new field; src/js/24yo-polish.js, src/css/30q-story.css and the files
  named): a verse's word takes an `sk` term when it holds the term once the marks sandhi changes are set aside
  (virama, visarga, anusvara, dandas; a voiced last letter, t to d; or the term's stem), and any `sk` term no word
  takes is shown as a word to tap under the meaning, so write each `sk` term in its dictionary form (उद्धरेत्, आत्मन्).
  A big-number card shows `big` in plain sentence case under the figure, which counts up once when the card settles.
  Wait, what?, The thread and Memes each have Share and Hide (hidden ones stay off For you on that device, dr_hidbx).
  You, Map: the first tap on a dot shows what it is, lights its links and offers Open; a second tap opens it. A real
  photo (`ph`) opens full screen when tapped, like a drawn picture. Explore groups its shelves as Today, Shelves and
  Look back, each shelf with its own sign. Share as a picture sets lessons, poems and timeless titles in Fraunces,
  a verse's `vr.dv` in Devanagari, and ends with the address and the सू mark.
### 3.5 Both sides: `sides` (from 19 Dec, checked)

Shubham, 18 Dec (mockup "Both sides"): one hard question a story raises, the strongest case each way, and the
reader decides. One or two news or world cards a day carry it:

```json
"sides": {"q": "Should a central bank keep raising rates when energy is what pushes prices up?",
          "yes": {"l": "Yes, keep raising", "pts": ["Prices well above target can turn into what people expect ...", "Waiting can mean larger rises later ..."]},
          "no":  {"l": "No, hold off", "pts": ["A rate rise cannot make oil cheaper or ships safer ...", "If energy prices fall back, the rises will have cost jobs ..."]}}
```

| Part | Rule |
|---|---|
| `q` | 30 to 140 characters, ends with "?". A question fair, informed people answer both ways; the card's facts do not settle it |
| `yes.l`, `no.l` | 3 to 28 characters each, different: the answer in a few words ("Yes, keep raising") |
| `pts` | Exactly 2 on each side, 40 to 170 characters each: the strongest case that side's best defenders would make, in calm words |
| balance | Neither side's points are more than 1.4 times as long as the other's, in characters |
| one fact, one place | No figures anywhere in `sides` (a side argues; the card holds the facts once), no *stars*, no run of four words on both sides or also in another part of the card (section 5.2) |

- Required from 19 Dec: 1 or 2 news or world cards a day; on no other kind.
- On screen: the card in a list shows the question in a "Both sides" box (tap opens the story at that part); the story
  page has a part "Both sides" with the two cases side by side and "I lean yes / Not sure / I lean no". The lean
  stays on the device (dr_lean); there is no right answer and no score. src/js/24ya-sides-series.js.

### 3.6 Series: `arc` (from 19 Dec, checked; at least one part a day from 20 Dec, section 3.10)

A short series of lessons that build on each other over a few days, one part a day. A lessons card may carry:

```json
"arc": {"k": "how-prices-move", "n": "How prices move", "i": 2, "of": 4, "next": "Why some prices rise fast and fall slowly"}
```

| Part | Rule |
|---|---|
| `k` | The series key, lowercase words joined by hyphens. Part 1 takes a key no day in the last 21 days used |
| `n` | The series name, 3 to 40 characters, the same on every part |
| `i`, `of` | This part's number and the number of parts, 2 to 7; `of` is the same on every part |
| `next` | The next part's title, 6 to 80 characters, on every part but the last; the last part has none |

- Part `i` (above 1) runs only after part `i - 1` ran on an earlier day within 21 days, and a part runs once. At most
  one part of a series a day, and at most 2 series parts a day. Each part is a full lesson that stands alone (every
  lesson rule holds), and still builds on the part before.
- On screen: "Series · name · part i of n" with dots above the headline, in a list and on the story page; the story
  page has a part "The series" listing the parts on hand (tap one to go there) and the next part's title.

### 3.7 (removed 18 Dec) Commute voice

Play my feed and its open-source voice were taken out on 18 Dec at the owner's ask: the voice was hard to follow and
took too long to make each day. Nothing in a day file is read aloud by the phone's own voice; the only audio is the
spoken briefing (section 12). No day field ever depended on it.

### 3.8 Your mix, For you lines `mine` (from 19 Dec, checked; on at least 2 news, world or markets cards from 20 Dec, section 3.10) and accounts

**Your mix (app only).** You, Your mix lets each reader shape For you on their own device (dr_mix):
- each topic Off, Less, Auto (the default: the app learns from what they open, finish, like and skip) or More;
  Off takes the topic out of For you and the timeless tail, Less and More weigh it by 0.45 and 1.7;
- a stretch card, Never, 1 in 10, 1 in 5 (default), 1 in 3 or 1 in 2: after that many cards from the reader's usual
  topics, the least-read topic's next card comes in, marked "Outside your usual";
- "What's in your life" chips: money, tech, biz, health, exams, home, travel;
- Reset, which forgets what the app learnt (dr_prof) and the topic settings; Undo puts them back.
The ⋯ sheet on a post has More like this, Less like this and Turn off this topic. "How long have you got?" above For
you (No limit, 2, 10 or 20 minutes, for this sitting only) trims the list to what fits by card length and ends with
"That's your N minutes" and Keep going. src/js/24ye-mix.js, src/css/30-more.css.

**For you lines: `mine`.** Optional on any card: {area: line}, areas from the chips above, at most 4, each line 20 to
160 characters on one line, saying what the story means for someone whose life touches that area. The app shows the
first line whose area the reader picked, under the card's text as "For you · Area". san() keeps it; check_day.py
check_mine (MINE_FROM, MINE_KEYS).

```json
"mine": {"money": "Home loans linked to the repo rate get cheaper only if your bank passes the cut on."}
```

**Accounts and sync (app only).** Sign-in is optional and the app works fully signed out. You shows "Sign in with
Google"; once signed in, Sutras keeps one row per person in Supabase (supabase/schema.sql, row-level security: each
person reads and writes only their own row) and syncs saved, liked, notes, highlights, hidden, read, seen, review
dates, leanings, activity, done days, the learnt mix (dr_prof), the knowledge map's walk, Your mix and kept verses.
Lists merge item by item (the newer add or removal wins), counts take the larger, the rest the newer copy. Text size
and theme stay per device. It syncs 3 seconds after opening, 20 seconds after a change, on
coming back to the app and when back online; You shows the last sync, Sync now, Sign out and Delete synced copy.
The project address and publishable key are in src/js/24yf-accounts.js (ACC_CFG; public by design, protected by
the row rules). Setting it up again: docs/ACCOUNTS.md. src/js/00b-account-return.js, src/js/24yf-accounts.js.
Coming back from Google, the page keeps phone scale: the layout is chosen by the page's own width
(documentElement.clientWidth, never a zoomed-out window) and checked again on return, show, focus and twice after
start; the viewport is set again on the sign-in return; a long name or address wraps; and the page clips anything
wider than the screen instead of letting the browser zoom out (src/js/19-the-app.js, 00b-account-return.js). That width
alone is not believed either (21 Dec): see 3.25.

### 3.9 Wait, what? facts: `wow` (from 20 Dec, checked)

One or two surprising, true facts a day, a list beside the cards. For you shows them as their own boxes between posts
(the first after the fourth post, the second after the eleventh), and the "Wait, what?" chip lists every one on the
device, newest first. They show on their own day only, like news.

```json
"wow": [{"t": "Octopuses have three hearts, and two of them stop while the animal swims, so most of them crawl.",
         "why": "The third heart keeps blood moving to the body; swimming tires them fast.",
         "s": ["Smithsonian Ocean", "https://ocean.si.edu/ocean-life/invertebrates/octopuses"],
         "k": "octopus-hearts"}]
```

- `t` (60 to 220 characters): the fact, plainly, in one or two sentences, the kind that makes a reader say "wait,
  what?". True and checked, never a myth, a rounded legend or a figure without a source.
- `why` (40 to 240): why it is so, or why it matters; never t again in other words.
- `s`: ["Source name", "https://the page that says it"], read today; each fact its own page.
- `k` (optional): the key of a card of the same day that the fact belongs to; For you shows "Read the story".
- A fact never repeats a figure a card of the day already gives (5.2, one fact one place): pick a different fact
  or let the card keep it. check_day.py check_wow (WOW_FROM); --live opens its page too. The app keeps it in
  clean() (src/js/13-ranking…js) and draws it in src/js/24yi-home.js.

### 3.10 Every look, every day (from 20 Dec, checked)

Shubham, 19 Dec: the daily run "always goes to fall back to the flat cards". The app draws For you's varied looks
(the mockup at mockup-flow/) only from a day's fields, so a day that leaves a field out shows a plain card in its
place. From 20 Dec every day fills each look the mockup shows, and scripts/check_day.py check_looks (LOOKS_FROM)
refuses a day that does not:

| Look on For you | What the day must hold | Section |
|---|---|---|
| Series line "Series · name · part i of n" | at least one lessons card with `arc` (part 1 of a new series, or the next part of one already running) | 3.6 |
| "For you · Area" line under a story | `mine` on at least 2 news, world or markets cards (only where the link is plain) | 3.8 |
| Quote card (Wisdom) | `qt` on the Wisdom card | 4, 5.1 |
| A picture on every timeless card | `v` on every timeless card (`steps` or `quad` for an idea without numbers), never only `see` beside an icon | 3.2, 6.7 |
| Question cards with Show me (timeless, and "Tomorrow") | `ask` on at least 2 timeless cards | 3.2, 3.4 |
| Both sides box | `sides` on 1 or 2 news or world cards (checked since 19 Dec, check_sides) | 3.5 |
| Wait, what? boxes | `wow`, 1 or 2 facts (checked from 20 Dec, check_wow) | 3.9 |
| Big number on a news card | the first of `facts` is the story's main figure, short (at most 12 characters), and `big` says in one plain sentence what it counts (checked, check_big, BIG_FROM); from 24 Dec that figure is a count, an amount or a share, never a year, a decade, a span of years or a calendar date like "Dec 10" (checked, check_big, BIGFIG_FROM), and the app never draws a date big | 4, 3.4 |

The looks the app makes on its own from fields every card already has (The thread from `links`, Back again from
likes, Remember this? from `go`, a lesson's question from `q`, a verse's tappable words from `sk`) need nothing more.

### 3.11 Memes: `memes` (from 20 Dec, checked; optional before)

Shubham, 19 Dec: "Best, trending and viral memes around the world in either pics, gif or clip format. And of course
non-repetitive." Later the same day: "trending best and all-time favorite memes as well. So even though if it is old,
but if it is all-time favorite, then why not?" So a day mixes what is trending now with all-time favourite classics
(This is fine, Keyboard Cat); old is fine, repeated never. Each day carries 3 to 6 of the day's best memes, a list beside the cards like `wow`. For you mixes
them between posts as a Memes card (the picture, the GIF or the clip playing silently, with the caption, the maker
and a link to the post), and the Memes chip lists every one on the device, newest first.

```json
"memes": [{"key": "cat-judges-monday", "t": "A cat reviews everyone's Monday, one slow blink at a time",
  "k": "gif", "m": "https://media.giphy.com/media/ID/giphy.gif", "w": 480, "h": 360,
  "by": "u/example on r/aww", "s": ["Reddit r/aww", "https://www.reddit.com/r/aww/comments/abc123/slug/"],
  "why": "Shared widely this week as the face people make at their first Monday alarm after a long weekend.",
  "alt": "A grey cat on a sofa blinks slowly at the camera, unimpressed."}]
```

| Part | Rule |
|---|---|
| `key` | lower-case words joined by hyphens, 3 to 60 characters, never used by an earlier meme or a card |
| `t` | 12 to 90 characters: the caption in our own words, what the joke is, never the meme's text copied whole |
| `k` | `pic` (a still picture), `gif` (a looping GIF, or its mp4) or `clip` (a short video, under a minute) |
| `m` | the media's own address on the original host: `i.redd.it`, `i.imgur.com`, `media.giphy.com` / `i.giphy.com` (and `upload.wikimedia.org` for pictures); a clip may also be `v.redd.it/…mp4` or `https://www.youtube.com/embed/ID`. Never a copy in this repository, a repost site, a shortened link or a cache |
| `w`, `h` | the media's width and height in pixels (whole numbers, 120 to 4000; height over width 0.4 to 2.2), so the card keeps its place while it loads and fits a phone |
| `by` | 2 to 60 characters: who made or first posted it, as the post shows (an account or a channel) |
| `s` | ["Site or account", "https://the original post"]: a Reddit post (`reddit.com/r/…/comments/…`), a Giphy, Imgur, YouTube (use `https://youtu.be/ID`, because `check_day.py` strips `?` parameters when checking earlier URLs), Know Your Meme or Tenor page, where the maker and date show |
| `why` | 40 to 200 characters: why it is everywhere today, or the reference it plays on, so a reader who missed it gets the joke |
| `alt` | 20 to 160 characters: what is in the picture or clip, for a reader who cannot see it |

- Never repeated: no key, post, media address or caption that any earlier day used (every day file, checked).
- At least 2 different sites a day and at least 2 kinds (pictures, GIFs, clips), from 20 Dec.
- Safe for everyone, always: nothing hateful or demeaning, sexual, gory or cruel; no joke at a real private
  person's expense (a meme starring an ordinary person is fine only when they made it public themselves and the
  joke is not at their cost); no party politics or election jokes, no jokes about a disaster, a death or an illness
  in the news. Popular among adults but work-safe. When in doubt, leave it out (QUALITY-RULES 4j).
- The meme belongs to its maker: the app shows it from `m`, credits `by` and links `s`; nothing is copied into the
  repository. check_day.py check_memes (MEMES_FROM); --live opens the post and the media.

### 3.12 Simple, Standard and Expert that truly differ: `xp`, and the full story: `full` (from 20 Dec, checked)

Shubham, 19 Dec: "From simple to standard to expert, the content and the data representation should expand in much better
and recognized way. It should not be limited to just 1 or 2 more lines ... The expert mode should actually feel like
expert mode. And ... there should be an external link ... to the exact place where they can read the full story."

On a story's page the reading level now changes what is there, not only the paragraph:
- **Simple:** `rl.s`, the gist in everyday words (at most 80% of `b`'s length, checked), and "In one line" (`take`,
  else `why`). The picture stays.
- **Standard:** `b` and the story's parts, as before.
- **Expert:** `rl.x` and the expert layer `xp`, drawn as its own panel: How it works underneath, The numbers (a
  table), What came before, What is uncertain, Key terms and Primary sources.

Every news, markets, world and lessons card from 20 Dec carries `xp`:

```json
"xp": {"how": "250 to 700 characters: the mechanism and causes underneath, for an expert reader",
       "data": {"cap": "What the table shows (10 to 70)", "rows": [["Label", "Value"], ["...", "..."], ["...", "..."]],
                "s": ["Source", "https://the page with these figures"]},
       "past": "150 to 450 characters: history and precedent, how this compares",
       "unk": "120 to 400 characters: what is uncertain, disputed or argued the other way, fairly",
       "terms": [["Term", "Its plain meaning, 30 to 180 characters"], ["...", "..."]],
       "src": [["Name", "https://the primary source itself"]]}
```

**One part is enough from 22 Dec (`XPONE_FROM`, his yes of 21 Dec, "Loosen all three"):** a day's card carries only the
parts that add something the story doesn't already say: at least one of `how`, `past`, `unk` and `data`, and `src`.
Every part it carries keeps the limits below. The starter library keeps the whole layer.

**How the app shows it (22 Dec, his item 5: "very weirdly lengthy ... almost same for a post ... No surprise or hook element
... out-of-context"; src/js/24yq-depth.js `xEndB`, src/css/30z-story-end.css):** the layer no longer sits between the
story's opening and its picture. It comes at the story's end, before the sources, as one find: one part, chosen for the kind
of post (a news story leads with what nobody knows yet, markets with the number that matters, a lesson with how we got
here, a poem with how it works), never the same kind as the last story opened (`dr_xlast`, kept per card in `dr_xk`), under a
heading that says why it is worth a look. At Standard the other parts fold under "More from an expert"; at Expert they
follow, open, and the story's text is `rl.x`. A grim story never leads with its table: the table comes last, under More from an expert. Simple shows no expert layer.

| Part | Rule |
|---|---|
| `how`, `past`, `unk` | the lengths above; real causes, real history, real uncertainty, from pages read today |
| `data` | `cap`, 3 to 8 `rows` of [label up to 44, value up to 28], at least 2 with a figure, none a pair already in `facts`, and `s` the page they come from. The table goes past the card: context, history, breakdowns |
| `terms` | 2 to 5 [term up to 40, meaning 30 to 180] |
| `src` | 1 to 3 primary sources: the agency's, court's, company's or central bank's own release, the law, the paper, the scripture's text, not a news story where the original exists |

From 20 Dec every other kind of post has an expert layer too (Shubham, 19 Dec: "it works for each and every post
topic"; check_day.py check_xp_all, XP_ALL_FROM):
- A timeless card carries the full `xp` above, as a lesson does.
- A poem carries `rl` {s: what it says, plainly; x: a close reading} and `xp` {how 200 to 600: how the poem works,
  its form, metre or rhyme, images and turns; past 120 to 450: the tradition it writes in, or the poet and the time;
  unk 100 to 400 (optional): readings that differ; terms: 2 to 5 devices or words; src 1 to 3 (optional); data
  (optional)}. The story page shows the level switch and, at Expert, How the poem works, The tradition it writes in,
  Other readings and Words and devices.
- A meme (3.11) carries `xp` {how 120 to 450: why it spread, what it plays on; past 120 to 450: where it comes from,
  who made it, when and where it took off; src: 1 or 2 pages on its origin}. A Wait, what? fact (3.9) carries `xp`
  {how 150 to 500: why it is true underneath; src: 1 or 2 primary pages}. Both show it under "Expert", open at once
  when the reader's level (You, Settings) is Expert.

Every news, markets and world story from 20 Dec also carries `full`: ["Publisher", "https://the exact article"], one
of the pages in its `s`, never a home or section page; the story's page shows it as "Read the full story".
check_day.py check_levels_deep (LEVELS_FROM). src/js/24yq-depth.js with src/css/30q-story.css; san() keeps both.

### 3.13 Photos: `ph` (news from 20 Dec, checked; optional elsewhere)

Shubham, 19 Dec: "wherever the related image can be possible, on daily basis have that image also placed, means a proper
high quality image ... for news, of course, it would be unique every single day ... Don't add it for no reason." People
may be shown (his answer the same day); the no-figures rule is for the app's own drawn art, not for photos.

```json
"ph": {"u": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9a/Ferry_Laurana_in_Lampedusa.jpg/960px-Ferry_Laurana_in_Lampedusa.jpg",
       "w": 640, "h": 480, "by": "Wjkxy", "lic": "CC BY-SA 4.0",
       "pg": "https://commons.wikimedia.org/wiki/File:Ferry_Laurana_in_Lampedusa.jpg",
       "alt": "A white ferry leaving the harbour of Lampedusa"}
```

| Part | Rule |
|---|---|
| `u` | the photo file itself, 320 to 1280 pixels wide: a Wikimedia Commons `/thumb/` at one of its standard sizes, `960px-` (or 500 or 1280; Commons refuses other sizes), on upload. or thumb.wikimedia.org, images.unsplash.com with `w=`, images.pexels.com with `w=`, or images-assets.nasa.gov `~medium`/`~small`. Never a news site's or any other copyrighted page's photo |
| `pg` | the photo's own page, where its licence is stated: commons.wikimedia.org/wiki/File:..., unsplash.com/photos/..., www.pexels.com/photo/..., images.nasa.gov/details/...; the same photo as `u` |
| `w`, `h` | its width and height in pixels (0.5 to 2.4 wide per high) |
| `by` | who took or owns it, as `pg` names them (2 to 80, plain text) |
| `lic` | the licence `pg` states: CC0, Public domain, CC BY 2.0/2.5/3.0/4.0, CC BY-SA 2.0/2.5/3.0/4.0, OGL 3 (UK government), Unsplash License, Pexels License, NASA (public domain). Never NC or ND |
| `alt` | what the photo shows, 20 to 160 |

Where: every news story from 20 Dec; world, markets, timeless cards and the lessons in `phys chem envs mnat anim grit`
when a real photo helps; nowhere else (a poem, a verse, a quote, a psychology or maths idea gains nothing from one).
Never repeated: no photo (the same file in any size) that any earlier day used, and none twice in a day. Pick one that
shows the story's place, thing or people and adds to the words; never graphic, gory or distressing, never a photo of
a private person in a hard moment. Find it on Commons with the API (DAILY-EDITION STEP 3: action=query,
generator=search, prop=imageinfo, iiprop=url|extmetadata, iiurlwidth=960): its `thumburl`, `descriptionurl`,
`Artist` and `LicenseShortName` fill `u`, `pg`, `by` and `lic`. The card shows the photo where the drawn picture would
be (the drawing stays on the story page); the story page shows it under the headline with "Photo: by · lic" linked to
`pg`. check_day.py check_photos (PHOTO_FROM), --live opens `u` and `pg`; src/js/24yr-photos.js with
src/css/30q-story.css; san() keeps it.

### 3.14 Where the facts stand: `tv` (news and world; checked when present; on at least 2 stories a day on 21 Dec only)
From 22 Dec (`SIGNAL_REAL_FROM`, his yes of 21 Dec, "Loosen all three") no day needs a count of `tv`: give it only where a
fact is truly in dispute, so the box stays a signal and never becomes a template.
Shubham, 19 Dec: separate signal from spin. `tv` {"v": what the record confirms (40 to 240), "c": what is contested and by
whom (40 to 240), "q": the one open question that would settle it (30 to 170, ends with "?"), "s": ["Source", "https://the
record behind v"]}. The story's page shows it at Standard and Expert as three rows: Verified, Contested, Open question.
`xp.unk` goes past it and shares no four-word phrase with `tv.c` or `tv.q` (each fact in one place). check_signal (SIGNAL_FROM).

### 3.15 The document's own words: `pq` (news, world, markets; optional, checked when present)
Only where a story rests on a document: a court ruling, a central bank statement, a law, a treaty, a scientific paper.
`pq` {"q": one sentence copied exactly from it (30 to 320), "m": what it means in plain words (30 to 220), "s":
["Document", "https://the document itself"]}. Never a news report's page, never a paraphrase or two sentences joined:
--live opens `s` and refuses the day when `q` is not on it word for word (PDFs are not read and are taken on trust).
On policy, economy and geopolitics stories `xp.how` names the trigger, the incentives (who gains, who pays) and the
second-order ripple, in that order; no separate field.

### 3.16 What actually happened: `out` (follow-up cards; optional, checked when present)
On a card with `fu`: `out` {"since": "YYYY-MM-DD" of the earlier story, "w": what was being watched (30 to 170), "r": what
actually happened (40 to 280), "s": ["Source", "https://..."]}. The story's page shows "Watched since 14 Dec" with both.

### 3.17 The long view: `zo` (big-number news cards and markets cards; optional, checked when present)
Only where a source gives the history: `zo` {"l": what is measured, over which years (8 to 60), "lo", "md" (optional),
"now", "hi": ["label up to 28", "value up to 16"], "s": ["Source", "https://the page with these figures"]}, with lo below
hi and now between them. The story's page draws them on one line, today marked. Never estimated.

### 3.18 Guess first: `gs` (a big-number news card or a Wait, what? fact; optional)
`gs` {"o": three different short options, "a": 0, 1 or 2}. On a news card the right option is the card's first figure
exactly; the card hides that figure until the reader picks (no points, nothing kept but that it was answered). On a
fact the right option appears in `t`. A steps picture (`v.k` steps) needs nothing new: its story page lets the reader
walk it one step at a time.

### 3.21 Once only, links with proof (from 21 Dec, checked: ONCE_FROM)
Shubham, 19 Dec: "it should never repeat ever again." Found in the first edition written alone (20 Dec).
- No card takes a key that `lib/timeless.json` has, a headline that nearly matches a library card's, and no lesson or
  timeless card takes a key that contains every word of a library or earlier key (`word-salary-salt` retells
  `word-salary`). An idea already taught is taken, whatever the key.
- A link from a news, markets or world card to a lesson or timeless card of the day carries `ev`: 30 to 220
  characters, 6 words or more, found word for word (ignoring *stars*, case and curly quotes) in that story's `b`, `rl`
  or `xp.how`/`xp.past`. It is the sentence where the idea happens. No such sentence, no link. The app does not show
  `ev`; it is the proof a reviewer reads.
- `xp.data` (both row labels and values) never repeats a figure (3 or more digits, a decimal or a %) that `b`, `rl.x`,
  `xp.how`, `xp.past` or `xp.unk` gives; the edition's own year does not count. Each fact in one place, on the Expert
  screen as everywhere.

### 3.20 No garbage (from 20 Dec, checked: QUALITY_FROM)
Shubham, 19 Dec: "I don't want garbage in my Sutras app ... make sure it never happens again."
- `xp.data` may compare two or three things side by side: `"cols": ["Median", "Mean"]` (2 or 3 names, up to 16
  characters) and each row `[label, value for each col]` (values up to 16). Use it whenever the same measures are
  given for two things; the checker refuses rows that repeat for two things, the same row label twice, and three or
  more rows that open with the same words (say those words once in `cap`).
- b, rl.x, xp.how, xp.past and xp.unk never share a run of 6 words: each part says what only it says.
- A `quad` shows four different big words, none of them another box's label; a lesson or timeless idea whose `b`
  carries 3 or more figures draws sourced figures instead (bars, hbars, line, split or stat), never b's own numbers.
- Quiz answers (`q.a`): with 5 or more quizzes in a day, no one position holds more than 60%. The app also moves each
  right answer to a place set by the card's key, so the position never gives it away.
- `links`: a story links to an idea only when it is a real example of it, and `r` says how (judged by the edition's
  own review; the checker cannot judge meaning).
- scripts/expert_check.mjs opens every story at Standard and at Expert and fails when a part of `xp` is not on screen,
  when Expert adds under 300 characters over Standard, or when Expert shows the same passage twice.

### 3.19 Compounding curiosity (app only, no new field)
A lesson's or timeless idea's page lists the news, markets and world stories on the device that link to it (Seen in the
wild), so write `links` and `go` from news to the ideas they truly show. A story that links to an idea read a week or more
ago offers one tap back to it. Start a rabbit hole and The thread offer four-step trails along the links, with four dots
for where you are. Your mix shows blind spots (areas read, the one rarely touched, one bridge card). Listen plays
everything, only what you haven't read, or skips the news. On Saturdays and Sundays For you leans to timeless ideas,
science and nature, history and series after the first two news stories (24yhn-weekend.js). You, Settings, Export to
Markdown saves notes, highlights, the kept verse and saved trails as one file. src/js/24ys-signal.js, 24yt-curious.js.

### 3.22 New readers and word of mouth (the 21 Dec newcomer review; `en` and `one.from` checked from 22 Dec)
Friends who opened Sutras on 20 Dec saw "For you" with no name or promise, a macroeconomics lesson three times on the
first screen, fifteen kinds of card and labels only the owner knew, and closed it as "one more app". The owner chose
all 14 changes with their defaults. Two touch the day file; the rest are app only (src/js/00n-newcomer.js,
src/js/24zn-newcomer.js, src/css/30u-top.css).
Day file:
- **`en` on every poem (from 22 Dec, `EN_FROM`, checked):** the poem's meaning in one plain English sentence, 8 to 30
  words, no stars or line breaks, ending in `.`, `!` or `?`, never the Roman-script lines again. For you shows it under
  the lines as "Meaning" (a day before 22 Dec shows the first sentence of `b` there instead).
- **`one.from` is a story (from 22 Dec, `ONE_STORY_FROM`, checked):** One thing to understand today explains a
  `news`, `world` or `markets` card, never a lesson (21 Dec: the trilemma lesson sat right under One thing about the
  trilemma). The app also keeps the card that `from` names no higher than 7th on For you, for every day.
App only (no new field):
- **New reader:** a device with no Sutras data at all when it first opens the app. `dr_first` keeps the India date of
  that open; days 1 to 3 are its new-reader days (`html.nw`). A device that already held Sutras data, and any test
  browser (`navigator.webdriver`), is an existing reader, so the owner's view and the screen checks are as before.
  `?fresh=1` shows the new reader's app in that tab only (sessionStorage `dr_peek`; `?fresh=0` ends it), saving
  nothing on the device.
- **Welcome screen (day 1, until a pick):** the mark, "Sutras", the promise "10 minutes a day that leave you sharper
  about the world, then it stops.", one line on what is inside, and "Pick what you like": News (always), Markets &
  money, Science & nature, Mind & wisdom, Verses & poems, Quizzes (News, Science & nature, Mind & wisdom and Quizzes
  picked to begin with). Start, or "see today in 60 seconds" (Morning stories from frame 1). Back closes it as Start.
- **Interests (`dr_int`, synced as a whole):** For you leaves out the cards of groups not picked: Markets & money is
  markets and `micro macro money fin`; Science & nature is `phys chem envs mnat anim how math stat cs ml ai bio nature`;
  Mind & wisdom is `psych pers game ethics philo grit hist big story words power wis`; Verses & poems is `veda` and
  poems; Quizzes off drops Daily recall and Make a call. No list means everything. You, Settings, "Your interests".
- **A new reader's For you (days 1 to 3):** no Back for review cards, no Daily recall, no "It's late" note on day 1;
  the first post is a news story with a photo (not a grim one when there is a choice), the Wait, what? fact above it,
  and One thing after the third post (after these moves, and the move of One thing's card for everyone, the pacing rule
  and the quote rule apply again and the looks are chosen again). Cards carry only Read, Save and Share, with no Wander chips, no series line and
  no "The thread" box.
- **The reading line (everyone):** a thin line along the bottom of the briefing row fills as today's posts are read.
  The end card says how many of today's posts were read ("You've read 3 of today's posts", in place of "N new today"), offers **Share today in 3** (a 1080x1920 picture of the first
  news hook, the Wait, what? fact and One thing's title, under 300 KB) and, once 3 posts are read and the app is not
  installed, "Add Sutras to your home screen" (the browser's own install, no permission prompt).
- **After a guess (everyone):** "Challenge a friend" shares `?c=CARD&a=PICK`; the friend sees that card first under
  "A friend challenged you", then which answer their friend picked. Once 10 readers have answered, "N% of M readers
  got this right" shows above it.
- **Counts with no names (everyone, once supabase/counts.sql is run; docs/ACCOUNTS.md):** per day, card and event,
  one number: open, new1 to new3, welcome, tour, r3, r6, r9, all, end, t3, install, challenge, g0 to g2. Each at most
  once a day per device; none from a test browser or `?fresh=1`. privacy.html says so.
- **Today's outline (laptop, everyone):** each row reads as a headline (`t`) or, for a lesson or timeless card, its idea
  (`idea`), cut at about 70 characters; never the short name (`sh`), which only means something once the post is read.
- **A shared link:** index.html carries og: and twitter: tags; the picture is data/og.png, drawn each publish by
  scripts/og_image.py (import-day.yml) from the day's `one.t`, else the first news `hook`.

### 3.23 Plain English (from 22 Dec, checked: PLAIN_FROM; app: the screen stays awake)

Shubham, 21 Dec: "the explanation is very tough to follow ... I am getting lost and I can't follow the whole
picture". Features and looks are worth nothing if a story or lesson can't be followed and used. So every card's
everyday text is written so a 14-year-old follows it on one read. Everyday text means the Standard level and the
card face: `t`, `hook`, `b`, `why`, `you`, `mine`, `rl.s`, a lesson's `take`, `try` and `dt` sections, a timeless
card's `ask.a`, each link's `r`, `one.b` and a Wait, what? fact's `t` and `why`. Poems and the Shastras and Vedas card
(`veda`) keep their own words; the Expert level (`rl.x`, `xp`) may go deeper, in clear words. Checked from 22 Dec
(scripts/check_day.py `check_plain`):

- **Short sentences, one idea each:** no sentence over 24 words (`PLAIN_SENT_MAX`); a card's sentences average 16 words
  or fewer (`PLAIN_SENT_MEAN`). A list point counts as a sentence.
- **Reading grade 8 or lower** (`PLAIN_GRADE_MAX`): the Flesch-Kincaid grade of the card's everyday text, with figures
  and capitalised names inside a sentence left out of the syllable count (a long place name is not hard English).
- **The point first:** `b` opens with a sentence of 6 to 20 words (`PLAIN_OPEN`) saying what happened or what the idea
  is, never with a lead-in clause such as "Following", "Despite", "Amid", "Developed by" or "Even as"
  (`PLAIN_OPEN_BAN`). Then why it matters to the reader's own life (`why`, `you`), then the detail.
- **Every hard word explained:** a word on the trade list (`PLAIN_JARGON`: yield, peg, carry trade, liquidity,
  benchmark, equilibrium, bias, borehole ...) is explained in the same or the next sentence ("... called a borehole",
  "... which means ...", "... is the interest the government pays"), is one of the card's `gloss` terms, or is
  replaced by a plain word. In the headline it must be a word the card explains or glosses.
- **One thing to try today:** every lesson but `veda` has `try`, 6 to 25 words in one or two sentences, saying when
  (`PLAIN_TRY_WHEN`: today, tonight, this week, next time ...).
- Not checked, for the writer and the morning review: one concrete example or number the reader can picture; every
  fact and figure exactly as the sources have them (simpler words, same truth); no stacked clauses or wire-style
  phrasing.

The screen stays awake (app only, Shubham, 21 Dec: "it is very frustrating to keep ... moving the screen to keep it
awake"): while a story's page or the spoken briefing is open, src/js/24zw-wake.js holds a Screen Wake Lock, lets it go
when the page or briefing closes or the tab is hidden, and takes it again when the tab comes back while one is still
open. Where a browser has no Wake Lock, nothing happens (no prompt, no hidden video). `globalThis.DR_WAKE()` reports
`{want, held}` for scripts/feel_check.mjs.
### 3.24 Publishing only the app, and reading carried to a new address (his ask of 21 Dec; app only, nothing in a day file)
- **What visitors are served:** `node tools/publish.mjs` makes `dist/` with only index.html, sw.js, manifest.webmanifest,
  privacy.html, the icons, fonts/, data/ and lib/, and `_headers` (no-cache on the page, sw.js and day files). The page's
  scripts and styles and sw.js are minified (no comments, short names); the repository keeps the readable code. Nothing
  else (rules, docs, scripts/, src/, mockups, labs, workflows) is ever published there. `--plain` skips the minifying.
- **Where:** the Cloudflare Worker `sutras` (wrangler.jsonc, static files only), deployed by .github/workflows/deploy.yml
  ("Deploy to Cloudflare") on every push to main and by hand; "Import today's feed" and "Make the spoken briefing" start it
  after their own pushes, and the import waits for the day to show on the Worker.
  Live at https://sutras.singh-shubhamm73.workers.dev/ since 21 Dec (link previews in src/head.html point there). Without
  the secrets CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID it deploys nothing. The old address
  https://shubhamm73.github.io/sutras/ is the move page (tools/old-address/, put there by the workflow "Old address"; GitHub
  Pages publishes from GitHub Actions, not from the branch, so it never serves the repository's files).
- **The offline copy and redirects:** a host may answer ./index.html with a redirect to ./ (Cloudflare does); sw.js stores
  such answers without the "redirected" mark (clean), because a browser refuses to open a redirected copy as a page.
- **Carrying reading over (src/js/00c-carry.js, runs before 00n-newcomer.js):** a link ending `#carry=v1.<base64url JSON of
  key: saved text>` adds each `dr_` key this address does not hold yet (never `dr_acct`, at most 400 keys); where it holds
  one already, lists are joined and records gain only the entries they lack, anything else stays; `dr_first` keeps the earlier date, so a carried reader is not new again. The fragment is removed at once and never reaches a
  server. One toast: "Your reading came with you". The page left at the old address is tools/old-address/ (its README).

### 3.25 The layout at every size (his report, 21 Dec; app only, nothing in a day file)
- **A phone always gets the phone layout (src/js/00v-viewport.js, VWF):** back from Google sign-in, Chrome on his phone laid
  the page out about 980px wide (Chrome's width for a page whose viewport tag is not in effect, as in its Desktop site mode),
  and the app chose the tablet layout. The layout is now chosen by `VWF.width()`: the page's own width, unless it is more than
  1.3 times what the screen shows (visualViewport.width x visualViewport.scale), when the screen's width is used. Then the
  viewport tag is put in again as a new tag; if the page is still too wide, it is opened again once (never while a sign-in is
  being saved, at most once a minute, sessionStorage `dr_vwre`); if it is still too wide, the phone layout shows with a note
  (`.vwfix`): Chrome's Desktop site is on, untick it in the ⋮ menu, and a Try again button.
- **Which layout:** phone under 700 wide; tablet 700 to 999 (the icon menu and the feed); laptop from 1000, tablets in
  landscape too (menu, feed and right column, as X does). 19-the-app.js lay().
- **Widths (src/css/30y-wide.css, the last word on them):** tablet: menu 72, feed the rest up to 720. Laptop: 1000 to 1239:
  icon menu 76, right column 320, feed up to 640; 1240 to 1399: menu with names 248, right 340, feed up to 660; 1400 to 1599:
  276, 360, feed up to 700; from 1600: 300, 380, feed up to 720. The leftover width is two equal outer margins, with no gap
  between the columns. The menu shows names and Today's outline from 1240; the outline is a box like the right column's,
  each title whole on up to two lines, never cut off by the feed. A story opened on a tablet or laptop sits exactly over the feed.
- **Checked (scripts/layout_check.mjs, on the published dist/):** phones 412 and 360 wide, a phone back from sign-in, back
  from sign-in with the viewport tag not in effect (put right with no reload), and with Chrome's Desktop site on (one reload
  at most, then the phone layout and the note); phone landscape 915; tablets 768 and 820 portrait, 1024, 1180 and 1280
  landscape; laptops 1280, 1366, 1440 (a short window, 700 tall), 1456, 1512, 1728 and 1920. It fails on the wrong layout, a page wider than the screen,
  any column off the widths above or unequal margins, anything cut off in the menu or right column, a menu button squeezed under 40px tall (a menu taller than the window scrolls inside itself), a For you card whose hook
  or first button (the Read pill) starts more than 1px off the card's grey line (one left edge, his first item of 21 Dec), or a story not over the
  feed. Run by "Checks", by "Feel check" on work branches ([part: layout]), and by "Deploy to Cloudflare" before it deploys.

### 3.26 One dictionary, say it once, and read means read (the 22 Dec round; DATA-SPEC and app)
- **One dictionary (his item 4, 22 Dec: "if I don't know about the word or term itself, the whole picture of the topics
  feels shallow and vague"):** scripts/terms.py builds `data/terms.json` from every published day and lib/timeless.json:
  each card's `gloss` [term, meaning, example] and its `xp.terms` [term, meaning], `[term, meaning, example, a]`, where `a`
  is 1 when the term can't be an everyday word or one story's phrase: an acronym; a term with an accent; one capitalised word
  of 5+ letters not in its stop list; or two to four words with no small or everyday word in them (its FUNC list), written
  capitalised or taken from an expert layer (`xp.terms`). A gloss of a story's own phrase ("all said no", "too expensive")
  stays on that card. So a writer gives a gloss term that names a concept a capital ("Liquidity trap"). import_day.py rebuilds it after every import, correction and redo; `python3 scripts/terms.py --check` fails
  when it is out of date. On a story's page (src/js/24zx-terms.js) the first use of a term with `a` 1 is underlined in the
  text, the parts, the quiz's question, tables and the Expert layer, never in a button, link, heading or number, at most 3
  a paragraph, found by looking up runs of up to 6 words, in slices of about 6 ms while the browser is idle; the card's own `gloss` is underlined there too. A term written in capitals (TIPS, FDI, DNA) is an abbreviation and is underlined only where the text writes it in capitals too, so the everyday word "tips" never opens the bond's note. A tap opens the word note (24yx-words.js). A word he has
  opened once (`dr_wseen`) is never underlined again; a starred term he knows keeps its weight but loses the line (`ky-kn`).
  So a writer glosses each new term once, on its first card, and it is explained in every later story.
- **Say it once (`SAYONCE_FROM`, from 22 Dec, checked: check_say_once; QUALITY-RULES 16):** on a news, markets, world,
  lesson or timeless card, no two of `hook`, `stl`, `see`, `take`, `why` and `b`'s first sentence share half or more of
  their content words (with at least 4 in the shorter). Each line has its own job: the hook is the surprise or the question,
  `stl` the story frame, `see` what the picture shows, `take` what it changes for you, `why` why it matters, `b` the point.
- **A picture adds to the text (`PICSAY_FROM`, from 23 Dec, checked: check_pic_says; QUALITY-RULES 16):** on a lesson or
  timeless card whose `v.k` is `steps` or `quad`, fewer than three quarters of `v.items` may repeat a sentence of `b` (an
  item repeats one when 60% or more of its content words, at least 3, are in that sentence; the rule needs at least 3 such
  items to refuse). The picture gives the idea's shape in its own labels; `b` explains it. The app shows a photo (`ph`) on
  a soft box in the card's colour and fades it in once it has loaded; a photo that fails to load is removed, so a card
  shows a real photo or none (24yr-photos.js, 99z-look.css).
- **A drawing shaped like the idea (`SHAPE_FROM`, from 23 Dec, checked: check_shape_day; G25):** at least one of the day's
  lessons draws its idea as a shape, `v.k` `tri` (a three-way trade-off), `cycle` (a loop) or `balance` (two sides),
  instead of a numbered strip (section 8's chart table). The other lessons keep steps, quad or a chart.
- **A rupee-level example in every money lesson (`RUPEE_FROM`, from 23 Dec, checked: check_rupee; G28):** a lesson on
  `micro`, `macro` or `fin` gives one everyday Indian example with a rupee figure, the rupee sign and digits ("₹40 a litre",
  "an EMI of ₹12,000"), in `b`, `rl.s`, `rl.x`, `take` or `try`.
- **`you` only where it is real (`YOU_REAL_FROM`, from 22 Dec, his yes of 21 Dec):** "Why this matters to you" is optional on
  news and markets cards. A grim story carries none (a loss of life is not a price or a bill). No two `you` lines of a day
  share a three-word run with two content words (such as "prices in India"). Every `you` still meets YOU_FROM's rules.
- **Question first (app):** a lesson's Guess first sits above its text on the story's page, so the question comes before
  the explanation; Use it keeps Try it today. The answer shows `q.w` (the why) and no longer repeats the right option, which
  is marked in green.
- **Read means read (app, his item 3):** a story is read when its last part that teaches (not Wander on, The series or the
  sources) has been half on screen with the story open 2.5 s (src/js/24r-read.js `teachLast`). Pick up where you left off
  measures the same way, and its row on For you is drawn again in place when a story closes or a post is read, folding
  away when nothing is left (24yk-upgrades.js `halfPaint`).
- **Guards (src/css/99x-guards.css, his item 1):** a number or marked word in a sentence (`b.nm`, `mark.ky`, `span.iq`)
  always stays in the line; "I knew it", "Not yet" and Challenge a friend are pills, never answer rows; Challenge a friend
  answers on itself (Opening…, then Sent or Link copied with a tick). A story's part tabs light the part being read (the
  last part whose top passed a third of the way down, or the last at the end), come into view centred only when the part
  changes, and fade on the edge that hides more (20-full-page.js `partPick`). A grim or tense story's big number never counts
  up, and a grim story never gets the big-number look.

### 3.27 The day's plan, reading speed and "Was this worth it?" (the 22 Dec round, G11 and G12; app only)
- **The day's plan (src/js/24yyz-plan.js, after every For you wrapper but the top and the newcomer's):** Today's posts
  still come from the edition's `today` list; the app decides their order once per app open and keeps it while the app
  is open, so a post he reads leaves and the rest stay put. The first post is light and has a picture where one fits (a
  hopeful or calm story, a lesson whose hook is a question; never markets or a grim story); after two hard posts or a
  grim one comes a light one; the same kind or topic never sits twice in a row when another fits; what he reads most
  comes earlier; and the lesson or timeless idea with the most to answer (a quiz or Guess first, a question hook) closes
  the day's run, so the day ends on its best "aha". Reviews and older cards stay after the run. Pacing and the quote rule
  (3.4) run again after it and normally find nothing to move. Lessons in Today come from at most 3 topics (his default 2,
  22 Dec): the `today` rule already gives 4 lessons, one money, one science, one mind and the Wisdom or verse card, and
  every topic stays in Lessons and Explore every day (his rule of 13 Dec).
- **Harder where he is ready (src/js/24zv-recall.js):** a question shows its choices only after "Think first, then show the
  choices" when he knows the topic (4 or more right answers in it, 80% or more right) or when the card is a review; a review
  (an idea missed, or seen 1, 3, 7 or 21 days ago) comes back as a fresh question to answer from memory, labelled "Back again ·
  from memory", not as the card he already answered. A post in a topic he knows also opens at Simple, the gist, when his
  default is Standard and he hasn't picked a level for it (Expert for the topic still wins). Each return asks in another way:
  the first as the question again, later ones (and ideas only seen) as "In one line, what is the idea of ...?" with Show me giving
  the card's `take`. Needs no new field in a day file.
- **Reading speed, not seconds:** each topic's weight compares the time spent on a post with the time it needs (its
  words at about 250 a minute), so a long post read in full counts the same as a short one (`ex`, `dx` in dr_prof).
- **Was this worth it? (src/js/24zy-worth.js, his default 6):** at the end of about one story in five (a fixed pick by
  the post's id; never a review, a timeless card from the library or a meme) one quiet line asks "Was this worth your
  time?" with Yes and Not really. The answer stays on the device (`dr_worth`, the topic's `wy` and `wn`) and moves the
  topic's weight a little; the line turns into a thank-you and never comes back for that post. No pop-up, no reminder.
- **The end of the day (src/js/24zz-day-end.js with src/css/30z-story-end.css, G13):** the day still ends ("A good place to
  stop", 12 new posts and up to 3 reviews), and the end gives him something worth going on with: tomorrow's question first;
  "What you learned today", the take-away of up to three posts read today, lessons and ideas first (in place of the single
  "One line to carry"); the end-of-day check as before; and "Go deeper", one idea he hasn't opened that leads on from a post
  he read today (its link's reason as the small line). Nothing there repeats a post from the day's list.
- **Your path (src/js/24yyy-path.js with src/css/30z-story-end.css, G14, his default 3):** one subject followed from the start,
  one step a day: Money (the default; micro, macro, money, fin), AI (ai, ml, cs) or The mind (psych, pers, philo, grit),
  or Off, under You, Settings (`dr_path`). The steps are that subject's lessons, oldest first; a step is done when read. If
  today's posts hold an unread lesson of the path, it is the step and carries a thin bar ("Your path · Money, Step N of M");
  if not, the oldest unread step comes in as one of the up to 3 older cards, never as a 13th new post.
- **You wrote this (src/js/24yyw-wrote.js, G15):** once a day, after the third post, one of his own highlights or notes from
  6 to 30 days ago comes back, oldest first and each once (`dr_ywt`), with the post it came from; Share and Hide as on the
  other boxes. Not on a new reader's first days. His one-line take is the note on any story (A line for yourself).
- **Growth on You (src/js/24yyx-growth.js, G16):** one line at the top of You: ideas learned, new words looked up and how
  far along the path he is, this week only, and nothing on a week with nothing yet. No score to chase, no streak to lose.

- **The plan learns him (G23, 22 Dec; plan section 3):** the first post is a news story with a real photo, not grim or
  tense, under the day's Wait, what? fact. After it, each place goes to the post that scores best on his reading weight,
  a change of kind and topic, the effort pacing, and its **level fit**: his mastery of the topic, m = (right + 1) / (right +
  wrong + 2) from his quiz answers, sets the lesson level that fits (1 below 0.55, 2 up to 0.8, 3 above), so most answers
  land right but not all. **After 10 pm and before 5 am** heavy posts weigh more against their place and two in a row
  count sooner. **One post in the first eight comes from outside his three most-read topics.** Up to **two due reviews
  move up to after post 7**, and **his path's step is post 9** (plan section 3's slots). Every place keeps a reason, and
  **Why this card?** in the ⋯ sheet says it ("Kept for the end of today's posts: the one that teaches the most", "Outside
  your usual topics, so the day keeps some range", "Due for review", "At your level"...). **?plan=1** opens a panel that
  lists each post's place, kind, topic, effort, fit, his mastery and the reason, for checking by eye. All of it stays on
  the phone (src/js/24yyz-plan.js; Why this card? in 24yk-upgrades.js).
- **Tomorrow's question at the top (G27):** the same question the end of the day shows (a timeless card's `ask`, picked by
  teasePick in 24y-more.js) also sits under the date on the briefing row, once the library has loaded (src/js/24yz-top.js).
- **One next step at a story's end (G26, 22 Dec):** the Next part shows one card: "Next question" with the related card's
  own question (its hook when it ends in "?", else its guess or quiz question) and "Find out", or "Read next" with its reason
  or title and "Open" when it has no question (23 Dec: a markets card showed a title under "Next question"); the rest sit
  under More related (src/js/24w-wander.js, wanOn).
- **The plan, finished (his "complete all the pending", 23 Dec; G29 to G34, all app only, src/js/24yyz-plan.js unless named):**
  the day's order is saved (`dr_plan`) and kept between opens until the next edition; each post's score adds freshness
  (today's news counts most in the morning and fades over the day, lessons steady) and surprise (a question, something to
  guess, a twist or a figure); with "How long have you got?" set, the plan orders the whole day and then keeps what fits,
  its first post first and its best "aha" last (TLIM, with `r._full` from 24ye-mix.js); at least a tenth of the run comes
  from outside his top topics, a quarter in a new reader's first 3 days, and a reader who picked interests also gets that
  share of posts from other topics, marked Outside your usual (24zn-newcomer.js); the card One thing explains is never the
  first post. Reviews come back in turn as the question, the card's big number ("what was the figure for ...?"), the idea
  in one line, then "explain it to a friend" (24zv-recall.js); two right answers in a row on a topic (`dr_rstk`) make it
  harder: recall first, Simple first, and lessons one level up.
### 3.28 The calm new look (his yes on the Sutras new look mockup, 22 Dec 10:45 AM IST; G18 to G21; app only)
- **One accent, two typefaces:** warm saffron (`--sf`, #F4A340 on black, #A5560A on light, both 4.5:1 or better) is the only
  accent on cards, the story page and the end of the day, and it marks only what can be tapped or his own progress (Read, the
  path's bar, the dictionary's dotted line). Each hook, story headline and quote is set in the phone's own book serif
  (Georgia, Noto Serif; the variable DR Newsreader made a story open 40 to 50 ms slower on a slowed phone); everything else in
  DR Inter. Black stays black; light mode is warm white (`--box`, `--ln1`, `--ln2`, `--ink`, `--mut`).
- **Less on a card:** no topic avatar and no coloured topic label (the kind line is small grey capitals); Read is the one
  filled button, with Mark read and the heart beside it; Save and Share live on the story page; ⋯ stays.
- **The story page:** no tone pill and no part count; the part tabs share one quiet style, the current one in the text's own colour over a saffron bar; Mark read,
  Like, Save, Note and Share sit under the text, after the story (`.dfoot`, src/js/24zzz-look.js), not above it.
- **The minimal look (G24; his option B on the before-and-after, 22 Dec 6:17 PM IST):** six text sizes, 13, 15, 17, 20, 26
  and 34 px, in every stylesheet (sizes from 40 up stay for the big number's figure; a line height in px follows its size);
  two type families, DR Inter and the phone's own serif (Georgia, Noto Serif), plus the Devanagari face for Sanskrit and
  Hindi, so Anybody, Bricolage, Caveat, Cormorant, Fraunces, Newsreader and Space Grotesk are no longer served (they stay
  in fonts/ for scripts/og_image.py; tools/publish.mjs leaves them out, sw.js dr-v16); under a story **Mark read, Save, Share
  and ⋯** (with Guess first on a lesson), where ⋯ opens Like and Note in the same row (24zzz-look.js); each post's grey line
  is "kind · day · N min" (mkMeta and mkMin in 24ym-mockup.js: the text at his level, why, take, try, the parts and the
  question, at about 180 words a minute, plus half a minute to answer); the day's name in the serif at the top; space, not lines,
  between posts; One thing's drawing on the card itself, with no inner panel. Lessons stay question-first cards and the
  story keeps its part tabs (both left out on purpose: each would cost him use).
- **The whole app in the one accent (the final sweep, 22 Dec):** the boxes between posts (the meme, Wait, what?, Back again,
  the bridge) sit on the page's own black or white with a saffron label; Both sides is drawn like the posts around it, with
  its two sides weighted the same (no green for one and red for the other); Make a call and One thing sit on the quiet box;
  a key word in the text has a soft saffron underlay (none on a grim story), a figure is bold in the text's own colour, and a
  word to tap for its meaning has a dotted saffron line (markets keep green and red for up and down). The old link blue
  (`--xb`) points at `--sf`, and a saffron fill carries `--sfk` text, never white. The yellow of good-news stories, his
  highlights, his mix and Wait, what?'s buttons, search's yellow and mint marks (a searched word saffron, a related word a
  softer saffron), search's clear button and tab line, and Install app in the side menu follow the same accent.
- **Say it once on the big number:** when the big number's caption and the hook under it share half or more of the shorter
  one's content words (at least 4), the card shows the caption only (mkSame in src/js/24ym-mockup.js).
- **One thing's drawing:** `one.v` when the edition gives one, else the chart of the story it explains when the small
  picture can draw it, else `one.see` beside the topic's sign, so the drawing shows the idea and never only its title
  (src/js/24yv-stories.js). Give `one.v` (steps or quad) for the best picture.
- **The boxes keep their places after the plan:** the plan (3.27) moves posts, so the meme (after post 2), Wait, what? (after
  post 4) and Back again (after post 7) are placed again in the new order (planAnchors in src/js/24yyz-plan.js); none lands
  above the first post.
- src/css/99z-look.css is the last word on colour and type for these; it never changes column widths (30y-wide.css) or how
  inline words look (99x-guards.css).
- **The look, finished (23 Dec; G35 to G40):** space on a 4-point grid (margins, padding and gaps of 4, 8, 12, 16, 24, 32
  or 48; 1 to 3 for hairlines; larger values and calc() stay); two corner sizes, 12 (pictures, buttons, boxes) and 20
  (sheets and big panels), plus round pills, circles and 2 to 4 for thin bars; one press for every button (scale 0.97 and a touch darker, never with reduced
  motion), one easing curve (`--ease`) with 160 ms for a press and 280 ms for things appearing, and a short haptic on Android
  phones (24zzzu-press.js); a story's parts have small serif subheads with no number; the chips under
  a card are "Related"; after a story's text one line asks "Your take, in one line" and keeps it as his note on the card,
  under You, Notes (24zzzt-take.js); scripts/layout_check.mjs checks one left edge on For you cards and the story page.
  A new style uses these spaces, corners and the press, and repeats no rule that is already there.

The style files, 23 Dec: the 60 files became 18 in the same order (the built page was the same, apart from file names in
comments), and 691 lines that could never show anywhere were taken out: each had a later rule with the very same selector,
the same property, at least the same !important and the same or no @media around it, and no value a browser might not
know. The light twins (tools/light.mjs) came out byte for byte the same, and scripts/style_same.mjs found every element's
style unchanged on every screen in both modes at phone, tablet and laptop size. A cleanup like it uses the same check.


## 4. Fields by kind

**News and markets**: `big` (news, from 20 Dec, required on every news card with `facts`: 40 to 120 characters, no digits, one plain sentence on what the first fact's figure counts, such as "The Senate's vote to override the veto, with only one senator on the president's side"; For you shows it under the figure when it draws the card's number big; never a 4-word run from `t` or `hook`), `when`, `hook` <110, `b` <380, `why` <260, `facts` (≤3 pairs, label ≤14, value ≤12),
`v` (chart, section 8), `dt` (story page):
- `dt.d` — `p` up to 460 characters and/or `pts` up to 4 items. Only what no other part says (section 5.2);
  leave `dt.d` out rather than repeat.
- `dt.n` — `f` up to 4 pairs (label ≤18, value ≤14), `p` up to 320, optional `vs` (section 5.3). Only numbers
  said nowhere else on the card.
- `dt.w` — `pts` up to 4 items of 60–130, each a new point, not a retelling of `why`.
- `dt.s` — extra https sources.
- `hero` — `1` on the top 3 to 5 news cards of the day. A hero card gets a bespoke composed picture
  (section 6.2) and a taller frame. At most 5 per day.

**Markets**: the first card is the day's `snapshot` (chart with 8 tiles).

**World**: 0 to 5 cards. A world card is new each day: it is never copied forward from an earlier day,
and its key, story and facts must not have run in the last 60 days (section 9). When a world story moves on,
write a new card with a new key about what changed, and say nothing the earlier card said. A day with no new
world story has no world cards; the app shows an empty World list.

**Lessons**: `hook`, `b`, `take` <200, `try` <160, `q` `{q, o:[3–4 options], a:index of the right one, w:why}`, `lv` 1–3,
`ref` (key of an earlier lesson it builds on, must exist in history). Every topic appears at least once a day,
`veda` (Shastras and Vedas) included. `veda` cards also need `vr` and `sk` (section 5.4).

**Lessons, from 17 Dec: full but brisk.** A lesson gives real understanding, not a vague line. Every lesson,
`veda` and `wis` included, has these parts, in this order on its page (example 11.4):

| Part | Field | Length (characters) | What it holds |
|---|---|---|---|
| Hook | `hook` | 50–109 | a question or a surprising fact, from today's news when the link is honest |
| The idea in plain words | `b` | 180–379 | the one idea, its proper name marked with stars, and one concrete example |
| How it works | `dt.d` | `p` 220–460, `pts` 3–4 steps of 30–160 | the mechanism, then its steps in order |
| A real example | `dt.e` `{h?, p}` | `p` 180–460 | one real case told in full: today's story when the link is honest, otherwise a well-known real case from a source in `s` |
| Worked numbers | `dt.n` | as for news (optional) | only when numbers help |
| Watch out | `dt.m` `{h?, p}` | `p` 100–320 | the common mistake, the trap or the limit of the idea |
| In your life | `dt.w.pts` | 3–4 points of 50–130 | each a different, concrete place to use the idea this week |
| Remember, Try it, Quiz | `take` 50–199, `try` 60–159, `q` | | as before |
| The idea's name | `idea` | 1–6 words, 3–60 | such as "demand-pull inflation"; never taught before (section 9.2) |
| Sources | `s` | at least one https page | where the idea and the example were checked |

`h` on `dt.e` and `dt.m` is optional (3–24 characters); the app's headings are "A real example" and "Watch out",
and for Wisdom "From the work" and "Where it can mislead". The card in the list stays clean: subject, hook,
headline and picture; the depth is on the lesson's page. Lessons a day: 14 to 18 from 17 Dec (13 to 17 before).

On screen the quiz `q` is "Show me" (his pick, 18 Dec, in place of a test): under "Think first" the question and its
options sit as a plain list; Show me marks the right one and shows `q.w`, then the reader says "I knew it" (counts
toward the day, like a right answer did) or "Not yet" (the idea comes back for review tomorrow). The data is the
same: `q` `{q, o, a, w}` with one clearly right answer, so `w` must explain why it is right in its own words.

**Economics (`macro`, from 17 Dec)**: the whole economy: growth, inflation, money and interest rates, jobs, trade,
budgets and policy. Shown in the Economics tab with `micro` (everyday choices, prices and markets). At least one a day.

**Finance (`fin`, from 17 Dec)**: one or more a day, each with `fs`, its side: `world` (global money, currencies,
crises, debt), `country` (a nation's budget, banks, central bank, public debt), `business` (how firms raise, spend
and earn: cash flow, balance sheets, valuation) or `personal` (saving, investing, loans, insurance, tax,
retirement). Today's finance lessons are never all on yesterday's side. Explain; never advise buying or selling a
named product. Example 11.8.

**Wisdom (`wis`, from 17 Dec)**: exactly one a day: one great work that gives real insight into life, the world,
people or nature: a self-help book, a great novel, a biography or memoir, an essay or article, a speech, a letter
or a short note by a great author. Example 11.7.
- `wk` `{a: author 2–60, w: title 2–90, k: kind, y: year (optional, such as 1946 or -400 for 400 BCE)}`; `k` is one of
  `book novel biography autobiography memoir essay article speech letter poem play story note talk diary`. The app
  shows the title and author under the headline, and the kind beside the subject ("Wisdom · Memoir").
- `amp` 60–200: what the work strengthens in a reader (patience, courage, clear thinking, kindness...).
- Explain the work in our own words. Exactly one short quote, in `qt` (25 words and 160 characters at most,
  `qt.by` written as `wk.a`), read today on a page listed in `s`; never long passages of a work under copyright.
  Before 20 Dec `qt` was optional; from 20 Dec it is required, because For you shows it as the card's quote (3.10).
- `dt.d` is the big idea, `dt.e` a scene, story or argument from the work, `dt.m` where the idea can mislead,
  `dt.w` how to bring it into an ordinary day, `try` one small step for today.
- `s` lists at least one https page about the work, read today.
- The same work (author and title) never runs twice; the same author waits 30 days; the kind of work changes from
  yesterday's (section 9.2).

**Poems**: `lines` 2–6 (90 characters each at most), `by`, `b` <300. Roman script. From 23 Dec 3 a day, each by a writer on the
roster (section 5.5), which says what `by`, `wk` and `s` hold; before that, original or truly public domain. Always attributed. Never glorifies despair, self-harm or giving up; ends on reflection,
dignity or a small way forward.

### 4.1 The six topics of 19 Dec: `phys chem envs mnat anim grit` (one of each every day from 20 Dec, checked)

Shubham, 19 Dec, asked for Physics, general chemistry ("chemistry about the mother nature, the day-to-day life"),
environmental science, mother nature, the animal kingdom, and manhood and mental toughness, in today's edition and
every one after, never repeated. Each is a lesson like any other (every part above, `xp` from 20 Dec, an https
source, a picture with an insight), and each day from 20 Dec has one of each.
- **Physics (`phys`)**: how the physical world works: forces, energy, light, heat, sound, electricity, matter,
  space; one law or effect explained through something the reader sees.
- **Everyday chemistry (`chem`)**: the chemistry of daily life and nature: cooking, cleaning, rust, soap, batteries,
  colours, smells, the air and water around us.
- **Environmental science (`envs`)**: how the living world and its systems work and change: climate, water, soil,
  pollution, ecosystems, energy, with measured evidence; no doom, no slogans.
- **Mother nature (`mnat`)**: the planet's wonders and processes: weather, oceans, mountains, rivers, forests,
  seasons, plants and fungi.
- **Animal kingdom (`anim`)**: one animal or animal behaviour, explained from field studies and natural-history
  sources.
- **Manhood and mental toughness (`grit`)**: discipline, responsibility, courage, keeping your word, handling
  pressure, failure and fear, from sports and resilience psychology, Stoic and Indian philosophy, and real lives and
  memoirs, with evidence. Positive and respectful to everyone: no "manosphere" talk (alpha, sigma, red pill, high-value
  man...), nothing that speaks down to women or anyone else, no pseudo-science (the checker refuses those words).

Never repeated (check_sci, on every earlier day file, not a window): beyond the idea check every lesson has (section
9.2), a lesson in these six never reuses a source page, a headline that says the same thing, or the same real
example (`dt.e`). The Lessons screen shows them in two tabs, "Science and nature" (`phys chem envs mnat anim`) and
"Mindset" (`grit`); For you has one "Science & nature" chip, and `grit` falls under Ideas. A real photo (`ph`, 3.13)
is welcome on these when it shows the thing taught.

## 5. Lettering: `ty`

One named style per card, optional. All fonts are free (SIL OFL 1.1) and stored in `fonts/` (see
fonts/LICENSES.md). Body text is always Inter. The headline animates word by word with the third part of
`fx`.

| `ty` | face | feel | use for |
|---|---|---|---|
| `report` | Inter, heavy | plain and firm | steady news, default |
| `elegy` | Newsreader | quiet serif | deaths, disasters, grief |
| `alarm` | Anybody, condensed and heavy | urgent | tense news, sharp market falls |
| `warm` | Fraunces, soft | warm and human | hopeful news, deals, rescues |
| `bright` | Bricolage Grotesque | lively | upbeat news, records, launches |
| `ledger` | Space Grotesk | numbers first | markets on an ordinary day |
| `essay` | Fraunces italic | reflective | philosophy, ethics and Wisdom lessons |
| `lab` | Space Grotesk | precise | maths, computing, ML and AI lessons |
| `play` | Bricolage, slightly narrow | curious | game theory, psychology, persuasion, economics and finance lessons |
| `ink` | Cormorant italic | lyrical | poems |
| `atlas` | Anybody, wide | big picture | World now |

If `ty` is missing or unknown, the app picks: poems `ink`; World now `atlas`; lessons by topic as above;
markets `alarm` when tone is grim or tense, else `ledger`; news by tone (grim `elegy`, tense `alarm`,
hopeful `warm`, upbeat `bright`, steady `report`). Set `ty` only to override that choice.
Grief and poems (`elegy`, `ink`, `essay`, any grim card) only use the calm headline motions
`rise blur slide`.

### 5.1 Key words, key points and quotes

Every card styles what matters the same way, so the reader's eye lands on it. Formatting only: the
typeface does not change.

| What | How to write it | How it shows |
|---|---|---|
| Key word or phrase | wrap it in stars: `*complete ceasefire*` | bold and bright, with a soft underline in the card's colour |
| Key-point line | the fields `why` (news, markets), `take` (lessons, poems) and `try` (lessons) | a line with a coloured bar and a coloured label: Why it matters, Remember, Try it today, Take with you |
| Short quotation inside the text | curly quotes: `“all is well, Ma”` (6 to 240 characters inside) | italic, set apart |
| Pull quote | `qt`: `{"q": the exact words, "by": who said them}` (optional) | a set-apart block with a large quote mark and the speaker underneath, on the story page; poems' lines use the same look |

- **Every card's `b` marks 1 or 2 key words or phrases** with stars. Stars may also go in `rl.s`, `rl.x` (each as `b`, section 3.3), `why`, `take`,
  `try`, `dt.d.p`, `dt.n.p` and the `dt.d` / `dt.w` points; nowhere else (never in `t`, `sh`, `hook`,
  `facts`, `lines`, sources or links). At most 2 per field; each 1 to 8 words, at most 60 characters,
  no space just inside a star. Mark the words a reader should remember: the decision, the thing that
  changed, the idea's name. Numbers are already shown bold, so mark words, not bare numbers.
- Stars count toward a field's length limit. Anywhere the app cannot style them (share text, pictures,
  search) it shows the plain words.
- `qt.q` is the bare quoted words, 20 to 220 characters, no stars or quote marks (the app adds them).
  `qt.by` names the speaker, 2 to 80 characters. Only a quote read word for word on a page listed in
  that card's `s`, the same day. Never shorten a quote so it changes meaning, and never invent one.
- Curly quotes must be balanced in every string.

### 5.2 One fact, one place (round 5, from 15 Dec)

Each fact lives in exactly one part of a card. A reader who goes headline, text, picture, number strip, story
page should meet something new at every step, never the same fact twice.

- **No numbers in headlines.** `t` names what happened in words; the number goes in the text, the picture or
  the strip. A number that is part of a name is fine ("Voyager 1", "S&P 500", "a 10-year bond").
- **Each number appears once on a card**: in `b`, `hook`, `why`, `take`, `facts`, the picture (`v`), `dt.d`,
  `dt.n` or `dt.w`, but not in two of them. The picture is a place: if the chart shows 121 injured, the
  text does not say 121.
  The same value in another spelling is the same number: "20 million", "20M" and "20,000,000", or
  "₹2 lakh" and "200,000", all count as one figure. The checker reads K, M, B, T, bn, mn, cr, lakh, crore,
  thousand, million, billion and trillion.
- **The number strip (`facts`) only carries numbers said nowhere else.** If every number already sits in the
  text or picture, leave `facts` out.
- **No phrase of 4 or more words repeats** across a card's parts (the quiz excepted: it tests the card).
- **Across the day**: no two cards share an exact figure (4 or more significant digits) or tell the same story.
  The markets snapshot (first markets card) is the one place for closing levels; other cards describe the
  move in words or use a different figure.
- **Each part has one job**: `b` says what happened; `why` says why it matters to the reader; `dt.d` gives
  background not in `b`; `dt.n` gives extra numbers; `dt.w` says what to watch next; `take` is the one line
  to keep. A part with nothing new is left out.

`scripts/check_day.py` checks all of this and names the two places a repeat sits.

### 5.3 More places for a fact (optional)

| Field | On | Shape | Shows as |
|---|---|---|---|
| `st` | news, markets, world | 3–24 characters, such as `"Early count"`, `"Not signed yet"` | a small status tag beside the headline |
| `said` | news, markets, world | 1–3 `{"by": who, "w": what they said in our words (10–140), "r": role or where (≤40)}`; needs `s` | who-said-what lines on the story page. A paraphrase: no quote marks (use `qt` for exact words) |
| `sb` | markets | 1–3 `{"l": label ≤18, "v": actual ≤10, "ex": expected ≤12, "r": "beat"/"miss"/"met", "n": note ≤20}` | a scoreboard (results against forecasts); replaces `facts` on that card |
| `term` | any | `{"w": the word (2–30), "m": its meaning in plain words (10–120)}` | a term and its meaning on the story page |
| `take` | news, markets, world | < 200 | a Remember line on the story page |
| `gl` | poems | 1–5 `[word ≤16, meaning ≤24]` | a glossary of Urdu or Hindi words under the poem |
| `dt.n.vs` | news, markets, world | exactly 2 `[source ≤22, value ≤12]` | two sources that disagree, side by side |

Each area marks key words, points, numbers and quotes its own way (the app picks the area from the card):
disasters and grim news quiet (plain bold, grey squares, muted red numbers); markets green or red boxes with
▲/▼; world and everyday news a blue underline with numbered points; good news a yellow marker with ticks;
lessons a dotted purple underline with flashcards; Shastras and Vedas saffron; poems colour only. The data is
written the same way for all of them (section 5.1); only the look differs.

### 5.4 Shastras and Vedas (`tp: "veda"`, from 15 Dec)

One lesson topic covering the Vedas, Upanishads, Bhagavad Gita, Shastras and related classical texts. At least
one card a day. Each card teaches one real verse or passage, in plain words, with its Sanskrit or Hindi terms
shown properly every time.

| Field | Rule |
|---|---|
| `vr.dv` | the verse in Devanagari, 1–4 lines, copied exactly from a source in `s`. Devanagari only |
| `vr.tr` | its transliteration (IAST, with diacritics), one Roman line per Devanagari line |
| `vr.en` | the meaning in English, 20–420 characters. A public-domain translation (credit it in `vr.by`) or a plain meaning in our words (`vr.by`: "Plain meaning, not a word-for-word translation") |
| `vr.by` | who translated it, optional, 3–80 |
| `vr.src` | the citation: text name and number, such as `"Rig Veda 1.164.46"`, `"Bhagavad Gita 2.47"`, `"Katha Upanishad 1.2.23"` |
| `sk` | 2–5 key terms, each `[Devanagari, transliteration, short meaning]`, such as `["कर्म", "karma", "action, work"]` |
| `s` | at least 2 https sources where the verse text was checked, read that day |

- **Never invent or reconstruct a verse, a translation or a citation.** Copy the Devanagari from a source
  page, and check it against a second source before using it. If the two disagree or cannot be read, pick
  another verse.
- `t`, `hook`, `b`, `take` and `try` stay in Roman script; Devanagari goes only in `vr.dv` and `sk`.
- Say plainly where readings differ (for example, two commentators reading a verse differently). Present
  the text with respect: no claims that it proves science, no mockery, no preaching.
- `b` gives the context (who says it, to whom, where); `vr.en` gives the meaning. Do not retell the verse in `b`.
- A verse (`vr.src`) never repeats within 60 days, and no story or teaching repeats any other topic's card
  (section 9).

### 5.5 The writers (from 23 Dec, `WRITERS_FROM`, checked by `check_writers`)

Shubham, 23 Dec, gave the poets, shayars and philosophers he admires and wants each of them in the daily edition, with more
under-recognised writers beside them. The roster is `lib/writers.json`: his 25 (`his: true`, never dropped) and the lesser-known
ones, each with the years, the tradition, the idea in our words, what may be quoted (`may`) and places to start.
`python3 scripts/check_day.py --writers [DATE]` prints whose turn it is; who ran when is read from the day files.

- **Three poems a day.** Two by writers from his list: the one who has waited longest, always, and another of the first 6 waiting
  (21 poets, so about 11 days a round). One by an under-recognised writer among the first 8 waiting. Not all three of one tradition.
- **The Wisdom card** goes to Nietzsche, Dostoevsky, Kafka or Gibran whenever one of them has not run for 30 days. Its other rules
  (section 4) hold. Other days it is any great work, as before.
- **Real lines (`lines: "pd"`):** `by` is "NAME (years), WORK", at most 60 characters (the card shows what stands before the first
  comma). `wk` `{a, w, k, y}` names the work and the year it was first published, before 1929 (the year may be left out for a
  writer who died by 1800). English lines by someone who did not write in English name the translation in `by`: "tr. NAME, YEAR"
  before 1929, or "tr. Sutras" for our own. `s` holds 2 pages from different sites that print the lines under this name, read today.
- **Idea only (`lines: "own"`: Jaun Elia, Nirala, Dinkar, Bachchan):** their work came out too late to print. `lines` are ours, `by` is
  exactly "On NAME (years): lines by Sutras", no `wk`, `xp.how` or `dt.d` says the lines are ours, and `s` has a page about the person.
- **Wisdom quotes from the roster** come from work and translations of before 1929; a source's name in `s` says which translation
  ("Zarathustra, tr. Thomas Common, 1909").
- **Never printed:** the lines under `no` in the roster (wrongly credited or under copyright), any line that already ran, and the
  app's own built-in poems (`used`).
- `lib/writers.json` is for the edition and the checker; the app does not read it.

## 6. Pictures: `art`

**The card face (from 18 Dec, checked).** In the timeline a news or world card shows its headline, the first
sentence of `b`, the picture and up to 3 `facts` tiles; a lesson shows `hook` and `t`. So on news and world cards:
the first sentence of `b` is 90 to 240 characters, `facts` has 2 or 3 tiles (at least one with a figure), `why` is
at least 80 characters, a `kit` picture has at least 2 parts whose `l` labels come from the story's facts, and a
`stat` chart carries `of` or another chart kind is used. A lesson `hook` is never only a question. See
QUALITY-RULES 1a.

### 6.1 Preset scenes (works today)
`{ "s": <scene>, ...parameters, "tag": <short label on the picture>, "cap": <one-line description, used as alt text> }`

Scenes in use: `deal summit peace road blast climate space market oil bond bank chip dial piles vote capitol
strait factory flows council levers board duo ship lock meet poem chalk`. Each has its own parameters
(for example `deal`: `fa fb la lb doc goal`; `dial`: `v` (the figure shown), `g` (needle 0–1, or a short name such as `VIX`; then `v` sets the needle on `min`–`max`, VIX defaults 10–45), `lo hi tag`; `piles`: `items [label, n, colour, text]` (n is the real amount; piles are scaled so the biggest is 14 coins);
`poem`: `m` = `moon stars heart garden sunlight seasons mirror phone weight lamp road`; the app draws each of
these in line art, and from 19 Dec the checker takes only these, the list `poemMotifs` in scripts/vocab.json). The full parameter table is
added in item 9. The scene `scene` (raw drawing) is never written by the daily run.

### 6.2 Composed pictures (`kit`)
For stories no preset fits, and for every hero card, the picture is composed from a kit of drawn parts:

```
"art": { "s": "kit", "set": <place>, "sky": <sky>, "parts": [ {"p": <part>, "x": 0-360, "y": 0-200, "z": 0.3-2.4, "l": <label?>, ...options} ], "tag": "...", "cap": "..." }
```

- `set` — the place: `plain mountains village dry desert airport city coast sea farmland chamber office space`.
  Parts stand on the ground at or below the place's horizon (about y 145–160; `sea` 120; `space` has no ground).
- `sky` — `day dawn dusk night overcast snow haze storm space indoor`. The app enforces tone: a grim card
  never gets `day` or `dawn` (it becomes `overcast`), a tense card never gets `day`, and a hopeful or
  upbeat card never gets `storm`. Use `indoor` with `chamber` and `office`, `space` with `space`.
- `parts` — up to 8. Each part stands on its base point (`x`,`y`) on the 360 x 200 grid; `z` scales it
  (1 is the drawn size). Parts lower on the picture are drawn in front. `l` puts a small dark label above the
  part (keep it under about 22 characters). Options: `r: 1` mirrors a part; `c` is a colour (`#rrggbb`);
  `f` is a two-letter flag code (section 6.3).
- Rule: the parts come from the story's own facts (what happened, where, to whom). No two cards in the last
  7 days may share the same `set` + parts list. `cap` describes the picture in plain words (alt text).
- A composed picture is never cropped: lay it out for the whole 360 x 200 frame.

Parts (drawn height at `z: 1`, options):

| Group | Parts |
|---|---|
| Places and buildings | `house` (44, `c` wall colour; snow on its roof under a `snow` sky), `ruin` (34, a collapsed home), `tent` (34, `c`), `tower` (86, airport control tower), `terminal` (40), `datacenter` (50), `rack` (60, server rack), `bank` (90), `parl` (90, parliament), `factory` (70), `hall` (60, columned hall) |
| People | `person` (108, `pose` stand/point/think/hold/wave/cheer, `sk` skin 0–4, `hs` hair short/swept/side/bald/long/bun/cap, `c` clothes), `rescuer` (108, helmet and orange vest), `child` (70), `crowd` (70, four people), `queue` (70, five people waiting), `leader` (108, in a suit; `f` lapel flag; `pose` also shakeR/shakeL for a handshake pair) |
| Transport | `prop` (40, turboprop airliner), `jet` (34, `climb: 1`), `truck` (40, relief truck), `car` (34), `ship` (40, `oil: 1` tanker, `war: 1` warship) |
| Land and weather | `tree` (56), `pine` (60), `acacia` (56), `dryplant` (24, withered plants), `crop` (30), `crack` (6, a crack across the ground, about 120 wide), `rubble` (14), `rock` (22), `smoke` (60), `fire` (30), `cloud` (40, `rain: 1`), `bird` (20, flying), `perch` (22, a bird sitting), `dove` (30, with an olive branch), `branch` (30) |
| Things | `bowl` (16, empty bowl), `sack` (30, food sack), `crate` (24), `chair` (44), `table` (30, about 140 wide), `flag` (66, flag on a pole, `f`), `sign` (44, with `l`), `pin` (40, map pin), `screen` (60, video screen, `f` shows a flag on it), `heater` (24), `well` (34), `cloudup` (44, cloud with an up arrow), `pill` (40, medicine bottle), `laptop` (50, laptop with a falling line), `seesaw` (30, `w` width, `tilt` degrees) |
| Space | `sun` (24, a far, small sun), `planet` (40, `rr` radius, `ring: 1`, `q: 1` draws a question mark), `icy` (10, a small icy body), `orbit` (an orbit ellipse centred on x,y; `w` half-width; `dash: 1`), `telescope` (50) |

Hero cards (`hero: 1`, section 4) must use `kit` and are shown in a taller frame: the picture gains 40 units of
sky above y 0, so keep the tag and labels within the normal frame.

### 6.3 Flags
Two-letter codes the app can draw (an unknown code draws nothing): us in cn jp il ir ru ua rs de fr it be ca gb eu
za br eg kr un sa so ss ye sy iq ae qa tr pk bd np lk af mx ar au nz id pl nl at hu bg ee lt lv th ie ro ng ml td
ci pe es pt ch se no dk fi gr vn ph my sg tw kp cl co ve cu ke et sd ly ma dz gh ps jo lb kw om bh az am ge by kz
mm ht.

### 6.4 Lesson pictures
A lesson draws a board with its title and an icon for its idea. The app picks the icon from words in the
title and never repeats one on the same day. To choose it yourself, set `ic` on the lesson to one of:
`dtree hourglass pen layers anchor flagp pin bell three quest gap gate split scale target brain bulb book eye
clock globe person people gear shield chat heart bolt coin chip gov deal leaf factory up down`.

### 6.5 How the app draws them (round 3, from 15 Dec)
Nothing above changes for the daily run: it keeps writing the same `art`, `facts` and `v` fields. The app now
turns them into a clean line-art chart in the style of a news graphic: no figures, characters or people, only
lines, numbers and simple line icons, each section in its own colour and background pattern.

| Section | What the picture shows | What it draws from |
|---|---|---|
| News | a line icon, the `see` sentence, and the story's chart (a steps or quad chart runs across the whole picture under `see`) | `see`, `v`, words in the headline for the icon |
| Markets | the `see` sentence beside the chart (bars, diverging bars, a dial, a trend line, the 8-tile snapshot) | `see`, `v` |
| World now | the `see` sentence beside a seat chart, timeline, link or bars | `see`, `v` |
| Lessons | the subject, the `see` sentence and the idea's diagram: steps or four boxes across the picture, or a chart beside `see` | `see`, `v` (from 19 Dec required; before it, a lesson with no `v` showed only an icon) |
| Poems | one quiet line drawing of the poem's image, the title and the `see` sentence under it | `art.m`, `see` |

The `facts` tiles are shown under the picture on the card face (section 6, the card face), not inside the
picture, and the `kit` parts and their labels in `art` are kept for the story page and for older renderers: the
line-art picture on the card does not draw them. So the meaning a reader takes from the picture comes from `see`
and `v`, and both must be about this card (section 6.7).

The picture's look name `line` is the app's own and is never written in a day file. Write facts so that the
first `facts` pair is the one number a reader should take away; it is the largest thing on the picture, and
the second pair sits under it. Give `v` real numbers (`items` with `v`) so the chart beside it has something
to draw; without them the picture falls back to a large line icon. A story's full page draws its "In numbers",
"What to watch", "Try it" and "Connects to" pictures from `dt.n.f` (or `facts`), `dt.w.pts`, `try` and
`links` in the same style. A picture draws its lines once when its card settles on screen, then stays still.

### 6.7 The picture says something: `see` (from 19 Dec, checked)

Shubham, 18 Dec: a picture that is only an animated design gives the reader nothing. Every card's picture carries
one insight that belongs to its post, so every card has `see`, and scripts/check_day.py (check_picture) refuses a
day from 19 Dec where:

- a card has no `see`, or it is outside 40 to 110 characters, has a digit, asks a question, or uses a stock phrase
  or teaser (the same lists as the card face);
- `see` would be cut on the picture: it gets 6 lines of about 22 characters beside a chart, 3 lines of about 45
  over a steps or quad chart (47 on a lesson), and 3 lines of about 31 on a poem (the checker wraps it as the app
  does, `wrap_lines`);
- a news, markets, world or lesson card has no `v`, or its `v.k` is one the line-art app draws only as an icon
  (`v.k` must be in `lineCharts` in scripts/vocab.json; `oil`, `chip`, `capitol` and other scene kinds are not);
- a quad box caption needs more than 2 lines of about 13 characters;
- a poem's `art.m` is not in `poemMotifs`.

`see` also counts as a place for the one-fact-one-place rule (section 5.2): it may not repeat a 4-word phrase
from the headline, body, why, take, points or chart. What a good `see` does, by kind:

| Kind | `see` says | Example (corrected 18 Dec) |
|---|---|---|
| News, world | what the chart's comparison, share or order means for this story | "One settlement alone gets about as many new homes as the other two combined." |
| Markets | what the moves mean together, beyond the numbers | "IT giants fell while smaller companies rose, so a flat index hid a market pulling two ways." |
| Lessons | the idea's insight that the diagram shows | "Each stage tilts the evidence a little, and together they turn a hunch into a certainty." |
| Poems | what the poem's image means | "Coins get counted daily while the hours slip out unnoticed, until only a handful are left." |

A lesson's `v` with no numbers is `steps` (2 to 5 short stages, `cycle: true` if they loop) or `quad` (four boxes:
label at most 12, one big word at most 8, caption at most 24 that wraps in 2 lines). To see the pictures without a
browser, run `node scripts/picture_sheet.cjs data/day-DATE.json` (or a draft file): it writes each card's picture
as SVG, an index page and, when @resvg/resvg-js is installed, sheets of PNG pictures to look at. Any `…` in a
picture means text was cut.

### 6.6 Side-by-side tables
A story's chart that compares 3 or more things (`bars`, `hbars`, `dbars`, `quad`, `spans` with 3+ `items`)
also gets a "Side by side" table under it on the story page, built from the same `items`, with the first
source as its credit. No extra field is needed. Items with `f: 1` show as forecasts.

## 7. Motion: `fx`

`entrance/background/headline`, for example `drop/stars/rise`. **Today the app draws only the headline part**
(and a gentle tone effect chosen from `tone`); the entrance and background parts are checked and stored so
cards stay varied, and start to show when the app learns them. Grim cards and anything in `elegy`, `ink` or
`essay` lettering use only `rise blur slide` for the headline.
- entrance: `rise zoom iris tilt slide flip curtain drop swirl unfold`
- background: `orbs aurora grid rays dots waves stars silk`
- headline: `rise blur slide scale drop skew flip`

**Soft motion** means only these parts: entrance `rise slide iris curtain unfold`, background
`aurora silk stars waves orbs`, headline `rise blur slide`. From 18 Dec poems, grim and tense cards and `elegy`, `ink`
and `essay` lettering use soft motion only (checked). No part equal to the same part on the card before it in the same list; no topic reuses yesterday's `fx`; at least
7 entrances and 6 backgrounds used per day. Item 5 may add parts; it adds them here.

## 8. Charts: `v`

`{ "k": <kind>, ... }`. Kinds: `bars hbars dbars split line donut gauge stat steps quad snapshot council
hemi pyramid oil capitol chip link`. Every number in a chart comes from the card's sources; illustrative
numbers are not allowed (use `steps` or `quad` for ideas without numbers).
`gauge`: `v` value, `max`, `l` label, optional `sub`, `dec`, `suf` (shown after the value, such as `%`)
and `t` (a number that draws a threshold mark; anything else is ignored).
Per day: `stat` ≤ 8, `steps` ≤ 10, `bars` + `hbars` ≤ 10. New kind from item 4: `spans`.

### 8.1 Parameters by kind

Common: `cap` (caption under the chart, ≤ 60 chars; it is also the heading of the "Show the exact
figures" table), `dec` (decimals), `pre` (before a value, such as `$`), `suf` or `unit` (after a value).

| kind | fields | items (`items[]`) |
|---|---|---|
| `bars` | `items` (2–6), `max`, `dec`, `unit`, `lg` [solid label, dashed label] | `l` ≤ 12, `v`, `hi`, `f` (estimate or forecast, drawn dashed) |
| `hbars` | `items` (2–6), `max`, `suf` | `l` ≤ 22, `v`, `hi` |
| `dbars` | `items` (2–6), `dec`, `unit`, `lim` (fixed scale either way, so a tiny move looks tiny) | `l`, `v` (signed) |
| `split` | `rows`, `mode` | `l`, `a`, `b`, `la`, `lb` |
| `line` | `pts` (2–12), `dec`, `pre`, `unit` | `l`, `v` |
| `donut` | `items` (parts of one whole, 2–5), `dec`, `unit` | `l` (≤ 30 characters; wraps onto two lines of about 16), `v` |
| `gauge` | `v`, `max`, `t`, `dec`, `suf`, `l`, `sub` | |
| `stat` | `v`, `l`, `dec`, `pre`, `suf`, `of` (the whole it is part of) | |
| `steps` | `items` (2–5 strings; "Date: text" for dated steps), `cycle` (true only if the steps loop) | |
| `spans` | `from`, `to` (YYYY-MM-DD or year, optional), `marks[]`, `note` | `l`, `a` (required, YYYY-MM-DD or year), `b` (required, YYYY-MM-DD or year), `hi`, `f` (ended or planned, drawn grey), `s` (right label). Checked by `check_day.py` |
| `tri` | `items` (exactly 3: text, or `{l, s}`), `c` (the rule in the middle, ≤ 24, such as "Pick two") | `l` ≤ 34, `s` ≤ 40. A three-way trade-off: any two corners together, never all three (G25, from 23 Dec) |
| `cycle` | `items` (3–5, in order: text, or `{l, s}`), `c` (the loop's name in the middle, ≤ 24) | `l` ≤ 34. Steps that come back to the start, drawn as a loop with arrows |
| `balance` | `items` (exactly 2: text, or `{l, s}`), `c` (the pivot, ≤ 24), `tilt` ("a" or "b": the heavier side) | `l` ≤ 34, `s` ≤ 40. Two sides that weigh against each other |
| `quad` | `items` (4) | `l` short label ≤ 12 (shown in capitals), `v` the big word or value ≤ 8, `s` caption ≤ 24, `go` (a card key, optional). All three text fields are required: each box is a small square, and longer text runs into the next box |
| `snapshot` | `tiles` (8) | `l`, `v`, `c` (% change), `dec`, `pre`, `suf`, `x` (from 18 Dec, checked: the two pages the figure was read on, `[[publisher, https address, figure], [publisher, https address, figure]]`, two different sites, both agreeing with `v`; copy each figure as the page prints it, commas and a leading $ are fine; the app does not draw it, so its long addresses are exempt from the 80-character limit on chart text, DAILY-EDITION "Market figures" item 5) |

### 8.2 How the chart shape is chosen

The app sorts each chart into a family by meaning (`stat`: one number; `steps`: an order of events;
amounts: `bars` or `hbars`) and picks a shape from that family that is honest for these numbers. Fields that
open honest shapes: `of` (a part of a known whole), `cycle`, `whole` (amounts that really add up to one
total), `time` (amounts at points in time). A forecast or estimate always gets plain bars with dashed
outlines. To force one shape, set `chart` to a name from the family:
`stat`: `ring odo stamp dots meter thermo blocks years`;
`steps`: `rail chev cards flow pills cal circle`;
amounts: `bars hbars lolli versus stack slope`.
A forced shape that breaks a rule above is ignored. Never stack amounts that don't add up, and never draw
plain amounts as areas or in 3D.

## 9. Uniqueness

- **Nothing repeats** (Shubham's rule for all topics, 15 Dec): no card repeats the key or the story of any
  card from the last 60 days, in any topic, world included. Two cards tell the same story when their headline
  and text share 3 or more four-word phrases. A verse (`vr.src`) never repeats.
- A `key` never repeats history.
- A headline's fingerprint (its first 8 different content words, lower case, without possessive 's, one-letter
  words and small words such as the, of, who, how) shares at most 4 words with any earlier one.
- A preset scene is shared by at most 2 cards a day; grim or tense cards get no cheerful scene.
- No picture, chart or composed scene identical to one from the last 7 days.

- **From 19 Dec (QUALITY-RULES 12):** a news or world card that is not a follow-up never cites a page (`s`, `dt.s`)
  that a news or world card cited in the last 60 days; one site is a source on at most 3 news and world cards a day.

### 9.2 Lessons are never taught twice (from 17 Dec)
- Every lesson names its idea in `idea`. Its words (lower case, small words dropped, plurals and endings such as
  -ity and -ing trimmed) must not equal, or sit inside, the words of any earlier lesson's `idea` or `key`, any other
  lesson today, or a built-in starter lesson's title. `python3 scripts/check_day.py --ideas` lists them all.
- A Wisdom work never runs twice; the same author waits 30 days; the kind of work is not yesterday's.
- The one way back is deeper: `lv` 2 or 3 and `ref` = the earlier key, with a hook that says what is new.
- The history file keeps, for each lesson, `i` (its idea), `fs` (finance side), and for Wisdom `wk` (author and
  title, reduced), `wa` (author, reduced) and `wkk` (kind), written by scripts/import_day.py.

### 9.1 Story follow-ups: `fu` (round 6, from 16 Dec)

When a story from the last 14 days has real news, the new card says so with `fu` instead of retelling it:

```json
"fu": {"d": "2026-12-14", "k": "in-us-deal"}
```

- `d` is the earlier day and `k` the earlier card's key. Only news, markets and world cards can follow up, and
  the earlier card must be the same kind. The follow-up keeps its own new key.
- The follow-up tells only what changed. It must not repeat any figure from the earlier card's headline, text,
  why or facts (years aside); the checker refuses it. The app shows it as an update linked to the first card,
  and tells readers who liked or saved the first card that it has news.
- Link to the most recent card in the chain (if 13 Dec led to 14 Dec, the 15 Dec card follows 14 Dec).
- The follow-up's story page shows "The story so far": one row for the earlier card, or, when the chain is longer,
  up to four earlier parts, oldest first, each with its day and headline and each opening its card (18 Dec, app
  only: src/js/15y-round6.js fuChain). "What happened next" opens a later card. The older card never returns to
  For you as its own post (3.4).

## 10. How a new day is published

1. **Main way in (from 17 Dec): a push.** The daily run (any AI tool on any account, or a person) writes the day as `inbox/daily-reels-YYYY-MM-DD.json`
   (this format, compact JSON) and pushes that one file to the repo: to `main`, or to its own branch if it may not
   push to `main`. The push starts `.github/workflows/import-day.yml` at once. It takes the pushed file, works on
   `main`, and runs steps 3 and 4 below, plus `scripts/render_check.mjs` for that day at 390x844, 1024x768 and
   1440x900 before anything goes live. A failed run publishes nothing; fix the file and push it again. A day
   pushed to `main` leaves no inbox file behind. The run changes no other file. Only the exact name
   `inbox/daily-reels-YYYY-MM-DD.json` starts it.
   - **Pull request (a tool with no write access, from 18 Dec):** a pull request from a fork that adds only
     `inbox/daily-reels-YYYY-MM-DD.json` runs `.github/workflows/check-day-pr.yml`: it refuses a pull request that
     changes any other file, then runs the checker and the render check against `main` with read-only access and
     publishes nothing. When the owner merges it, the merge is a push to `main` and publishes as above.
   - **Rehearsal (never publishes):** the same file pushed as `rehearsal/daily-reels-YYYY-MM-DD.json` on a branch
     `rehearse/...` runs `.github/workflows/rehearse-day.yml`: the checker and the render check in its own copy, no
     commit, no push. Delete the branch afterwards.
   - **Redo of today (planned):** the inbox file pushed with `[redo]` in the commit message replaces today (never a
     past day) through `import_day.py --redo`, which also removes today's old briefing so it is made again.
   - **Correction of a published day (by hand, on the person's ask):** `import_day.py --correct` replaces any
     published day, keeping every key it had; no workflow runs it. Steps: AGENTS.md "If something breaks".
2. **The Drive inbox (DAILY-EDITION way 3e, used by the Gemini app's daily task from 19 Dec).** A run that can
   save to the owner's Google Drive but cannot write to GitHub saves the same file, named
   `daily-reels-YYYY-MM-DD.json` (or a Google Doc named `daily-reels-YYYY-MM-DD` holding only the JSON, exported as
   plain text), into the Drive folder **Daily reels inbox**, which is shared "anyone with the link can view" (nothing in it is
   private). The same workflow runs at 7:05 AM IST and retries at odd minutes until 9:49 AM IST (GitHub starts
   scheduled runs late or skips them when busy; it skipped the first two on 16 Dec). It runs
   `scripts/fetch_inbox.py`, which reads the folder's public listing page (an unofficial Google page) and
   downloads today's file. The folder keeps the canary file `daily-reels-2000-01-01.json`: if the listing stops
   showing it, the run fails loudly, because the page changed or the folder lost its link sharing. Never
   delete the canary. A manual run with "test" ticked only fetches, and publishes nothing. Whichever way brings
   the day first wins; the other then finds the day published and stops.
3. `scripts/import_day.py` refuses the day unless it passes `scripts/check_day.py`, is today or yesterday in
   India, is newer than the newest published day and has no file yet. It then writes `day-DATE.json`,
   `latest.json`, and appends to `index.json` and `history-YYYY-MM.json`. Nothing else in the repo changes.
4. The Action commits "Feed for DATE", pushes to main and waits until the live `latest.json` shows the date.
   A failure shows as a failed run, which GitHub emails to the repo owner.
5. Right after, the "Make the spoken briefing" Action runs `scripts/make_briefing.py DATE`: it reads the day's
   `listen` script (section 12) aloud with Gemini text-to-speech (key only in the repo secret GEMINI_API_KEY,
   never printed or shipped to the site) and commits `data/audio/brief-DATE.mp3` (mono MP3, about 1.5 MB) and `brief-DATE.json` (its chapters with start and end times). Only the last 7 MP3s are kept. The app saves the day's MP3 on the device under its `size` (`?v=SIZE`), so a briefing remade the same day is fetched again and never played from the morning's copy.
   If the briefing fails, the day is still published and the app simply shows no briefing card that day.

6. **The quality gate (from 19 Dec, QUALITY-RULES 12).** In the push, rehearsal and pull request workflows, after the
   checker and the render check pass: `python3 scripts/check_day.py FILE --incoming --live` opens every source page
   (a page that is gone fails the day); the Drive inbox runs the same source check. No workflow uses an AI key
   for a day: the owner's AI Studio key (GEMINI_API_KEY) is only for the spoken briefing (item 5). Scoring against
   the gold cards is the morning review after the day is live (QUALITY-RULES 12); `scripts/review_day.py` is kept
   only for running by hand.

**Before anything is published, the day must pass:** `python3 scripts/check_day.py FILE` (every rule in
this file and the checked rules in QUALITY-RULES.md, plus the last 7 days of history). The Checks workflow
(`.github/workflows/checks.yml`) runs on every push: the build is current, `vocab.json` is current, every day
passes the checker, and `node scripts/render_check.mjs` opens every card of every day in Chrome at 390x844 and
1440x900, in the feed and in its full story, and fails on console errors, cut-off text, labels outside their
picture, blank pictures or a page wider than the screen. It keeps a screenshot of every card as a run artifact.

**Checker and app stay in step.** `scripts/vocab.json` lists every name the app can draw (scenes, kit parts,
places, skies, charts, chart shapes, lettering, headline motions, props, icons, flags). `node scripts/vocab.cjs`
writes it from the built app, so a change to what the app can draw updates this file, the checker and
QUALITY-RULES.md in the same commit.

## 11. Worked examples

One real card of each kind from the published days (13 to 15 Dec), exactly as published after the round 5 rewrite (it passes
`scripts/check_day.py`). Copy the shape, never the words.

### 11.1 News

A news card (hero, grim): the Gansu earthquake. Grim tone: a snowy mountain scene with rescuers, tents and ruins and no cheerful parts, a soft headline motion (`blur`), and no `ty`, so the app picks quiet lettering from the tone; a composed kit picture in the taller hero frame; a `split` chart.

```json
{
  "art": {
    "cap": "Collapsed mud-brick homes in a snowy mountain village, with rescuers and a tent",
    "parts": [
      {
        "p": "pine",
        "x": 334,
        "y": 154,
        "z": 0.75
      },
      {
        "p": "house",
        "x": 290,
        "y": 152,
        "z": 0.75
      },
      {
        "p": "tent",
        "x": 48,
        "y": 166,
        "z": 1
      },
      {
        "p": "ruin",
        "x": 236,
        "y": 166,
        "z": 1.5
      },
      {
        "p": "ruin",
        "x": 104,
        "y": 174,
        "z": 1.9
      },
      {
        "p": "rescuer",
        "x": 170,
        "y": 180,
        "z": 0.44
      },
      {
        "p": "rescuer",
        "pose": "hold",
        "x": 192,
        "y": 184,
        "z": 0.42
      },
      {
        "p": "crack",
        "x": 200,
        "y": 194,
        "z": 1.2
      }
    ],
    "s": "kit",
    "set": "mountains",
    "sky": "snow",
    "tag": "Huining county, Gansu"
  },
  "b": "The quake hit Huining county in Baiyin city at a depth of about 10 km, with more than 121 injured. About 900 rescuers are searching in snow and *sub-zero cold*.",
  "dt": {
    "d": {
      "h": "What happened",
      "p": "The quake struck Huining county, part of Baiyin city, at 5:13 a.m. local time on Monday, while most people were asleep. It was felt in Lanzhou, about 143 km away. Rural mud-brick houses collapsed, walls cracked, and roads suffered collapses and landslides. Snow has fallen in the county since December 12, and frozen mountain roads are slowing rescuers.",
      "pts": [
        "Relief teams are sending tents, heaters and warm clothing, Seoul Economic Daily reports.",
        "Rural homes in the area are often built of mud brick, which collapses easily in quakes."
      ]
    },
    "n": {
      "h": "By the numbers",
      "p": "Two of the dead were in Ningxia Hui Autonomous Region, next to Gansu."
    },
    "s": [
      [
        "Seoul Economic Daily",
        "https://en.sedaily.com/world/2026/12/14/magnitude-58-quake-kills-at-least-61-in-chinas-gansu"
      ],
      [
        "Al Jazeera",
        "https://www.aljazeera.com/news/2026/12/14/earthquake-in-northwest-china-kills-at-least-39"
      ]
    ],
    "w": {
      "h": "What to watch",
      "pts": [
        "Whether the toll keeps rising as rescuers reach villages cut off by landslides and snow.",
        "Shelter for families whose homes fell, with nights below freezing.",
        "Aftershocks, which often follow quakes of this size in the region."
      ]
    }
  },
  "facts": [
    [
      "Dead",
      "61+"
    ]
  ],
  "fx": "drop/grid/blur",
  "hero": 1,
  "hook": "It struck at 5:13 in the morning, in snow, and brought down mud-brick homes in hill villages.",
  "key": "gansu-quake",
  "links": [
    {
      "r": "Xi ordered the rescue from Miami, where he is at the G20.",
      "to": "g20-putin-video"
    }
  ],
  "mood": "bad",
  "prop": "house",
  "s": [
    [
      "Seoul Economic Daily",
      "https://en.sedaily.com/world/2026/12/14/magnitude-58-quake-kills-at-least-61-in-chinas-gansu"
    ],
    [
      "Al Jazeera",
      "https://www.aljazeera.com/news/2026/12/14/earthquake-in-northwest-china-kills-at-least-39"
    ]
  ],
  "sh": "Gansu quake",
  "t": "Deadly quake hits China’s Gansu province in freezing cold",
  "tone": "grim",
  "tp": "news",
  "v": {
    "cap": "Deaths by province, early count",
    "k": "split",
    "mode": "claims",
    "rows": [
      {
        "a": 59,
        "b": 2,
        "l": "Where the dead were",
        "la": "Gansu",
        "lb": "Ningxia"
      }
    ]
  },
  "when": "Mon, Dec 14",
  "why": "China’s quake agency rated it 5.8 and the US Geological Survey 5.4. Xi Jinping, in Miami for the G20, ordered an all-out rescue."
}
```

### 11.2 Markets

A markets card: the US reversal on Monday. A `dbars` chart of the biggest movers, signed, with the main story (Boeing) highlighted; the close, the move and the reason, in that order.

```json
{
  "art": {
    "cap": "A computer chip on a falling trading screen",
    "flag": "us",
    "l": "SOX −3%",
    "s": "chip"
  },
  "b": "The S&P 500 lost 81.59 points and the Dow 494.33, with the *Philadelphia chip index* down 3.07%. Boeing and Intel fell hard, while Tesla rose.",
  "dt": {
    "d": {
      "h": "What happened",
      "p": "Stocks rose in the morning and then sold off. Boeing closed at $151.17 and Intel at $51.86, while Tesla closed at $362.57. The small-company Russell 2000 index fell 0.97% to 2,620.58. Neither source pointed to one piece of news that turned the market."
    },
    "n": {
      "f": [
        [
          "Nasdaq points",
          "−279.21"
        ]
      ],
      "h": "By the numbers",
      "p": "Chip shares led both moves, which puts this week’s AI-related results in focus."
    },
    "s": [
      [
        "CEO Economy",
        "https://ceoeconomy.com/article/nyse-market-close-2026-12-14"
      ],
      [
        "Yahoo Finance",
        "https://finance.yahoo.com/markets/world-indices/articles/major-us-stock-indexes-fared-212215163.html"
      ]
    ],
    "w": {
      "h": "What to watch",
      "pts": [
        "Whether chip stocks steady after Oracle’s results and its AI cloud forecast.",
        "US retail sales and inflation data later in the week, which feed Fed rate bets.",
        "For Indian IT firms, a weaker US tech mood can weigh on their shares too."
      ]
    }
  },
  "facts": [
    [
      "Fallers",
      "33 of 44"
    ]
  ],
  "fx": "swirl/grid/scale",
  "hook": "33 of 44 big US companies tracked by CEO Economy fell. Intel and Qualcomm lost about 5%.",
  "key": "us-mon-reversal",
  "links": [
    {
      "an": 1,
      "r": "Oracle reported just after the close, with AI cloud demand in focus.",
      "to": "orcl-q2"
    },
    {
      "r": "The fear gauge rose as stocks fell.",
      "to": "vix-yield-1215"
    }
  ],
  "mood": "down",
  "prop": "chip",
  "s": [
    [
      "CEO Economy",
      "https://ceoeconomy.com/article/nyse-market-close-2026-12-14"
    ],
    [
      "Yahoo Finance",
      "https://finance.yahoo.com/markets/world-indices/articles/major-us-stock-indexes-fared-212215163.html"
    ]
  ],
  "sh": "Chip slide",
  "t": "US stocks give up early gains as chip makers drag the Nasdaq down",
  "tone": "tense",
  "tp": "markets",
  "v": {
    "cap": "Biggest moves among large US shares, Monday",
    "dec": 2,
    "items": [
      {
        "l": "Tesla",
        "v": 3.84
      },
      {
        "l": "W. Digital",
        "v": 3.77
      },
      {
        "l": "Lam",
        "v": -4.21
      },
      {
        "l": "Qualcomm",
        "v": -4.69
      },
      {
        "l": "Intel",
        "v": -5.11
      },
      {
        "hi": 1,
        "l": "Boeing",
        "v": -5.44
      }
    ],
    "k": "dbars",
    "unit": "%"
  },
  "when": "Mon, Dec 14",
  "why": "The reports we read gave no single cause for the late slide. Chip shares are sensitive to AI spending news, and Oracle reported its results right after the close."
}
```

### 11.3 World now

A World now card: the UN Security Council. This one draws its own `council` chart, so it carries no `art`.

```json
{
  "art": {
    "cap": "The five permanent members of the Security Council",
    "flags": [
      "us",
      "cn",
      "ru",
      "gb",
      "fr"
    ],
    "s": "council",
    "stamp": "VETO"
  },
  "b": "The UN Security Council has 15 members. *Five are permanent*: China, France, Russia, the UK and the US. The other ten are elected by the General Assembly for two-year terms.",
  "dt": {
    "d": {
      "h": "How the veto works",
      "p": "Procedural matters need nine yes votes. Everything else needs nine yes votes with no no-vote from any of the five permanent members, which is the veto. All five have used it at one time or another. A permanent member that disagrees but abstains does not block a resolution, as long as nine members still vote yes.",
      "pts": [
        "The veto does not apply to procedural matters, only to substantive decisions.",
        "Elected members need a two-thirds vote in the General Assembly, or 128 votes, even if they run unopposed.",
        "More than 50 UN member states have never sat on the Council.",
        "Kyrgyzstan, elected for 2027-28, will serve for the first time since it joined the UN in 1992."
      ]
    },
    "n": {
      "f": [
        [
          "Africa and Asia",
          "5"
        ],
        [
          "Latin America",
          "2"
        ],
        [
          "West Europe+",
          "2"
        ],
        [
          "East Europe",
          "1"
        ]
      ],
      "h": "Seats by region",
      "p": "The ten elected seats are split by region, and five are filled every year. On January 1, Austria, Portugal, Trinidad and Tobago, Zimbabwe and Kyrgyzstan replace Denmark, Greece, Pakistan, Panama and Somalia."
    },
    "s": [
      [
        "UN Security Council voting system",
        "https://www.un.org/securitycouncil/content/voting-system"
      ],
      [
        "Onmanorama",
        "https://www.onmanorama.com/upsc/current-affairs/2026/07/15/how-are-non-permanent-members-at-unsc-elected.html"
      ],
      [
        "UN News",
        "https://news.un.org/en/story/2026/06/1167636"
      ]
    ],
    "w": {
      "h": "What to watch",
      "pts": [
        "India has served eight terms, most recently in 2021-22, and is running for a 2028-29 seat."
      ]
    }
  },
  "facts": [
    [
      "Permanent",
      "5"
    ],
    [
      "Term",
      "2 years"
    ]
  ],
  "fx": "flip/grid/rise",
  "key": "w-unsc",
  "links": [
    {
      "an": 1,
      "r": "The Iran war is the kind of crisis the Council handles.",
      "to": "us-iran-vote"
    },
    {
      "r": "Israel’s new government backs the stalled Gaza peace plan.",
      "to": "il-pm"
    }
  ],
  "mood": "neutral",
  "prop": "flags:un",
  "s": [
    [
      "United Nations",
      "https://un.org/securitycouncil/en/content/current-members"
    ]
  ],
  "sh": "Security Council",
  "t": "Five countries can veto the UN’s biggest decisions",
  "tone": "steady",
  "tp": "world",
  "v": {
    "k": "council",
    "n": 15,
    "p": [
      "US",
      "China",
      "Russia",
      "UK",
      "France"
    ]
  },
  "when": "Big picture · UN",
  "why": "A single veto can block action on a war, which is why the big powers matter in every crisis."
}
```

### 11.4 Lessons

A lesson in the 17 Dec format: the whole economy (`macro`). Every part is there and each says something new: the
idea in plain words, how it works in steps, one real case, the common mistake, and four places to use it. Copy the
shape and the depth, never the words. More: `scripts/fixtures/deep-lessons.json` (a psychology lesson too).

```json
{
  "b": "Inflation is a rise in prices across the whole economy, not just one item. One main cause is *demand-pull*: when people, firms and the government together want to buy more than the economy can make, sellers raise prices because they can.",
  "dt": {
    "d": {
      "p": "An economy can only make so much in a year: it has a set number of workers, machines and hours. Spending can grow faster than that, from higher wages, cheap loans or government handouts. When orders pile up and shelves empty, firms raise prices and hire at higher pay, which feeds more spending. Central banks then raise interest rates to cool borrowing.",
      "pts": [
        "Spending rises: wages, loans or government payments put more money in pockets.",
        "Firms can’t make more fast enough, so stock runs short.",
        "Sellers raise prices, and workers ask for more pay to keep up.",
        "The central bank lifts interest rates so borrowing slows and prices settle."
      ]
    },
    "e": {
      "p": "After the pandemic, the United States sent households large relief payments while factories and ports were still struggling. People bought cars, furniture and electronics faster than they could be made. Consumer prices rose at the fastest pace in four decades, peaking at 9.1% a year in June 2022, and the Federal Reserve raised rates sharply."
    },
    "m": {
      "p": "Not every price rise comes from demand-pull. When oil or food gets scarce, prices climb even as people spend less: that is cost-push inflation, and higher interest rates cure it far less well. Check which one you are seeing before blaming spending."
    },
    "w": {
      "pts": [
        "When your salary rises, check whether prices rose faster: that tells you if you are really better off.",
        "When the RBI raises the repo rate, expect loans to cost more and price rises to slow some months later.",
        "Before a big purchase, notice whether a shortage is pushing the price up for a while or for good.",
        "Hear promises of cash handouts with one question: will there also be more goods to buy?"
      ]
    }
  },
  "fx": "unfold/grid/slide",
  "hook": "When nearly everything in the shop costs more at once, look at how much people are trying to spend.",
  "ic": "globe",
  "idea": "demand-pull inflation",
  "key": "demand-pull-inflation",
  "lv": 1,
  "mood": "thinking",
  "q": {
    "a": 1,
    "o": [
      "They fall",
      "They rise",
      "They stay the same"
    ],
    "q": "Shops are full, but everyone suddenly gets a big bonus. What happens to prices next?",
    "w": "More money chasing the same goods lets sellers charge more."
  },
  "s": [
    [
      "Wikipedia: Demand-pull inflation",
      "https://en.wikipedia.org/wiki/Demand-pull_inflation"
    ],
    [
      "US Bureau of Labor Statistics: CPI",
      "https://www.bls.gov/cpi/"
    ]
  ],
  "sh": "Demand-pull",
  "t": "Why prices rise everywhere at once: too much money chasing too few goods",
  "take": "When total spending grows faster than what an economy can produce, prices rise across the board.",
  "tone": "steady",
  "tp": "macro",
  "try": "Next time prices jump, ask: did people get more money to spend, or did goods get scarcer? The answer points to the cause.",
  "v": {
    "items": [
      "More money to spend",
      "Same goods on shelves",
      "Prices bid up",
      "Rates go up"
    ],
    "k": "steps"
  }
}
```

### 11.5 Poems

A poem in Roman script, ending on a small way forward. (This example is from before 23 Dec: from then on `by`, `wk` and `s` follow
section 5.5, and data/day-2026-12-23.json has three complete ones.)

```json
{
  "art": {
    "m": "moon",
    "s": "poem"
  },
  "b": "Today’s work was left unfinished, but up on the roof the moon was full. The speaker decides: one more step tomorrow, and for today, *this much was enough*.",
  "by": "Original for Sutras",
  "dt": {
    "d": {
      "h": "Behind the poem",
      "p": "This short poem in Roman Hindustani was written for Sutras. It sets two words against each other: adhoora, unfinished, and poora, full. The work is half done, but the moon is whole, and noticing it is enough to make peace with the day. The last two lines do not pretend the work is finished; they promise one more step and allow some rest tonight.",
      "pts": [
        "The rhyme pairs poora tha with kaafi tha, ending both halves on a calm note.",
        "The roof, chhat, is where many Indian families go on warm evenings to breathe.",
        "The turn comes with maine socha, I thought, which shifts from worry to a plan."
      ]
    },
    "n": {
      "f": [
        [
          "adhoora",
          "unfinished"
        ],
        [
          "poora",
          "full, whole"
        ],
        [
          "chhat",
          "rooftop"
        ],
        [
          "kaafi",
          "enough"
        ]
      ],
      "h": "Words to know",
      "p": "The pairing of adhoora and poora carries the poem: the same day can be both unfinished and full, depending on where you choose to look."
    },
    "w": {
      "h": "Where you’ll feel it",
      "pts": [
        "Evenings when the to-do list is longer than the day and you feel behind.",
        "Exam season, when every day of study feels unfinished however long you work.",
        "A small habit: end each day by naming one thing you did finish, however small."
      ]
    }
  },
  "fx": "iris/rays/rise",
  "key": "adhoora-poora",
  "lines": [
    "Aaj ka kaam adhoora reh gaya,",
    "par chhat pe chaand poora tha.",
    "Maine socha, kal ek kadam aur,",
    "aaj itna bhi kaafi tha."
  ],
  "lv": 1,
  "mood": "calm",
  "sh": "Half and full",
  "t": "Unfinished work, a full moon",
  "take": "An unfinished day can still be a good day; rest is part of the work.",
  "tone": "hopeful",
  "tp": "poem"
}
```

### 11.6 Shastras and Vedas

A Shastras and Vedas lesson: the verse in Devanagari with its transliteration and meaning, cited by text and number and checked against two sources; key terms in Devanagari with transliteration and meaning. The context goes in `b`, the meaning in `vr.en`, so neither repeats the other.

```json
{
  "b": "Krishna says this to Arjuna on the battlefield of Kurukshetra, when Arjuna wants to *put down his bow* rather than fight. It is one of the most quoted lines of the Gita.",
  "dt": {
    "d": {
      "h": "How we got here",
      "p": "The Gita has 700 verses in 18 chapters and sits inside the Mahabharata, in its Bhishma Parva. Chapter 2 is where Krishna begins his teaching."
    },
    "s": [
      [
        "Holy Bhagavad Gita: 2.47",
        "https://www.holy-bhagavad-gita.org/chapter/2/verse/47"
      ],
      [
        "Shlokam: Bhagavad Gita 2.47",
        "https://shlokam.org/bhagavad-gita/2-47/"
      ]
    ],
    "w": {
      "h": "Where you’ll see it",
      "pts": [
        "Coaches who tell players to focus on the process, not the scoreboard.",
        "Exam season: the study is yours, the marks only partly."
      ]
    }
  },
  "fx": "zoom/rays/rise",
  "hook": "Why does checking the score so often make you play worse?",
  "key": "gita-2-47",
  "lv": 1,
  "mood": "calm",
  "q": {
    "a": 1,
    "o": [
      "Working too hard",
      "Giving up action",
      "Asking for advice"
    ],
    "q": "Besides chasing results, what does the verse warn against?",
    "w": "The second line says not to cling to inaction either."
  },
  "s": [
    [
      "Holy Bhagavad Gita: 2.47",
      "https://www.holy-bhagavad-gita.org/chapter/2/verse/47"
    ],
    [
      "Shlokam: Bhagavad Gita 2.47",
      "https://shlokam.org/bhagavad-gita/2-47/"
    ]
  ],
  "sh": "Effort first",
  "sk": [
    [
      "कर्म",
      "karma",
      "action, work"
    ],
    [
      "अधिकार",
      "adhikāra",
      "right, rightful claim"
    ],
    [
      "फल",
      "phala",
      "fruit, result"
    ],
    [
      "सङ्ग",
      "saṅga",
      "attachment, clinging"
    ]
  ],
  "t": "Do your work, and let go of the results",
  "take": "Judge your day by the effort you gave, and hold the outcome lightly.",
  "tone": "steady",
  "tp": "veda",
  "try": "Pick one task today and rate it only on the care you put in.",
  "v": {
    "items": [
      "Effort: in your hands",
      "Outcome: shaped by many things",
      "Focus: the effort"
    ],
    "k": "steps"
  },
  "vr": {
    "by": "Plain meaning, not a word-for-word translation",
    "dv": [
      "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।",
      "मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥"
    ],
    "en": "Your right is to the work alone, never to its fruits. Do not let the fruits be your reason for acting, and do not cling to doing nothing either.",
    "src": "Bhagavad Gita 2.47",
    "tr": [
      "karmaṇyevādhikāraste mā phaleṣu kadācana",
      "mā karmaphalaheturbhūrmā te saṅgo’stvakarmaṇi"
    ]
  }
}
```

### 11.7 Wisdom

One great work, credited and explained in our own words, with one short quote at most.

```json
{
  "amp": "It strengthens your sense of agency: the habit of finding the space between what happens to you and what you do next.",
  "b": "In his memoir, Viktor Frankl describes life in Auschwitz and other camps. He saw that even when everything else was taken, people kept *the freedom to choose their attitude*. Those who held on to a reason to live, a person, a task or a hope, were often better able to endure.",
  "dt": {
    "d": {
      "p": "Frankl argues that people are driven less by pleasure or power than by meaning. Meaning can come from work we do, from people we love, and from the stance we take towards suffering we cannot avoid. He later built a therapy on this, logotherapy, which helps people find their own reason to live rather than handing them one.",
      "pts": [
        "Something happens that you did not choose and cannot change.",
        "Notice the gap before you react, even if it is brief.",
        "Ask what this moment asks of you, not only what it takes from you.",
        "Act from that answer: a task, a person or a stance you can stand behind."
      ]
    },
    "e": {
      "p": "Frankl tells of prisoners who walked through the huts comforting others and giving away their last piece of bread. They were few, he writes, but they showed that a person’s inner stance could not be ordered by the camp. He himself kept going partly by imagining lecturing, after the war, about what the camps had taught him."
    },
    "m": {
      "p": "Choosing your attitude is not the same as accepting harm. Frankl never says suffering is good or that people should stay in situations they can change. Where you can fix the problem or leave, do that first; the inner freedom is for what truly cannot be changed."
    },
    "w": {
      "pts": [
        "In traffic or a long queue, name one thing you can still choose, such as a podcast, a call or calm.",
        "When work goes badly, write a line on what the setback is teaching you before deciding your next step.",
        "In an argument, take a breath before replying and decide what kind of person you want to be in it.",
        "On a hard day, list a person and a task that give your life meaning, and do something small for each."
      ]
    }
  },
  "fx": "iris/stars/blur",
  "hook": "A psychiatrist who survived the Nazi death camps found one freedom that no guard could ever remove.",
  "ic": "book",
  "idea": "choosing your response",
  "key": "frankl-search-for-meaning",
  "lv": 1,
  "mood": "tender",
  "q": {
    "a": 1,
    "o": [
      "Their health",
      "Their choice of attitude",
      "Their possessions",
      "Their good name"
    ],
    "q": "In Frankl’s view, what can never be taken from a person?",
    "w": "Even in the camps, people kept the freedom to decide how they met what happened."
  },
  "qt": {
    "by": "Viktor E. Frankl",
    "q": "the last of the human freedoms"
  },
  "s": [
    [
      "Wikipedia: Man’s Search for Meaning",
      "https://en.wikipedia.org/wiki/Man%27s_Search_for_Meaning"
    ],
    [
      "Viktor Frankl Institute",
      "https://www.viktorfrankl.org/"
    ]
  ],
  "sh": "Your response",
  "t": "The freedom no one can take: choosing how you meet what happens",
  "take": "You cannot always choose what happens, but you can choose your response and the meaning you give it.",
  "tone": "hopeful",
  "tp": "wis",
  "try": "Before you react to the next annoying moment today, pause for one breath and choose your reply on purpose.",
  "wk": {
    "a": "Viktor E. Frankl",
    "k": "memoir",
    "w": "Man’s Search for Meaning",
    "y": 1946
  }
}
```

### 11.8 Finance

A personal finance lesson (`fs: personal`); tomorrow's turns to world, country or business.

```json
{
  "b": "*Rupee cost averaging* means putting the same amount into an investment at regular times, whatever its price. When the price is low your money buys more units, and when it is high it buys fewer, so your average cost ends up below the average price.",
  "dt": {
    "d": {
      "p": "A fund’s price per unit, its NAV, goes up and down. If you invest a fixed sum, the number of units you get is that sum divided by the day’s NAV. Low prices give you more units, high prices fewer. Over many months the cheap units pull your average cost down. It suits money you won’t need soon, because it does not stop a fall in value.",
      "pts": [
        "Pick a fixed amount and a fixed date each month.",
        "Each month that amount buys units at that day’s price.",
        "Cheap months add more units than dear months do.",
        "Your cost per unit lands under the simple average of the prices."
      ]
    },
    "e": {
      "p": "Say you put ₹1,000 into a fund each month. In the first month its NAV is ₹100, so you get 10 units. In the second it falls to ₹50, so you get 20 units. You paid ₹2,000 for 30 units, about ₹66.67 each, though the average of the two prices was ₹75."
    },
    "m": {
      "p": "Averaging lowers your cost; it does not protect you from loss. If a fund keeps falling for years, regular buying keeps buying a falling thing. It also beats a lump sum only when prices dip along the way; in a market that only rises, investing everything at once would have done better."
    },
    "w": {
      "pts": [
        "Set your monthly investment for the day after salary arrives, so it happens before spending does.",
        "Keep investing through a market fall instead of pausing; the low months are where the method helps.",
        "Use it for long goals such as retirement, not for money you need within a year or two.",
        "Review the fund once a year, not every day, so price swings don’t push you into rash moves."
      ]
    }
  },
  "fs": "personal",
  "fx": "rise/silk/scale",
  "hook": "Investing the same small amount every month can quietly beat trying to guess the right day to buy.",
  "ic": "coin",
  "idea": "rupee cost averaging",
  "key": "rupee-cost-averaging",
  "lv": 1,
  "mood": "calm",
  "q": {
    "a": 0,
    "o": [
      "Someone who invests the same amount each month",
      "Someone who buys the same number of units each month",
      "Both pay the same"
    ],
    "q": "Prices swing up and down for a year. Who likely ends with the lower cost per unit?",
    "w": "A fixed amount buys extra units when prices are low, pulling the average cost down."
  },
  "s": [
    [
      "Wikipedia: Dollar cost averaging",
      "https://en.wikipedia.org/wiki/Dollar_cost_averaging"
    ],
    [
      "SEBI investor education",
      "https://investor.sebi.gov.in/"
    ]
  ],
  "sh": "Cost averaging",
  "t": "Why a fixed monthly investment buys more when prices fall",
  "take": "A steady amount at steady times picks up extra units in the cheap months, with no guessing.",
  "tone": "steady",
  "tp": "fin",
  "try": "Look up the systematic investment plan option on a fund you hold, and note the smallest monthly amount it allows."
}
```

## 12. Listen mode script: `listen` (round 6, from 16 Dec)

Top level; every day from 17 Dec has one. The app's "Today's briefing" reads it aloud and lights up each card while
its part plays. **Length: 5 to 6 minutes when read (Shubham, 16 Dec), about 650 to 760 words of `say` in all**; the voice
reads about 135 words a minute plus a short pause between parts (16 Dec: 573 words in 17 parts ran 4 min 23 s; 15 Dec:
739 words in 21 parts ran 5 min 24 s). The checker estimates the time and refuses a script outside 4 min 50 s to 6 min 10 s. Without it, `make_briefing.py` builds a plainer script from the cards.

```json
"listen": {"parts": [
  {"ch": "open", "say": "नमस्ते, यह है Sutras की briefing, मंगलवार, पंद्रह दिसंबर। ..."},
  {"ch": "news", "to": "gansu-quake", "say": "China के Gansu province में आए भूकंप में कम से कम 61 लोगों की जान गई है। ..."},
  {"ch": "verse", "to": "gita-2-47", "say": "इसका मतलब: ... इसे ज़िंदगी में ऐसे उतारिए: ..."},
  {"ch": "close", "say": "आज के लिए इतना ही। अपना ख़याल रखिए।"}
]}
```

- **Language from 23 Dec: 60% English, 40% Hindi in the talk; 90% Hindi in the poems and the shloka (Shubham, 23 Dec;
  `BRIEF_MIX_FROM`, `check_brief_mix`).** Words are counted, Devanagari as Hindi and Roman as English; figures are neither. The two
  groups are counted apart, so one never hides the other.
  - Talk (`open news markets world lessons close`): 37% to 43% Hindi together, 27% to 53% in each part of 10 words or more, at most 8
    Hindi and 9 English words in a row, so the mix runs through every sentence: "Oman के पास American warplane ने cargo ship Ken G का
    propeller disable किया."
  - `poems` and `verse`: 86% to 95% Hindi together, at least 80% in each. The shloka (`vr.dv`) counts as Hindi. An English poem's own
    lines are read as written and left out of the count; its explanation is in Hindi.
- **A `poems` part from 23 Dec:** the card's lines stand between “ and ”, all of them: in Devanagari for a Hindi or Urdu poem (70% to
  150% as many words as the lines have), word for word for an English one. After them, the meaning in simple Hindi, 10 words or more.
  The written card still carries `en`, its meaning in English.
- **A `verse` part from 23 Dec:** the shloka's meaning in simple Hindi, then how to use it today, 12 words or more; the voice reads
  the shloka itself from `vr.dv` just before.
- **One voice (from 23 Dec):** scripts/make_briefing.py reads the whole script in one call, with the voice Kore and one short style
  that is the same for every chapter and every day and names no accent. Until 22 Dec each part was a call of its own with a style
  per chapter, and the voice drifted. It finds the parts again by the long pauses between them, falls back to three long calls if
  it can't, and writes `check` in the chapter file: `calls`, `hz` (the middle pitch), `sd` and `worst` (how far the parts stray from
  it, in semitones).
- **On 22 Dec only:** about 80% English, a poem's lines then its `en`, the verse's meaning in English first (`BRIEF_EN_FROM`).
- **Until 21 Dec (checked from 19 Dec, QUALITY-RULES 12):** Hinglish led by Hindi: each part at least 25% Devanagari
  letters, the whole script 45%–92%. Days already published keep that rule.
- Never write Hindi in Roman letters (the voice cannot read it). An English poem is quoted in English, a Hindi one in
  Devanagari.
- **Chapters, in this order:** `open` (greeting, weekday and date in words, what's ahead, no figures), `news`
  (biggest first, 2-4 sentences each, every news card), `markets` (about a minute), `world` (one or two, optional), `lessons`
  (one takeaway each), `poems` (shayari and poetry: the lines, then their meaning in Hindi), `verse` (the
  meaning of the day's shloka and how to use it in daily life; the app reads the shloka itself from `vr.dv`,
  slowly, before this part, so `say` never retypes it), `close`. A chapter may be skipped, never reordered.
- Every part but `open` and `close` names its card in `to`; each card at most once; a `verse` part points to a
  Shastras and Vedas card. 4-40 parts.
- **Which lessons (from 18 Dec, checked):** the `lessons` chapter covers exactly 5 lessons: the `macro`, `fin` and
  `wis` lessons and the two others most tied to today's news (else the first non-veda lessons in the day's order).
  The `veda` lesson is read only in the `verse` chapter.
- **Figures only from the card it names**, and only as the card has them (494.33 may be spoken as 494, never as
  500). Write numbers as digits; the voice reads them in Hindi. No *markup*, no links. Each `say` is 1-700 characters.
- Spoken, not read: short sentences, warm and calm, no "breaking", no exclamation marks in grim news. The
  one-fact-one-place rule (section 5.2) does not apply here, since this is the cards read aloud.

## 8. 20 Dec 2026 upgrades (from 21 Dec, checked where marked)

- **`today` (R1, required from 2026-12-21, `TODAY_FROM`, checked):** top-level list of exactly 12 unique picks for For you:
  3 `news`/`world` keys, 1 `markets` key, 4 `lessons` keys (1 money: `micro|macro|money|fin`, 1 science:
  `phys|chem|envs|mnat|anim|how|math|stat|cs|ml|ai|bio`, 1 mind: `psych|pers|game|ethics|philo|grit|hist|big|story|nature|words|power`,
  1 `wis` or `veda`), 1 `poems` key (or the other of `wis`/`veda`), 1 `timeless` key, 1 `wow:0` or `wow:1`, and 1 `memes` key.
  Everything else stays reachable via Explore shelves, filter chips and Search. **From 2026-12-22 (`WISTODAY_FROM`,
  checked):** the Wisdom card (`wis`) is always one of the 12, because For you shows only Today's picks and the quote
  card (3.10) is drawn from it; the other of those two picks is the verse (`veda`) or the poem.
- **Review carry cap (R2, app only):** at most 3 older cards follow Today under `Back for review` (no count): due reviews first
  (`rev` on 1, 3, 7 and 21 days, or lessons/poems first seen 1, 3, 7 or 21 days ago), then oldest unread lessons/poems.
- **Hook first (R3, required from 2026-12-21, `HOOK_FROM`, checked):** cards on `news`, `markets`, `world`, `lessons` and
  `timeless` lead with `hook`: 8 to 18 words, concrete, no wire-style openers (`An international`, `The Union`,
  `According to`, `Officials said`, `In a statement`, `Authorities`).
- **No unread counts or rings (R4, app only):** Explore shelves show `New today` or blank; the header reading ring is removed.
- **`look` and `ba` (R7, optional):** `look` names one of `pic`, `num`, `q`, `quote`, `steps`, `ba`; `ba` is
  `{b: [label, text], a: [label, text]}`. For you avoids placing two adjacent cards with the same `data-look`.
- **Picture on every lesson & timeless card (R8, required from 2026-12-21, `PIC_ALL_FROM`, checked):** every lesson and
  timeless card carries `ph` or a valid `v` diagram, plus a teaching `see` line of 6+ words (never equal to `t` or `sh`).
- **Guess first (R9, required from 2026-12-21, `GUESS_FROM`, checked):** lessons' `q.o` holds 2 to 3 choices (3 to 4 before
  21 Dec). The question (`q.q`, and a timeless `ask.q`) is a whole question ending in `?`, never a stem to finish such as
  "Occam's razor favours...": the card shows it alone above the choices. Timeless `ask` adds `o` (2 to 3 choices) and `i` (right index); legacy `{q, a}` cards keep a Show me fallback.
  Guesses persist on device in `dr_guess` (synced as `ids`).
- **One card design everywhere (R10, app only):** `mkCard` renders in For you, Explore, Shelves, History, You and Search.
- **Retire World now (R15, app only):** `d.world` stays parsed in day files for history compatibility, while `grpOf`,
  News, Search and Explore fold `world` into `News`. No `World now` tile is drawn.
- **You: What you understand (R11, app only):** default first tab (`Overview`) shows ideas met, ideas you knew, due for
  review, quiet days you learned (`dr_learn_days`, synced as `max`), topic breakdown (`SUBJ`/`TOP`) and saved words.
- **`mkt` (R13, required from 2026-12-21, `MKT_FROM`, checked):** top-level list of exactly 5 market index rows
  `{l, v, ch}` covering Sensex, Nifty 50, Gold, Brent and USD/INR for the laptop `Markets now` column. Wide laptop
  screens (`>= 1280px`) also show `Today's outline` in the left margin (`data-tod` items with read ticks).
- **Sunday card (R14, app only):** `Most of your reading` lists `SUBJ`/`TOP` topic names only; adds `3 ideas to keep`
  and `3 quick recall questions` (Guess first format), fixed per week in `dr_wkcard`. On For you only the short card shows
  (biggest story, 3 ideas to keep, days read, The whole week ›) after card 5; the whole card is in Past days, This week (3.4).
- **Morning stories (`stl`, N1, required from 2026-12-21, `STORIES_FROM`, checked):** optional card field `stl` (4 to 12
  plain words; at least 8 cards per day from 21 Dec). The top strip opens a full-screen swipe/tap overlay (8 to 10
  frames from Today, no autoplay, viewed frames dimmed in `dr_mseen`, Back closes via `ovPush('mstor')`).
  The circles (his ask, 21 Dec, app side in src/js/24yv-stories.js, `msSort`, `msIcOf`, `msReorder`): a story not yet
  watched has a bright ring in its topic's colour; a watched one (in `dr_mseen`, or read) turns grey and moves to the
  right end, so the fresh ones always sit on the left. The move happens when the stories close, as a slide of transform
  only (FLIP), with no slide under calm motion. Every circle shows a picture: the card's photo (`ph`), else the icon kept
  for its topic (`MSIC`, by `tp`; markets and news by their words through `lKey`; poems a heart) on its topic's colour,
  never an empty circle; a photo that fails to load turns into that icon. **From 2026-12-22 (`STORYPIC_FROM`, checked):**
  every lesson and timeless card's `tp` must be a topic with a story icon (scripts/vocab.json `storyIcons`), and every news
  story carries `ph`. A new lesson topic needs its icon added to `MSIC` in the same commit.
- **One thing to understand today (`one`, N2, required from 2026-12-21, `ONE_FROM`, checked):** top-level
  `{t, b (10 to 60 words), see (20 to 120 chars), from (today card key), optional v (chart)}`. Draws after the third post (G22, 22 Dec; before, the first card)
  on For you (under the briefing row and Morning stories) with a diagram and a button into the story it explains.
- **Daily recall (N3, app only):** single recall surface once per day (`dr_drec`) after card 7 on For you, up to 3 Guess
  first questions from due `rev` cards, cards seen 1/3/7/21 days ago and saved `dr_words`, never a card already on For you
  that day. Skippable for the day.
- **End-of-day check (N7, app only):** on `A good place to stop`, up to 3 Guess first questions from cards read today
  before `One line to carry` and `Tomorrow`; answering updates quiet `dr_learn_days` shown only inside You.
- **Story so far (`fu`, N4, `FU_FROM = 2026-12-21`, checked):** follow-ups point to an earlier day (`fu.d < date`); the
  app walks up to 7 earlier parts by their `fu` links only (a related-story `go` link is never a part of the story; 23 Dec,
  it put Superconductor and Dark matter map ahead of the Starship launch) as a tappable strip on card and story top. From
  24 Dec (`FUSAME_FROM`, checked) `fu` points at a card that exists on that day and is the same story: it shares a name or
  at least two content words with this card. So a writer gives every later part of a running story its `fu`.
- **Words I learned (`gloss`, N5, required from 2026-12-21, `GLOSS_FROM`, checked):** list of up to 6
  `[term, meaning, example]` triples (max 40/120/140 chars), required for every non-numeric `*marked term*` in `b`/`rl`.
  Tapping an underlined term opens its gloss peek with `Keep word` (`dr_words`, synced in `ACK` as `ids`), listed in
  You Overview and fed into Daily recall (N3).
- **Make a call (`call`, N6, required from 2026-12-21, `CALL_FROM`, checked):** top-level
  `{q (neutral question ending with ?), by (YYYY-MM-DD, 1–90 days ahead), key (today news/markets card key), optional res: [{d, key, outcome: yes|no, note}]}`.
  Picks live in `dr_calls` (synced in `ACK` as `ids`).
- **Why this matters to you (`you`, N8, required from 2026-12-21, `YOU_FROM`, checked):** on every `news` and `markets`
  card, 5 to 25 words naming a concrete India daily-life impact (prices, fuel, rupee, EMI, jobs, taxes, bills, Nifty,
  etc.), banning vague filler. Shown under the story's opening.
- **How it works in 4 frames (`frames`, N9, required on `tp == 'how'` from 2026-12-21, `FRAMES_FROM`, checked):** exactly
  4 distinct captions (14 to 100 chars each). Draws an interactive 4-frame line-art explainer (still under Calm motion,
  never duplicating steps).
- **Share the takeaway (N10, app only):** Share renders a `1080x1350` image card with the one-line idea (`take`/`hook`),
  vector card picture, Sutras/`सू` mark, and `#p=` link back, encoded PNG or JPEG guaranteed under 300 KB.




