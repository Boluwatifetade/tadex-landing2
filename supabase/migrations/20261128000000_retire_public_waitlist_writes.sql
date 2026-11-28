-- Retire public writes while retaining historical submissions.
drop policy if exists "Allow anonymous inserts to waitlist" on public.waitlist;
drop policy if exists "Allow anonymous inserts to plan_waitlist" on public.plan_waitlist;
