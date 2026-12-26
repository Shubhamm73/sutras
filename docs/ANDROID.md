# The Android app

A thin shell round the same site: package `app.sutras.shell`, Android 9 and later. The site is the app. A change to src/ reaches every phone with the next deploy, with no new version. A new version is needed only when something under android/ changes.

## Push an update
When the owner says "push an update":
1. Fresh main, and a `claude/` branch. Change android/, and look at it on an emulator with Android 14 or 15.
2. `node tools/android.mjs "What's new, in one line"`. The owner's readers see that line, so write it plainly. The command builds on the Mac, signs, raises the build number, and writes downloads/sutras-android.apk and .json. It refuses a number that isn't higher, and any key but the one of the last release.
3. Update from the live version to the new one through the app's own screen, on an emulator (below), with something kept. Check that it is still there.
4. Commit both files with the change, run the checks in AGENTS.md, and push to main on his yes.
5. After the deploy: the live .apk's sha256 is the one in the live .json, and /.well-known/assetlinks.json opens.

Never in GitHub Actions: the key isn't there, and must not be.

## The key
~/Sutras-signing-key on the owner's Mac, outside the repository, with his own copy elsewhere (`SUTRAS_KEY_DIR` names another place). Never print, commit or send it or its password. **Never make a new one**: phones refuse an update signed with another key, and everyone would have to remove the app, and lose what isn't synced.

## Where things live
| file | what |
|---|---|
| MainActivity.kt | the window and the web view, safe edges, the cover until the page is drawn, Back, no internet, other sites in a tab, share and save, the bridge |
| Still.kt | the last picture of the page, shown while Android brings the app back |
| Ear.kt | the briefing, laid out as one list before it starts, so it needs no page and no timer with the screen off. The earphones' button goes on from the same second after the app was closed or the phone restarted, unless Stop was tapped |
| Kept.kt | brings the day before he wakes: from 6:15 in India every 15 minutes until it is there, to noon at the latest. The day, its pictures and the scenes come on any network, the recording only on Wi-Fi |
| Today.kt | the two widgets, wide and small |
| Touch.kt | the fine touches under a tap |
| Daily.kt | the two notifications, with the picture, Listen or Keep |
| Updater.kt, Soft.kt | bring the new file, check it, and put it in: with Android's own question the first time, without it later |
| src/js/05-app.js, 35-app-listen.js, 51-app-weave.js, 52-app-more.js, src/css/80-app.css | the page's side. All of it waits for `APP.on`; in a browser nothing changes |
| signed-in.html, .well-known/assetlinks.json | the way back from Google (docs/ACCOUNTS.md) |

The bridge, `SutrasNative`, answers the site's own https address and no other. Messages are small JSON, `{t:…}`; an older app ignores one it doesn't know, so a page may be newer than the app. Never assume the opposite: test for `NEWAPP` (build 2 and later) or `APP.build` before relying on something new.

New in 1.1: the shell says `depth` (how many layers are open), `back` (start, move, cancel, done: the page follows the finger), `kept`, `day`, `got`, `opened`, `allow`, `soft`; the page says `feel`, `updateOpen`, `pin`, `keptOk`. `go` takes `listen`, `book`, `look`, a date, or a date and a post.

## The update screen
A cloth is woven as the file comes: the part woven is the part that came. The first press of Install brings Android's question. An app that put itself in once may do it again without the question (Android 12 and later): it waits until Sutras has been out of sight for about a minute, and never while the briefing plays. Android decides; where it says no, the question comes as before.

## Links and shortcuts
A sent link (`/s/…`) opens in the app. The plain address with `?p=` stays in the browser on purpose: signing in on the website comes back to that address. A long press on the icon gives Listen, Your book and Explore.

## The widgets' pictures
tools/share_pictures.mjs draws the ordinary side of each post at deploy (data/pic/, dark; for the first post also .w and .l, black and white, where the wall melts, for the widget) and writes into data/today.json which ones there are. A picture that fails is left out and never holds a deploy: the widget and the notification then show only words.

## The two notifications
Made on the phone from data/today.json, which tools/publish.mjs writes at every deploy: the day, when it came, whether the recording is ready, each post's first line and its mood. No server sends anything.
- **Today's edition**, once: from 7 AM to noon in India, when the day is live and can be heard, or 45 minutes after it came. Not if it was already opened. A correction never sends it again.
- **A quick story**, about 1:30 PM and 8 PM, on a day Sutras wasn't opened. Only a post's first line, never its turn, and never a tense or grim post.
- Three a day at most, nothing from 10 PM to 7 AM, a new one takes the place of the old. No internet at the time: it looks again when it returns. Android decides the exact minute.

## What Kaya's forty builds taught
- Android puts bars over the page and tells the web view nothing: the app sends the sizes, `--sat` and `--sab`. Use those in css, never `env()`.
- Never tie the download's thread to its reports. It follows them on a spring, or it jumps.
- Never show the page before it is drawn, nor reload it on return.
- Android 15 gives no sound to an app out of sight unless its "playing" notice already stands. The player library puts that notice up only once there is sound, so Ear.kt puts a plain one up first. Without it the earphones' button after a restart loads the right story and stays silent. Android 14 doesn't show the fault: try it on 15.
- A picture made in a worker dies with it: Android drops the cloth from the screen. Keep the worker until the screen is closed.
- Light and dark change with a short fade in the app: the browser's own view transition can freeze in a web view.
- A page's timers sleep with the screen off. Whatever must go on belongs in the shell.

## Trying it
A release build runs on an emulator without Google Play (`google_apis`), and Chrome's `chrome://inspect` can read its page there. For notifications, `adb root`, then set the clock with `adb shell date`; the log is `adb logcat -s SutrasDaily`. For updates, install the live .apk first, then serve dist/ with the new downloads/ under the site's own name.
