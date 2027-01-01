begin;
create table public.studies(owner uuid primary key references auth.users(id) on delete cascade, payload jsonb not null, revision bigint not null check(revision>0));
alter table public.studies enable row level security;
revoke all on public.studies from anon, authenticated;
grant select,insert,update on public.studies to authenticated;
create policy own_study on public.studies for all to authenticated using ((select auth.uid())=owner) with check ((select auth.uid())=owner);
commit;