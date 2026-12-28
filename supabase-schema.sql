-- Run this in your Supabase SQL Editor to enable Folio Cloud Sync
create table if not exists public.folio_notebooks (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.folio_notebooks enable row level security;

create policy "Users can read their own notebook"
  on public.folio_notebooks
  for select
  using (auth.uid() = user_id);

create policy "Users can insert their own notebook"
  on public.folio_notebooks
  for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own notebook"
  on public.folio_notebooks
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
