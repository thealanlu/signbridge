create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 saved text[] not null default '{}' check(cardinality(saved)<=1000),
 reviewed int[] not null default '{}' check(cardinality(reviewed)<=1000)
);
alter table public.profiles enable row level security;
revoke all on public.profiles from anon,authenticated;
grant select,insert,update on public.profiles to authenticated;
create policy self_only on public.profiles for all to authenticated
using ((select auth.uid())=id) with check ((select auth.uid())=id);

create table public.corrections (
 id uuid primary key default gen_random_uuid(),
 phrase text not null check(length(phrase) between 1 and 500),
 note text not null check(length(note) between 1 and 1500),
 created_at timestamptz not null default now()
);
alter table public.corrections enable row level security;
revoke all on public.corrections from anon,authenticated;
grant insert (phrase,note) on public.corrections to anon,authenticated;
create policy report on public.corrections for insert to anon,authenticated with check (true);
