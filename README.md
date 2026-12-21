# Sutras

A daily timeline of news, markets, world stories, short lessons and poems. Live at https://sutras.singh-shubhamm73.workers.dev/ (repository Shubhamm73/sutras; https://shubhamm73.github.io/sutras/ until 21 Dec). Called Daily reels until 15 Dec 2026; the Drive inbox, the day file names and the saved-data keys keep the old name on purpose.

A full-screen, swipeable daily feed of world news, markets, world affairs, lessons and poems.

- Open `index.html` (or the GitHub Pages link). It works on phone, tablet and laptop.
- Swipe or scroll up and down to move between cards; swipe sideways, use the arrow buttons or the left and right keys for the detail frames.
- Each day's feed lives in `data/day-YYYY-MM-DD.json`. `data/latest.json` is today's, and `data/index.json` lists every day for the archive.
- A daily schedule adds the new day's file each morning at 6:40 AM IST.

## Editing the app

The app's code lives in `src/` (`head.html`, `css/`, `js/`, `body.html`, `tail.html`, joined in file-name order).
After any change run `node tools/build.mjs` to rebuild `index.html`, and commit both. `node tools/build.mjs --check` fails if `index.html` is out of date.
The open work is in `CHECKLIST.md`.
