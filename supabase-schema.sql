-- Run this in your Supabase SQL Editor to enable Folio Cloud Sync
create table if not exists public.folio_notebooks (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.folio_notebooks enable row level security;

grant select, insert, update on public.folio_notebooks to authenticated;

create policy "Users can read their own notebook"
  on public.folio_notebooks
  for select
  to authenticated
  using ( (select auth.uid()) = user_id );

create policy "Users can insert their own notebook"
  on public.folio_notebooks
  for insert
  to authenticated
  with check ( (select auth.uid()) = user_id );

create policy "Users can update their own notebook"
  on public.folio_notebooks
  for update
  to authenticated
  using ( (select auth.uid()) = user_id )
  with check ( (select auth.uid()) = user_id );
