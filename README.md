# Sutras

One thread a day: six short lessons in six subjects, each answering the question the last one left, and a few posts from today. Live at https://sutras.singh-shubhamm73.workers.dev/ (repository Shubhamm73/sutras; https://shubhamm73.github.io/sutras/ until 21 Dec). Called Daily reels until 15 Dec 2026; the Drive inbox, the day file names and the saved-data keys keep the old name on purpose.

- It works on phone, tablet and laptop, and as an Android app (docs/ANDROID.md).
- Each day's feed lives in `data/day-YYYY-MM-DD.json`. `data/latest.json` is today's, and `data/index.json` lists every day for the archive.
- A daily schedule adds the new day's file each morning at 6:40 AM IST.

## Editing the app

The app's code lives in `src/` (`head.html`, `css/`, `js/`, `body.html`, `tail.html`, joined in file-name order).
After any change run `node tools/build.mjs` to rebuild `index.html`, and commit both. `node tools/build.mjs --check` fails if `index.html` is out of date.
The open work is in `CHECKLIST.md`.
