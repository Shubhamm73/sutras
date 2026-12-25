# Where things live in the app

For anyone changing the app (AGENTS.md first). One page, no framework. The code is in src/ and `node tools/build.mjs` joins it into index.html, files in name order. Commit both. Visitors get dist/, made by `node tools/publish.mjs`: only the files named in FILES and FOLDERS there, minified. A new file the app fetches must be under one of those folders, or the live site answers 404.

## What the app does
Home opens on the word सूत्र, a thread, and the first post, told in full. It is one scroll of fifteen posts (twelve for a day made before 25 December 2026), then an ending. Nothing else stands on it. One sewn thread runs through the whole page: out of the word, over each thing, down beside the words, and to a knot at the end with a bead for each post. It is thread and never light: no glow on it, on the beads or on any gold line of the menus, the book, Settings and the briefing. Every post has the same movement: the ordinary thing on top, and the scroll opens it to its underside. A tap opens the fuller story; Back, Escape or a swipe to the right returns to the same place. Only Keep and Send show. Press and hold gives a note and Not for me.

## src/js
| file | what |
|---|---|
| 00-start | small tools, India's date, icons, the message at the foot. `?day=YYYY-MM-DD&hour=N` opens the app as on that day; `?all` shows every post of the day; `?sw` turns the offline copy on for a test |
| 01, 02, 03 | back from Google sign-in; reading carried from the old address; the viewport. A phone always gets the phone layout: use VWF.width(), never innerWidth, to choose one |
| 09-things | the names a scene may use, the same as lib/scenes.json |
| 10-scene-worker | draws a scene's layers from the grey pictures in art/ on another thread, so scrolling never waits |
| 11-scene | makes any scene safe (sceneOf), puts it in its box (fill) and takes it out again (empty). A photo that is missing or slow gets a drawn scene |
| 12-pick | the scene the app chooses when the writer named none: by the words, then the subject |
| 20-data | norm3 reads a format 3 day; norm2 turns older days, library cards and saved copies into the same shape. byId finds any post. Also: today's file, yesterday's when it is missing, the reserve |
| 21-memory | what the phone remembers (below) |
| 22-choose | the reader's fifteen of the day's twenty, never two of a kind side by side |
| 22-yarn | turns any calm line into three strands that part and meet, winds a bead from the same strands, and makes the small pieces (--yarn, --yarnv, --sew, --bd0 to 2) that every gold line and dot in the app is cut from. Use those for a new one. |
| 23-thread | the thread: the figure between two posts (from the post it leads to, never twice in a day), the outline in each scene (art/lines.json), the knot. It measures the page once, then the browser's scroll draws it. An all but invisible whole line (.un) stands under the strands: without it Chrome on a graphics card can repeat a strand one tile lower (app_check, "the thread, frame by frame"). Cutting the strands into short lengths hides that too, but costs 40% more work a frame, so don’t. One loose end (sway) rides whichever piece is being drawn and swings on a small spring. On a phone it hangs in the margins and changes sides; beside an open page (.wide) it runs in the gutter between picture and words, one line from post to post: `beside` draws the figures, `lasso` throws a loop from the gutter round the thing, and .tcv keeps the gutter bare while the loop is out (app_check, "one thread"). Every piece is drawn at --ty from the top of the screen, counted from the top (exit-crossing) and in svh |
| 30-home | the page, what is drawn and dropped as you scroll, seen and read, a kept line coming back. The turn of each picture (turnRun): the scroll says how far, and the picture goes there evenly, never faster than TFULL for the whole. A quick swipe used to be through a turn in 50 ms, which looked like a flicker |
| 31-layers | everything that opens over Home, Back and swipe, the sheet from below. Explore and your book are pages that wait beside Home, already drawn (page, pageOn, pageOff): a menu tap or a finger only moves them. Every opening uses EASE, and starts once its page is drawn (hold) |
| 32-story | the fuller story (stepInto: a post tapped where its picture can be seen carries that same drawn scene into the opened post and back; anything else comes in from the side), a word explained, the quiz, notes, Not for me |
| 33-keep-send | Keep, and the light that runs from the kept line into the book (keptLine); Send, where the words of the line leave strung on the thread, over the share options, which never wait for them (sentLine); the card that is sent; the picture a link shows |
| 34-listen | the recording: the reader's own posts in their order, the page following. Between two posts the voice stops, a clip from data/audio/cues rings and names what comes, and a bead lights. A clip that is missing or won't load is a pause, never a stop |
| 24-dawn | the first light: on the day's first opening the page is dark but for सूत्र and its line, and a loose end hangs there, alight. A pull, a tap, or three seconds brings the light over the whole page; a scroll brings it at once (dr_lit; `?day=DATE&dawn=1` shows it again; not on a sad first post, nor with reduced motion) |
| 24-cloth | the day's cloth, hung from the string of beads at the end: one figure a post (READS: the pictures that read as cloth; KIND: what stands in for the others), drawn once in a worker, woven once a day (dr_woven), afterwards simply there |
| 40, 41, 42 | Explore, by the thirteen kinds, and the last closes, each with its own day when it differs; your book (flip folds a page along a line under the finger: K is the page, which lies still and is cut where it lies: turned with the fold and turned back, as it once was, every edge in its picture shimmers. F, its back, and U, the shade, move by transforms. A finger that comes down while a page is still falling: the same way, that page lands quickly and the next one starts (pend, next); the other way, it is taken back from where it is; at rest, it stops there. A page in the air is never pulled to the finger: it would run backwards. ahead() asks for the next three pictures while pages turn. app_check, "leafing", does this with real touches. Each picture, a photo too, is flattened to one canvas; a scroller over the pages takes two fingers on a trackpad, since only the browser knows resting fingers from lifted ones, and the page falls by itself once it says so; the mouse button only opens; only the page in hand and its neighbours exist) and Sunday; Settings, with a small post at the top that shows each choice. On a phone and an upright tablet none of those sheets exist: the page, its back and the page under it are drawn into one canvas each frame (PAPER, paint), from the words where the browser laid them out, unseen, so no part can come late or blink |
| 50, 60 | the account copy (Supabase, docs/ACCOUNTS.md); counts with no names |
| 90-start | the first paint, a sent link, a newer copy of the day, the offline copy |

## src/css
10-base holds the colours, the six text sizes and the tokens: use them, add none. 20-scene is the movement of a scene, 25-thread the thread. 30-home, 40-layers, 60-wide (tablet from 700, laptop from 1000 wide) and 70-light. Saffron is only for what can be tapped.

## The movement
Each of the nine ways to open (docs/SCENES.md) is a set of keyframes one second long. They stand paused, and turnRun (30-home) sets how far they are: from the shut post to the turn, following the scroll at an even pace. Never tie a picture straight to the scroll, and never count from the window's height: on a phone the address bar changes it in the middle of a swipe (app_check, "a quick swipe and the address bar"). With reduced motion a scene is shut or open. Move only transform and opacity. Any frame may be where a thumb stops: look at each scene at a quarter, a half and three quarters before it ships.

A new thing: a grey picture on a clear ground in art/p/NAME.webp, its name in src/js/09-things.js, lib/scenes.json and docs/SCENES.md, and `python3 tools/lines.py`, which writes its outline to art/lines.json for the thread to follow. All in one commit.

## What the phone remembers
Saved data keeps its names and shapes for ever: people have it on their phones. dr_saved, dr_liked, dr_notes, dr_hl (marked lines), dr_hid, dr_read, dr_seen, dr_guess, dr_words and dr_calls hold posts by id, each with a small copy, so a kept post opens even when its day has changed. dr_taste3 (what they like), dr_day3 (today's posts), dr_ret3 (lines that came back), dr_set, dr_tsz. A new key that should follow a reader to their other devices goes in ACK in 50-accounts.

A day may be made better after somebody has opened it. dayFor() (22-choose.js) keeps the reader's own order (dr_day3) and gives each place whose post has left the day to one they haven't been shown. The recording's address carries its size (brief-DATE.mp3?v=SIZE, from brief-DATE.json), so new times never meet an older sound, and older readings leave the phone.
Ids: p:KEY for a post, and from the older days n:DATE:KEY, m:DATE:KEY, x:KEY, t:KEY, wow:DATE:N, meme:DATE:N, w:KEY:N. l0 to l35 and p0 up are the first lessons (lib/starter.json).

## Never an empty page
No file this morning: yesterday stays until ten, then posts this reader hasn't seen. A broken file: the day before. No network: the offline copy (sw.js) holds the page, the last week, the library and today's pictures. Nothing at all: lib/reserve.json. If you change a font, an icon or a picture the offline copy keeps, raise V in sw.js by one.

## Links people send
s/DATE.KEY is a small page made by tools/publish.mjs. In a chat it shows the ordinary side only (tools/share_pictures.mjs draws the last week's), and it opens the app on that post, about to turn. Older links (#p=ID, ?p=DATE~ID) still open.

## The check
`node scripts/app_check.mjs` opens the app in Chrome and does what a reader does: every post shut and opened, every tap at every size, an old phone's saved data, bad mornings, listening, offline and frame times on a slowed processor. Its head lists the parts. While fixing, run one part: `--part taps --size 412x915`, or `[part: taps]` in a commit on a claude/ branch. It must be clean on the whole before main. In the morning's import and in the deploy a failure is looked at once more, because those machines are shared and it times every tap. It saves pictures of every post: look at them.
