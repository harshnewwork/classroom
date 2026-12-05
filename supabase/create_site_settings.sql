-- Run this once in Supabase SQL Editor if public.site_settings is missing.
-- Offer writes remain restricted to users accepted by public.is_admin().

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by text
);

alter table public.site_settings enable row level security;

grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;

drop policy if exists "Allow public read access to site_settings" on public.site_settings;
create policy "Allow public read access to site_settings"
  on public.site_settings for select
  using (true);

drop policy if exists "Allow admins to manage site_settings" on public.site_settings;
create policy "Allow admins to manage site_settings"
  on public.site_settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

insert into public.site_settings (key, value, updated_by)
values ('early_bird_offer', '{"enabled": true, "preview": false}'::jsonb, 'system')
on conflict (key) do nothing;

notify pgrst, 'reload schema';
