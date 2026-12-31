-- Run this in Supabase: SQL Editor > New query > Run.
create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  headline text not null,
  body text not null,
  image_url text,
  published_at timestamptz not null default now()
);

alter table public.stories enable row level security;

-- Anyone can read published stories.
drop policy if exists "Public can read stories" on public.stories;
create policy "Public can read stories" on public.stories
for select using (true);

-- Only signed-in dashboard users can create, edit or delete.
drop policy if exists "Admins can insert stories" on public.stories;
create policy "Admins can insert stories" on public.stories
for insert to authenticated with check (true);

drop policy if exists "Admins can update stories" on public.stories;
create policy "Admins can update stories" on public.stories
for update to authenticated using (true) with check (true);

drop policy if exists "Admins can delete stories" on public.stories;
create policy "Admins can delete stories" on public.stories
for delete to authenticated using (true);

-- Create a public image bucket for article photos.
insert into storage.buckets (id, name, public)
values ('story-photos', 'story-photos', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can view story photos" on storage.objects;
create policy "Public can view story photos" on storage.objects
for select using (bucket_id = 'story-photos');

drop policy if exists "Admins can upload story photos" on storage.objects;
create policy "Admins can upload story photos" on storage.objects
for insert to authenticated with check (bucket_id = 'story-photos');

drop policy if exists "Admins can update story photos" on storage.objects;
create policy "Admins can update story photos" on storage.objects
for update to authenticated using (bucket_id = 'story-photos') with check (bucket_id = 'story-photos');

drop policy if exists "Admins can delete story photos" on storage.objects;
create policy "Admins can delete story photos" on storage.objects
for delete to authenticated using (bucket_id = 'story-photos');
