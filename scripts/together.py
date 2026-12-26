#!/usr/bin/env python3
"""The day and its voice go live together (Shubham, 26 Dec 2026: "all the things should go live together. It should not hold for too much longer").

Usage: python3 scripts/together.py DATE          run by .github/workflows/import-day.yml when the day is on main and not yet on the site

It starts "Make the spoken briefing" and waits until the recording is on main. It stops waiting, and the day goes live without the recording, when
- this day gets no recording: it is recorded already, it is not today, or something in it holds the recording back (make_briefing.py, held);
- the briefing's run ended and brought none, or never started;
- LIMIT minutes have passed. The recording then joins the day by itself as soon as it is done (briefing.yml puts it on the site).
Whatever goes wrong in here, the day goes live: this script never fails."""
import json, os, subprocess, sys, time
from datetime import datetime, timedelta, timezone

LIMIT = 20    # minutes. An ordinary morning's recording takes about 12 (rehearsed 26 December 2026)
START = 4     # minutes in which the briefing's run must have shown itself
LOOK = 15     # seconds between two looks
REF = os.environ.get('SUTRAS_REF', 'main')   # a rehearsal: another branch, and no key
MORE = ['-f', 'nokey=yes'] if REF != 'main' else []


def sh(*a):
    return subprocess.run(a, capture_output=True, text=True, timeout=60, check=True).stdout.strip()


def there(ds):
    """is the recording on main?"""
    sh('git', 'fetch', '-q', '--depth=1', 'origin', REF)
    return bool(sh('git', 'ls-tree', 'FETCH_HEAD', f'data/audio/brief-{ds}.json'))


def start(ds):
    sh('gh', 'workflow', 'run', 'briefing.yml', '--ref', REF, '-f', f'date={ds}', *MORE)


def run_of(since):
    """(status, conclusion) of the briefing's run that was started after `since`; None when there is none yet"""
    x = json.loads(sh('gh', 'api', f'repos/{os.environ["GITHUB_REPOSITORY"]}/actions/workflows/briefing.yml/runs?event=workflow_dispatch&branch={REF}&per_page=5'))['workflow_runs']
    x = [r for r in x if r['created_at'] >= since]
    return (x[-1]['status'], x[-1]['conclusion']) if x else None


def wait(ds, held, limit=LIMIT):
    """why the waiting ended, in words for the run's page"""
    if held:
        return f'live without waiting: {held[0]}'
    t0, since = time.time(), (datetime.now(timezone.utc) - timedelta(seconds=30)).strftime('%Y-%m-%dT%H:%M:%SZ')
    start(ds)
    slips = 0
    while time.time() - t0 < 60 * limit:
        time.sleep(LOOK)
        gone = (time.time() - t0) / 60
        try:
            r = run_of(since)   # first the run, then main: a recording is on main before its run ends
            if there(ds):
                return f'live with its recording, after {gone:.0f} minutes'
            slips = 0
        except Exception as e:   # GitHub's own hiccup: look again
            slips += 1
            if slips > 7:
                return f'live without its recording: GitHub does not answer ({str(e)[:120]})'
            continue
        if r and r[0] == 'completed':
            return f'live without its recording: the briefing ended ({r[1]}) and brought none'
        if not r and gone > START:
            return 'live without its recording: the briefing never started'
    return f'live without its recording: it was not ready after {limit:g} minutes, and joins the day when it is done'


def main(argv):
    ds = argv[0]
    try:
        import day3
        import make_briefing
        held = make_briefing.held(ds)
        if not held and ds != str(datetime.now(day3.IST).date()):
            held = [f'{ds} is not today']
        why = wait(ds, held, float(os.environ.get('SUTRAS_LIMIT', LIMIT)))
    except Exception as e:
        why = f'live without waiting for its recording: {type(e).__name__}: {str(e)[:200]}'
    line = f'{ds} goes {why}'
    print(('::notice title=The day and its voice::' if os.environ.get('GITHUB_ACTIONS') else '') + line, flush=True)
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a') as f:
            f.write(line + '\n')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
