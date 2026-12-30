-- Syncsis tables. Run this once in the Supabase SQL editor.
--
-- Three things keep each person's data private:
--   1. every row has a user_id, filled in from the signed-in user
--   2. row level security (RLS) hides every row that is not yours
--   3. the grants at the end only let signed-in people in at all

create extension if not exists btree_gist with schema extensions;

create table public.notes (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null check (length(title) <= 200),
  body text not null check (length(body) between 1 and 20000),
  updated_at timestamptz not null default now()
);

create table public.journal (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  date date not null,
  body text not null check (length(body) between 1 and 20000)
);

create table public.reminders (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null check (length(title) between 1 and 200),
  date date not null,
  -- "08:30" on the person's own clock, so it is text and has no time zone
  time text not null check (time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  repeat text not null check (repeat in ('once', 'daily')),
  unique (id, user_id)
);

-- One row for each day a reminder was ticked off.
create table public.reminder_done (
  reminder_id bigint not null,
  user_id uuid not null default auth.uid(),
  date date not null,
  primary key (reminder_id, date),
  -- both columns together, so you can only tick off your own reminder
  foreign key (reminder_id, user_id) references public.reminders (id, user_id) on delete cascade
);

-- One check-in a day. 3 is always the good end of the scale, 1 is the hard end.
create table public.checkins (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  date date not null,
  head smallint check (head between 1 and 3),
  energy smallint check (energy between 1 and 3),
  mood smallint check (mood between 1 and 3),
  sleep smallint check (sleep between 1 and 3),
  body text[] not null default '{}' check (cardinality(body) <= 20),
  primary key (user_id, date)
);

create table public.periods (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  start_date date not null,
  end_date date,
  constraint periods_end_after_start check (end_date >= start_date),
  constraint periods_no_overlap exclude using gist (user_id with =, daterange(start_date, end_date, '[]') with &&)
);

create index on public.notes (user_id);
create index on public.journal (user_id);
create index on public.reminders (user_id);
create index on public.reminder_done (user_id);

alter table public.notes enable row level security;
alter table public.journal enable row level security;
alter table public.reminders enable row level security;
alter table public.reminder_done enable row level security;
alter table public.checkins enable row level security;
alter table public.periods enable row level security;

create policy "own rows only" on public.notes for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own rows only" on public.journal for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own rows only" on public.reminders for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own rows only" on public.reminder_done for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own rows only" on public.checkins for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own rows only" on public.periods for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.notes, public.journal, public.reminders, public.reminder_done, public.checkins, public.periods from anon;
grant select, insert, update, delete
  on public.notes, public.journal, public.reminders, public.reminder_done, public.checkins, public.periods
  to authenticated;
