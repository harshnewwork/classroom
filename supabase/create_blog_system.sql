-- Blog CMS schema. Run in Supabase SQL Editor after the existing schema.sql
-- (the project already provides public.is_admin() and public.admins).

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text,
  content text not null,
  cover_image_url text,
  cover_image_alt text,
  category text,
  tags text[] not null default '{}',
  meta_title text,
  meta_description text,
  focus_keyword text,
  keywords text[] not null default '{}',
  author_name text not null default 'Mentors Studio Team',
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists blog_posts_status_published_at_idx
  on public.blog_posts (status, published_at desc);

alter table public.blog_posts enable row level security;

drop policy if exists "Public can read published posts" on public.blog_posts;
create policy "Public can read published posts"
  on public.blog_posts for select to anon, authenticated
  using (status = 'published');

drop policy if exists "Admins can manage blog posts" on public.blog_posts;
create policy "Admins can manage blog posts"
  on public.blog_posts for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

grant select on public.blog_posts to anon, authenticated;
grant insert, update, delete on public.blog_posts to authenticated;

create or replace function public.set_blog_post_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists blog_posts_set_updated_at on public.blog_posts;
create trigger blog_posts_set_updated_at
  before update on public.blog_posts
  for each row execute function public.set_blog_post_updated_at();

-- Public URLs are readable without Storage SELECT/list access. Upload, replace,
-- and delete remain restricted to users in the existing admins table.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('blog-images', 'blog-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Blog image admins can upload" on storage.objects;
create policy "Blog image admins can upload"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'blog-images' and (select public.is_admin()));

drop policy if exists "Blog image admins can update" on storage.objects;
create policy "Blog image admins can update"
  on storage.objects for update to authenticated
  using (bucket_id = 'blog-images' and (select public.is_admin()))
  with check (bucket_id = 'blog-images' and (select public.is_admin()));

drop policy if exists "Blog image admins can delete" on storage.objects;
create policy "Blog image admins can delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'blog-images' and (select public.is_admin()));

notify pgrst, 'reload schema';
