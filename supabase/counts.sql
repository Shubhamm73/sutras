-- Sutras counts with no names (DATA-SPEC 3.22, items 9 and 14 of the 21 Dec newcomer review).
-- Run once in the Supabase SQL editor of the project in ACC_CFG (docs/ACCOUNTS.md, "Counts with no names").
-- Safe to run again. Until it is run, the app sees "not found", waits a day and shows nothing; nothing breaks.
--
-- What is kept: per day, per card, per event, one number. No user, no device id, no IP address, no time of day.
--   events: open, new1..new3 (a new reader's day), welcome, tour, r3, r6, r9, all (posts read today), end (reached the
--   end card), t3 (shared Today in 3), install, challenge, g0, g1, g2 (the answer picked on a guess).
-- Who can do what: anyone with the app can add one to a count and read the counts of one card. Nobody can read or
-- change the table directly, list other cards' counts or delete anything.

create table if not exists public.sutras_tally (
  day  date   not null,
  card text   not null check (char_length(card) between 1 and 120),
  ev   text   not null check (ev ~ '^(open|new[1-3]|welcome|tour|r3|r6|r9|all|end|t3|install|challenge|g[0-2])$'),
  n    bigint not null default 0,
  primary key (day, card, ev)
);

alter table public.sutras_tally enable row level security;
revoke all on public.sutras_tally from anon, authenticated;

-- add one; the day must be within two days of today, so old days cannot be filled in later
create or replace function public.sutras_bump(p_day date, p_card text, p_ev text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_day is null or abs(p_day - current_date) > 2 then return; end if;
  if p_card is null or char_length(p_card) not between 1 and 120 then return; end if;
  if p_ev is null or p_ev !~ '^(open|new[1-3]|welcome|tour|r3|r6|r9|all|end|t3|install|challenge|g[0-2])$' then return; end if;
  insert into public.sutras_tally as t (day, card, ev, n) values (p_day, p_card, p_ev, 1)
  on conflict (day, card, ev) do update set n = t.n + 1;
end;
$$;

-- the counts of one card, all days together (how readers answered a guess)
create or replace function public.sutras_tally_get(p_card text)
returns table (ev text, n bigint)
language sql
stable
security definer
set search_path = public
as $$
  select ev, sum(n)::bigint from public.sutras_tally where card = p_card group by ev;
$$;

revoke all on function public.sutras_bump(date, text, text) from public;
revoke all on function public.sutras_tally_get(text) from public;
grant execute on function public.sutras_bump(date, text, text) to anon, authenticated;
grant execute on function public.sutras_tally_get(text) to anon, authenticated;

-- For the owner, in the SQL editor only (never from the app): how far readers got each day
--   select day, ev, n from public.sutras_tally where card in ('app', 'day') order by day desc, ev;
