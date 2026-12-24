# Where things live in the app

For anyone changing the app (AGENTS.md first). One page, no framework. The code is in src/ and `node tools/build.mjs` joins it into index.html, files in name order. Commit both. Visitors get dist/, made by `node tools/publish.mjs`: only the files named in FILES and FOLDERS there, minified. A new file the app fetches must be under one of those folders, or the live site answers 404.

## What the app does
Home opens on the first post, told in full, and is one scroll of twelve, then an ending. Nothing else stands on it. Every post has the same movement: the ordinary thing on top, and the scroll opens it to its underside. A tap opens the fuller story; Back, Escape or a swipe to the right returns to the same place. Only Keep and Send show. Press and hold gives a note and Not for me.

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
| 22-choose | the reader's twelve of the day's twenty |
| 30-home | the page, what is drawn and dropped as you scroll, seen and read, a kept line coming back |
| 31-layers | everything that opens over Home, Back and swipe, the menu, the sheet from below |
| 32-story | the fuller story, a word explained, the quiz, notes, Not for me |
| 33-keep-send | Keep; the card that is sent; the picture a link shows |
| 34-listen | the recording: the reader's own twelve in their order, the page following |
| 40, 41, 42 | Explore; your book and Sunday; Settings |
| 50, 60 | the account copy (Supabase, docs/ACCOUNTS.md); counts with no names |
| 90-start | the first paint, a sent link, a newer copy of the day, the offline copy |

## src/css
10-base holds the colours, the six text sizes and the tokens: use them, add none. 20-scene is all the movement. 30-home, 40-layers, 60-wide (tablet from 700, laptop from 1000 wide) and 70-light. Saffron is only for what can be tapped.

## The movement
Each of the nine ways to open (docs/SCENES.md) is a set of keyframes one second long. The browser's own scroll timeline drives them, from the shut post to the turn. Browsers without it get the same keyframes stepped from the scroll (30-home, step). With reduced motion a scene is shut or open. Move only transform and opacity. Any frame may be where a thumb stops: look at each scene at a quarter, a half and three quarters before it ships.

A new thing: a grey picture on a clear ground in art/p/NAME.webp, its name in src/js/09-things.js, lib/scenes.json and docs/SCENES.md, in one commit.

## What the phone remembers
Saved data keeps its names and shapes for ever: people have it on their phones. dr_saved, dr_liked, dr_notes, dr_hl (marked lines), dr_hid, dr_read, dr_seen, dr_guess, dr_words and dr_calls hold posts by id, each with a small copy, so a kept post opens even when its day has changed. dr_taste3 (what they like), dr_day3 (today's twelve), dr_ret3 (lines that came back), dr_set, dr_tsz. A new key that should follow a reader to their other devices goes in ACK in 50-accounts.
Ids: p:KEY for a post, and from the older days n:DATE:KEY, m:DATE:KEY, x:KEY, t:KEY, wow:DATE:N, meme:DATE:N, w:KEY:N. l0 to l35 and p0 up are the first lessons (lib/starter.json).

## Never an empty page
No file this morning: yesterday stays until ten, then twelve posts this reader hasn't seen. A broken file: the day before. No network: the offline copy (sw.js) holds the page, the last week, the library and today's pictures. Nothing at all: lib/reserve.json. If you change a font, an icon or a picture the offline copy keeps, raise V in sw.js by one.

## Links people send
s/DATE.KEY is a small page made by tools/publish.mjs. In a chat it shows the ordinary side only (tools/share_pictures.mjs draws the last week's), and it opens the app on that post, about to turn. Older links (#p=ID, ?p=DATE~ID) still open.

## The check
`node scripts/app_check.mjs` opens the app in Chrome and does what a reader does: every post shut and opened, every tap at every size, an old phone's saved data, bad mornings, listening, offline and frame times on a slowed processor. Its head lists the parts. While fixing, run one part: `--part taps --size 412x915`, or `[part: taps]` in a commit on a claude/ branch. It must be clean on the whole before main. It saves pictures of every post: look at them.
