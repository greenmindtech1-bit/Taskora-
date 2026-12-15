-- Taskora schema + Row Level Security. Run in Supabase → SQL Editor.

create table if not exists public.lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 100),
  created_at timestamptz not null default now()
);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 300),
  is_completed boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists lists_user_id_idx on public.lists(user_id);
create index if not exists items_list_id_idx on public.items(list_id);

alter table public.lists enable row level security;
alter table public.items enable row level security;

revoke all on public.lists, public.items from anon;

-- LISTS: a user can only touch rows they own
create policy "lists_select_own" on public.lists for select to authenticated
  using (user_id = (select auth.uid()));
create policy "lists_insert_own" on public.lists for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "lists_update_own" on public.lists for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "lists_delete_own" on public.lists for delete to authenticated
  using (user_id = (select auth.uid()));

-- ITEMS: allowed only when the parent list belongs to the user
create policy "items_select_own" on public.items for select to authenticated
  using (exists (select 1 from public.lists l where l.id = items.list_id and l.user_id = (select auth.uid())));
create policy "items_insert_own" on public.items for insert to authenticated
  with check (exists (select 1 from public.lists l where l.id = items.list_id and l.user_id = (select auth.uid())));
create policy "items_update_own" on public.items for update to authenticated
  using (exists (select 1 from public.lists l where l.id = items.list_id and l.user_id = (select auth.uid())))
  with check (exists (select 1 from public.lists l where l.id = items.list_id and l.user_id = (select auth.uid())));
create policy "items_delete_own" on public.items for delete to authenticated
  using (exists (select 1 from public.lists l where l.id = items.list_id and l.user_id = (select auth.uid())));

-- Table privileges for the API role (RLS above still limits rows to their owner)
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.lists, public.items to authenticated;
notify pgrst, 'reload schema';
