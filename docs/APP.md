# Where things live in the app

For anyone changing the app (AGENTS.md first). The part below is the map as it stood on 24 December 2026, before the app changed over to format 3 (docs/FORMAT.md): sections about parts that are gone are history, and "DATA-SPEC" and "QUALITY-RULES" are now docs/old/.

Where things live
- Sections, topics and tabs: src/js/14-shell-icons-topics-colours.js holds the menu, the same four on every size (NAV), each
  section's name and colours (TOP), each lesson topic's name (SUBJ) and the Lessons tabs with the topics each one
  holds (LTABS); src/js/24l-lessons-tabs.js draws those tabs. A new lesson topic also goes in scripts/check_day.py
  (LESSON_TOPICS, and NEW_TOPICS while old days lack it), in docs/DATA-SPEC.md (the tp row in section 3, and section 4) and
  in DAILY-EDITION.md ("Sections" and STEP 4.1), then node tools/build.mjs to rebuild index.html.
- What a day may hold and how cards draw: docs/DATA-SPEC.md; the timeline card: src/js/16-a-post-in-the-timeline.js;
  the full story: src/js/17-*.js and 20-full-page.js; pictures: 09k-kit-composed-pictures.js, 15-*.js; charts:
  10-chart-forms.js; the offline copy: sw.js (its version V, now dr-v16). The card's picture is drawn by
  SC.line in src/js/15t-line-kit.js (lineFor turns a card into it); every card's `see` line and its chart or
  diagram live there (DATA-SPEC 6.7), and check_day.py see_room must match the room it gives `see`.
- Seeing pictures without a browser: node scripts/picture_sheet.cjs DAY_OR_FILE [OUT_DIR] (needs jsdom; PNG sheets
  also need @resvg/resvg-js, npm i --no-save jsdom @resvg/resvg-js). The app's code is wrapped in one block, so
  nothing in it is global: a script that needs an app function reaches it through a globalThis hook in
  src/js/24z-vocab.js (DR_VOCAB, DR_PICTURE). Add a hook there rather than copying app code into a script.
- A new card field needs two places in the app, not one: the code that draws it, and san() in
  src/js/13-ranking…js, which keeps only the fields it names when a day loads and silently drops the rest.
  scripts/vocab.json cardFields lists what san() keeps, and check_day.py fails a day (from 19 Dec) that uses
  any other field. A picture test that feeds raw day JSON to DR_PICTURE skips san(), so also check a field
  shows in the loaded feed.
- Timeless cards (DATA-SPEC 3.2): each day's `timeless` list and the starter library lib/timeless.json, checked by
  scripts/check_library.py (--live opens every source); the app side is src/js/24t-timeless.js (the endless tail of
  For you, the Lessons tab "Timeless", the "Show me" answer). Adding library cards is an upgrade like any other.
- Reading levels (DATA-SPEC 3.3): `rl` {s, x} beside `b`; the app side is src/js/15v-levels.js (bOf, the level
  of a card) and 24v-levels.js (the switch on a card's page, the default under You); checked by check_levels.
- Photos (`ph`, DATA-SPEC 3.13): src/js/24yr-photos.js with src/css/30q-story.css; check_day.py check_photos
  (PHOTO_FROM). The six topics of 19 Dec (phys chem envs mnat anim grit, DATA-SPEC 4.1): SUBJ, LTABS and palettes in
  src/js/06-*.js and 14-*.js, the Science & nature chip in 24yi-home.js; check_day.py check_sci (SCI_FROM).
- Read and seen: a post opened past 1.5 seconds in focus is "seen" (dr_seen); a post read to its end or marked
  read is "read" (dr_read). Home shows only unread posts, shuffled once per app open, then every unread lesson
  and poem from earlier days ("From 17 Dec"; never news); History shows every post by day with a Read badge.
  src/js/12-overlays…js (markSeen, markRead), 18-what-goes-in-each-list.js (compose, CY), 24yh-carry.js.
- The ⋯ sheet, Not for me (dr_hid), underlined ideas in a story, Remember this?, the end of For you and calmer
  after 10 pm: src/js/24y-more.js (DATA-SPEC 3.4); scripts/feel_check.mjs taps each of them.
- For you's filter chips, The thread, Back again, the big-number, question, quote and glossed-verse looks and the
  Wait, what? facts (`wow`, DATA-SPEC 3.9): src/js/24yi-home.js with src/css/30h-home.css; check_day.py check_wow
  (WOW_FROM).
- Pacing on For you (no three hard-news cards in a row, lighter after Sombre; the Wisdom card never beside the poem or a
  verse, so it is always a quote, quoteApart): src/js/24yhp-pace.js, with the DR_PACE and DR_QUOTE hooks in 24z-vocab.js. Calm motion, the reading line, Start a rabbit hole and Ideas map on Explore, saved
  trails (dr_trails) and the laptop line length: src/js/24yj-finish.js with src/css/30h-home.css (DATA-SPEC 3.4).
  Pick up where you left off (dr_half), Why this card? in the ⋯ sheet, and the
  app shortcuts (manifest.webmanifest, ?go=): src/js/24yk-upgrades.js.
- For you drawn card by card as mockup-flow/ draws it (the hook first, never the headline; question, number, verse,
  quote, board and Both sides cards; the one-row top): src/js/24ym-mockup.js with src/css/30h-home.css (DATA-SPEC 3.4).
- Expert on every post (DATA-SPEC 3.12, from 20 Dec): timeless cards, poems (rl and a poem's xp), memes and Wait, what?
  facts carry xp; check_day.py check_xp_all (XP_ALL_FROM). Signal over spin (DATA-SPEC 3.14 to 3.18): tv, pq, out, zo and
  gs, drawn by src/js/24ys-signal.js with src/css/30q-story.css, checked by check_signal (SIGNAL_FROM) and, for pq's exact
  words, check_live. Compounding curiosity (3.19, app only): src/js/24yt-curious.js (Seen in the wild, recall, four-step
  trails, blind spots, Listen's what to play, Export to Markdown) and 24yhn-weekend.js.
- No garbage (DATA-SPEC 3.20, from 20 Dec): check_quality (QUALITY_FROM) refuses repeated table rows (compare with
  xp.data.cols), sections that repeat each other, empty quads and stuck quiz answers; the app moves quiz answers (qMix
  in src/js/13-ranking...js). scripts/expert_check.mjs (in Checks) opens every story at Standard and Expert and fails when
  an xp part is not on screen or Expert adds too little.
- Once only (DATA-SPEC 3.21, from 21 Dec): check_once (ONCE_FROM) refuses a card whose key or idea is already in
  lib/timeless.json or on an earlier day, and a story-to-idea link without ev, the story's own words copied exactly, and an Expert table that repeats
  a figure of rl.x or xp (table_echo).
- 25 upgrades of 20 Dec 2026 (DATA-SPEC section 8, QUALITY-RULES section 13, from 21 Dec): Morning stories & One thing
  today (src/js/24yv-stories.js, src/css/30u-top.css), Daily recall (src/js/24yy-recall.js), Make a call
  (src/js/24yw-call.js, src/css/30u-top.css), Words I learned & 4-frame explainer (src/js/24yx-words.js). Finite 12+3
  Today, 5-index Markets now + left Today outline, Guess first, full light mode, and <300 KB share-card images.
- Morning stories circles (his ask, 21 Dec; DATA-SPEC 8): a ring on stories not yet watched, watched ones grey and moved to
  the right end (msSort, msReorder), and a photo or topic icon in every circle (msIcOf, MSIC) in src/js/24yv-stories.js.
  A new lesson topic needs its icon in MSIC; check_day.py check_stories (STORYPIC_FROM) refuses a tp with no icon.
- The top of For you (20 Dec night, his ask: "a whole pile of things, then the post started"): src/js/24yz-top.js with
  src/css/30u-top.css runs after every other For you wrapper. Only the briefing row and Morning stories sit above the first
  card; the chips and the time chooser fold into the briefing row; the day's Wait, what? fact is the first card, One thing
  comes after post 3 (G22) and the Sunday card, Daily recall and Make a call stand between later cards (DATA-SPEC 3.4). Anything new for the top of For you goes between the
  cards through FT_SLOT there, never above the first card. Every card has Read; a photo tap on For you opens the story.
- New readers and word of mouth (DATA-SPEC 3.22, QUALITY-RULES 14, the 21 Dec newcomer review): src/js/00n-newcomer.js
  decides who is new before anything writes (dr_first; a test browser is never new; ?fresh=1 shows the new reader's app in
  one tab), src/js/24zn-newcomer.js (runs after 24yz) holds the welcome screen, interests (dr_int), the calmer first 3 days,
  the reading line, Today in 3, Challenge a friend and the counts with no names (supabase/counts.sql, set up by the owner;
  privacy.html says what is counted), with src/css/30u-top.css. A shared link's picture is data/og.png, drawn by
  scripts/og_image.py in import-day.yml. check_day.py check_one_story (ONE_STORY_FROM) and check_poem_en (EN_FROM).
- Easy to follow (his ask, 21 Dec): plain English on every card's everyday text (DATA-SPEC 3.23, QUALITY-RULES 15;
  check_day.py check_plain, PLAIN_FROM: sentence length, reading grade, the opening line, trade words explained, try says
  when). A new trade word for the checker goes in PLAIN_JARGON. The screen stays awake while a
  story or the briefing is open: src/js/24zw-wake.js (Screen Wake Lock, DR_WAKE for feel_check).
- The writers and the briefing's language and voice (his ask, 23 Dec): the roster lib/writers.json (his 25 are never dropped; a new
  writer is an upgrade like any other), whose turn it is with python3 scripts/check_day.py --writers, checked by check_writers
  (WRITERS_FROM, DATA-SPEC 5.5). The spoken briefing talks 60% English and 40% Hindi and reads poems, shayari and the shloka 90% in
  Hindi, counted apart (check_brief_mix, BRIEF_MIX_FROM, DATA-SPEC 12). One person reads it all: scripts/make_briefing.py makes one
  call with one voice and one STYLE and cuts it into its parts (split_parts); never give a chapter its own style, accent or voice,
  and read `check` in the day's data/audio/brief-DATE.json after a change. To try a change without touching main, run "Make the
  spoken briefing" by hand on a claude/ branch; its raw reading stays in data/audio/_raw/ there and is reused, so a second try costs
  nothing. Delete that folder before the branch goes to main.
- The side menu on tablet and laptop stays where it is while the feed scrolls (his ask, 20 Dec night): position sticky
  in src/css/30u-top.css, the last word on .side; a menu taller than the screen scrolls inside itself. Never set .side back
  to relative or absolute; feel_check ("finish") scrolls the feed and fails when the menu moves.
- The layout at every size (his report, 21 Dec; DATA-SPEC 3.25): a phone always gets the phone layout, whatever width
  Chrome lays the page out at (src/js/00v-viewport.js, VWF; never choose a layout from innerWidth or clientWidth alone, use
  VWF.width()); tablet 700 to 999, laptop from 1000; the column widths live only in src/css/30y-wide.css, the last word on
  them. scripts/layout_check.mjs opens the published build (dist/) at phone (also back from sign-in and with Desktop site
  on), tablet and laptop sizes and fails on the wrong layout, anything cut off or columns off their widths. It runs in
  Checks, in Feel check on work branches and in Deploy to Cloudflare before anything goes live; a change to the shell,
  the menu, the right column or the viewport passes it first.
- The 22 Dec round (his 7 items and "make it something he wants to open", DATA-SPEC 3.26, QUALITY-RULES 16, CHECKLIST
  "The 22 Dec round"): one dictionary of terms, data/terms.json, built by scripts/terms.py (import_day.py runs it after every
  import; terms.py --check in the checks) and underlined in a story by src/js/24zx-terms.js; the expert layer as one find at
  the story's end (xEndB in src/js/24yq-depth.js, src/css/30z-story-end.css); a lesson's question above its text
  (17-a-post...js); Standard first and Expert by topic (15v-levels.js, dr_lvt); read means the last part that teaches
  (teachLast in 24r-read.js) and Pick up where you left off redrawn in place (halfPaint in 24yk-upgrades.js); the part tabs
  that follow reading (partPick in 20-full-page.js); and src/css/99x-guards.css, the last word on inline numbers and marked
  words (b.nm, mark.ky, span.iq), the quiz's small pills and Challenge a friend: never style b, span or button by a parent
  alone in a way that turns words inside a sentence into blocks (22 Dec: ".tvr b{display:flex}" stopped the edition).
- The day's plan and Was this worth it? (DATA-SPEC 3.27, G11 and G12): src/js/24yyz-plan.js orders Today once per app open
  (light first post, effort up and down, the best lesson last; runs before 24yz-top); src/js/24zy-worth.js with
  src/css/30z-story-end.css asks at the end of 1 story in 5; weight() in 12-overlays measures time against the time a post needs; the end of the day's
  posts (tomorrow's question first, What you learned today, Go deeper) is src/js/24zz-day-end.js with src/css/30z-story-end.css.
  Your path (Money first, dr_path; 24yyy-path.js, 30z-story-end.css), You wrote this (24yyw-wrote.js, a box in FT_SLOT after post 3)
  and the growth line on You (24yyx-growth.js, with 30z-story-end.css) run before the plan, which places the path's step.
  The plan fits his level, eases after 10 pm, moves due reviews after post 7 and his path to post 9, keeps one post from
  outside his usual, and gives Why this card? its reason (PLAN.why; ?plan=1 shows it all). Recall first on known topics
  and reviews (24zv-recall.js) wraps guessHTML. A lesson picture that adds to the text, never b's
  sentences cut short: check_day.py check_pic_says (PICSAY_FROM); drawings shaped like the idea, v.k tri, cycle and
  balance (LCH in 15t-line-kit.js, also V for a story's chart; check_shape_day, SHAPE_FROM); a rupee example in money
  lessons (check_rupee, RUPEE_FROM); progress on the Lessons tabs (24zt-ltprog.js); the next question at a story's end
  (wanOn in 24w-wander.js); a photo waits on a soft box and fades in (24yr-photos.js).
- The calm new look (his yes on the mockup, 22 Dec; DATA-SPEC 3.28): src/css/99z-look.css, the last word on colour and type for
  cards, the story page and the end of the day (one saffron accent, --sf; hooks in the phone's own serif, --srf); src/js/24zzz-look.js moves the
  story's buttons under the text and keeps Mark read, Save, Share and ⋯ (Like and Note open from ⋯; G24, his option B).
  Six text sizes only (13, 15, 17, 20, 26, 34) and two families (DR Inter, the phone's serif): a new style uses those. A new card part takes its colours from the --sf, --ink, --mut, --box and --ln tokens there.
- The 23 Dec round (his "complete all the pending", CHECKLIST "Everything pending, 23 Dec"): the plan kept between opens
  (dr_plan), freshness, surprise, the minutes chosen and a share of other topics (24yyz-plan.js, 24ye-mix.js, 24zn-newcomer.js);
  reviews in four forms and two right in a row making a topic harder (24zv-recall.js, dr_rstk); Your take after a story
  (24zzzt-take.js); one press and haptic (24zzzu-press.js); serif part subheads, Related chips, the 4-point spacing and two
  corner sizes (99z-look.css, DATA-SPEC 3.28). A new style keeps to the spacing, corners and press there.
- The style files (his "complete all the pending", 23 Dec): 18 files in src/css, joined in name order, so a later file wins
  over an earlier one: 00-base, 03-posts, 05-menus, 08-art, 11-motion, 15-pictures, 19-x-look, 23-features, 30-more, 30h-home,
  30q-story, 30u-top, 30y-wide, 30z-story-end, 97-light, 99-perf, 99x-guards and 99z-look (each keeps the old files' comment
  headers as its sections). A new style goes in the file for its part of the app, never a new file for one change. A cleanup
  that must change nothing on screen is pushed to a work branch with [same] in its message: Theme shots then runs
  scripts/style_same.mjs, which compares every element's computed style with main's page on every screen, in dark and light,
  at the three sizes. The 229 !important marks stay until a change can show, that way, that one is not needed.
- What visitors are served (DATA-SPEC 3.24): tools/publish.mjs makes dist/ with only the app's files, minified; the Worker
  in wrangler.jsonc serves it, deployed by .github/workflows/deploy.yml ("Deploy to Cloudflare"; idle until the Cloudflare
  secrets exist). A new file the app fetches at run time must be added to FILES or FOLDERS in tools/publish.mjs, or the
  live site answers 404 for it. Reading carried from an old address: src/js/00c-carry.js; the page left at the old
  address: tools/old-address/.
- A correction or redo gets a later `updated` from scripts/import_day.py, and the app (01-standalone, __drNet; 25-start)
  takes a newer copy of the same day when the network brings it, so a phone that opened the morning copy is not stuck on it.
- scripts/check_day.py is one module: a new helper never reuses a name already defined in it (grep "^def name" first).
  A second def silently replaces the first for every rule that uses it (20 Dec: a new _plain broke the reading-level
  rules; 19 Dec: a new _words broke check_insight).
- Never pass card text as the second argument of String.replace: "$1", "$&" or "$`" inside a figure such as "$192,900"
  is read as a pattern and pastes other text in (19 Dec: the median card's table showed its expert paragraph inside the
  cells). Use a function: h.replace(x, m => m + html). The expert check catches the result on screen.
- Polish from the 19 Dec audit (DATA-SPEC 3.4): verse words and their key terms (vGloss in src/js/24yi-home.js), Share
  and Hide on the boxes between posts (dr_hidbx), the big number's count-up (src/js/24yo-polish.js), the map's two-tap
  dots (24yb), Explore's groups (24w), and src/css/30q-story.css. For you's cards use the class `mkc`; `mk` is the
  laptop column's market rows only.
- Simple, Standard and Expert on a story's page (the expert layer `xp`) and Read the full story (`full`), DATA-SPEC
  3.12: src/js/24yq-depth.js with src/css/30q-story.css; check_day.py check_levels_deep (LEVELS_FROM).
- Both sides (`sides`, DATA-SPEC 3.5) and series (`arc`, 3.6): src/js/24ya-sides-series.js with
  src/css/30-more.css; check_day.py check_sides and check_arcs (SIDES_FROM, ARC_FROM).
- Every look, every day (DATA-SPEC 3.10, from 20 Dec): check_day.py check_looks (LOOKS_FROM) refuses a day that leaves
  out a field one of For you's looks is drawn from (arc, mine, the Wisdom qt, timeless v and ask).
- Memes (DATA-SPEC 3.11, from 20 Dec): a day's `memes`, shown from the original post and never repeated; check_day.py
  check_memes (MEMES_FROM) and --memes lists every meme shown so far.
- The map of what was read (You, Map), Your week in ideas (the Sunday card) and Share as a picture:
  src/js/24yb-map-week-share.js (DATA-SPEC 3.4). feel_check.mjs taps Both sides, a series, the picture and the map.
- Back closes the ⋯ sheet and the idea peek before the story under them, and Text size (Standard, Larger, Largest,
  dr_tsz): src/js/24yc-back-size.js with src/css/30-more.css (DATA-SPEC 3.4). A new layer that opens over a story
  takes a history step the same way (ovPush) so Back never skips past it or leaves the app.
- You's Settings tab (the cog) and the rule that nothing scrolls sideways: src/js/24yg-fit.js with src/css/30-more.css;
  feel_check.mjs measures the page, the story and its buttons at each size.
- Your mix, the time chooser, the stretch card and For you lines (`mine`, DATA-SPEC 3.8): src/js/24ye-mix.js with
  src/css/30-more.css; check_day.py check_mine (MINE_FROM). Accounts and sync: src/js/00b-account-return.js
  (reads the sign-in return first) and src/js/24yf-accounts.js (ACC_CFG holds the Supabase address and publishable
  key, public by design); the table and its row rules are supabase/schema.sql, setup in docs/ACCOUNTS.md. A new
  saved-data key that should follow a person across devices goes in ACK there.
- Publishing: .github/workflows/import-day.yml runs scripts/import_day.py; a day file sent as a pull request is
  checked by check-day-pr.yml; a rehearsal by rehearse-day.yml (which also puts pictures of For you, from
  scripts/feed_shots.mjs, on the rehearse/ branch for a person to compare by eye); the spoken briefing:
  .github/workflows/briefing.yml runs scripts/make_briefing.py; checks on every push to main: checks.yml.
- The quality gate (QUALITY-RULES 12, from 19 Dec): the hard checks in check_day.py (GATE_FROM), its --live-only
  source check run in import-day.yml (push and Drive inbox), rehearse-day.yml and check-day-pr.yml. No workflow uses
  an AI key to write, check or publish a day: the repo secret GEMINI_API_KEY (the owner's AI Studio key) is only for
  the spoken briefing (briefing.yml), his rule of 18 Dec. Never add it to another workflow. Scoring against the bar
  (docs/GOLD.md, docs/gold-cards.json; QUALITY-RULES 12's numbers) is the morning review by Claude after the day is
  live, which turns each miss into a clearer rule; scripts/review_day.py is kept only to run by hand. A gold card
  is replaced only by a better one, in one commit with GOLD.md.

