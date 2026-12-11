-- Run once on the Supabase project used by this microsite.
begin;

create table public.christmas_editors (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.christmas_editors enable row level security;
revoke all on public.christmas_editors from public, anon, authenticated;

create function public.is_christmas_editor()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.christmas_editors where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_christmas_editor() from public, anon, authenticated;
grant execute on function public.is_christmas_editor() to authenticated;

create table public.christmas_content (
  id smallint primary key check (id = 1),
  version integer not null default 0 check (version >= 0),
  copy jsonb not null default '{}' check (jsonb_typeof(copy) = 'object' and octet_length(copy::text) <= 300000),
  images jsonb not null default '{}' check (jsonb_typeof(images) = 'object' and octet_length(images::text) <= 20000)
);

insert into public.christmas_content (id) values (1);
alter table public.christmas_content enable row level security;
revoke all on public.christmas_content from public, anon, authenticated;
grant select on public.christmas_content to anon, authenticated;
grant update (version, copy, images) on public.christmas_content to authenticated;

create policy christmas_content_read on public.christmas_content
  for select to anon, authenticated using (id = 1);

create policy christmas_content_write on public.christmas_content
  for update to authenticated
  using (id = 1 and (select public.is_christmas_editor()))
  with check (id = 1 and (select public.is_christmas_editor()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('christmas-media', 'christmas-media', true, 3000000, array['image/jpeg', 'image/png', 'image/webp']);

create policy christmas_editor_upload on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'christmas-media'
    and name ~ '^[0-9a-f-]{36}\.(jpg|png|webp)$'
    and (select public.is_christmas_editor())
  );

commit;
