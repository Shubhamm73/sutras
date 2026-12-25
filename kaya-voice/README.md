# Kaya voice (work branch only)
Recording of the voice lines for Kaya, Shubham's gym app, with the Gemini key this repository already has (his yes, 25 Dec, up to $2 in total).
This branch is never merged into Sutras and changes nothing of Sutras' app, briefing or schedules. The audio is encrypted (pub.pem) because the repository is public.
- job.json: what to record. Pushing a change to it starts .github/workflows/kaya-voice.yml.
- ledger.json: running cost from the usage Gemini reports; run.py stops before cap_usd.
- out/: check reports (plain) and the encrypted takes.
