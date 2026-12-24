-- Deny spending until an operator configures a budget.
create table if not exists public.translation_budget (
  singleton boolean primary key default true check(singleton),
  day date not null default current_date,
  used integer not null default 0,
  daily_limit integer not null default 0 check(daily_limit>=0)
);
alter table public.translation_budget enable row level security;
revoke all on public.translation_budget from anon, authenticated;
insert into public.translation_budget(singleton) values(true) on conflict do nothing;
create or replace function public.reserve_translation() returns boolean
language plpgsql security invoker set search_path = '' as $$
begin
  update public.translation_budget
    set used=case when day=current_date then used+1 else 1 end, day=current_date
    where daily_limit>0 and (day<>current_date or used<daily_limit);
  return found;
end;
$$;
revoke all on function public.reserve_translation() from public, anon, authenticated;
grant execute on function public.reserve_translation() to service_role;
grant select,update on public.translation_budget to service_role;
