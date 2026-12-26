# Accounts: setting up sign-in and sync

Sutras works fully signed out. Sign-in only lets one person's reading follow them across their devices
(DATA-SPEC 3.8). It uses one Supabase project and one Google sign-in client, set up once by the owner; everyone
else only taps "Sign in with Google" under You. Nothing here needs an AI provider's account (AGENTS.md 4a).

What is public and what is not
- The Supabase project address and its publishable key sit in src/js/24yf-accounts.js (ACC_CFG). Both are public by
  design: the row rules in supabase/schema.sql let each signed-in person read and write only their own row.
- The Google client secret goes only into Supabase's Google provider page. The Supabase secret and service_role keys
  are never used by the app and never go in a file, a commit or a chat.

Setting it up from nothing (about 20 minutes)
1. Supabase (supabase.com, free plan): New project, any name and region. From Project Settings, API Keys, copy the
   Project URL and the publishable key into ACC_CFG in src/js/24yf-accounts.js, then node tools/build.mjs.
2. Google Cloud (console.cloud.google.com): a new project. Google Auth Platform (OAuth consent screen): Get started,
   app name Sutras, support and contact email, audience External, Create; then under Audience, Publish app (Sutras
   asks only for name and email, so no review is needed). Under Clients, Create client: Web application,
   Authorized JavaScript origins https://sutras.singh-shubhamm73.workers.dev, Authorized redirect URIs
   https://PROJECT.supabase.co/auth/v1/callback (PROJECT from the Project URL).
3. Supabase, Authentication, Sign In / Providers, Google: turn it on, paste the Client ID and Client secret, Save.
   Authentication, URL Configuration: Site URL https://sutras.singh-shubhamm73.workers.dev/, and add the redirect URL
   https://sutras.singh-shubhamm73.workers.dev/** (the address since 21 Dec; DATA-SPEC 3.24).
4. Supabase, SQL Editor: run supabase/schema.sql (safe to run again).
5. Open the app, You, Sign in with Google. You should come back signed in with "Last synced" under the box.

In the Android app
Google doesn't allow its sign-in inside an app's own page, so the app opens it in a browser tab over itself. The way back carries only a
one-time code (PKCE: acSignInApp and acBackApp in src/js/50-accounts.js), never a token, and is worth nothing without the secret the app
kept. It lands on /signed-in, which Android gives straight to the app (.well-known/assetlinks.json); if the phone doesn't, that page
shows "Open Sutras". The redirect URL in step 3 already covers it. The website's own sign-in is as it was.

If sign-in stops working
- "redirect_uri_mismatch" from Google: the redirect URI in step 2 does not match the Supabase project exactly.
- Back in the app with "Sign-in did not finish": the redirect URL in step 3 is missing, or Google is off in Supabase.
- Only some people can sign in: the Google app is still in Testing; Publish app (step 2).
- Sync says it can't reach your account: the table or its rules are missing; run step 4 again.
Signed-out reading is never affected: the app keeps everything on the device first and syncs on top.

Counts with no names (from 21 Dec 2026; DATA-SPEC 3.22)
The app counts, per day, a few events with no name, account or device number: opens, how many of the day's posts
were read, the end card reached, shares of Today in 3 and challenges, and the answer letter picked on a guess. They
show "62% of readers got this right" under a guess once 10 readers have answered, and tell the owner where new
readers stop. Setting it up is one step, on the same Supabase project as sign-in:
6. Supabase, SQL Editor: run supabase/counts.sql (safe to run again). Nothing else changes: the app finds the two
   functions by itself within a day.
Until step 6 is done the app gets "not found", waits a day before asking again, and shows no counts. To read the
counts: the last query at the bottom of supabase/counts.sql, in the SQL Editor. To stop them: drop the two functions
(drop function public.sutras_bump(date, text, text); drop function public.sutras_tally_get(text);).
