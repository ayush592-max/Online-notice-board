-- Run in Supabase SQL Editor as project owner.
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists public.notices (
  notice_id bigint generated always as identity primary key,
  title text not null check (length(trim(title)) between 1 and 160),
  description text not null check (length(trim(description)) > 0),
  category text not null check (category in ('Examination','Events','Placement','Academic','Holidays','General')),
  publish_date date not null,
  expiry_date date not null check (expiry_date >= publish_date),
  created_by uuid not null references auth.users(id),
  status text not null default 'draft' check (status in ('draft','published'))
);
alter table public.admins enable row level security;
alter table public.notices enable row level security;
create or replace function public.is_notice_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke all on function public.is_notice_admin() from public;
grant execute on function public.is_notice_admin() to anon, authenticated;
revoke all on public.admins from anon, authenticated;
grant select on public.admins to authenticated;
revoke all on public.notices from anon, authenticated;
grant select on public.notices to anon, authenticated;
grant insert, update, delete on public.notices to authenticated;
grant usage, select on sequence public.notices_notice_id_seq to authenticated;
drop policy if exists admin_self on public.admins;
create policy admin_self on public.admins for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists public_visible on public.notices;
create policy public_visible on public.notices for select to anon, authenticated
using (status = 'published' and publish_date <= current_date and expiry_date >= current_date);
drop policy if exists admin_manage on public.notices;
create policy admin_manage on public.notices for all to authenticated
using ((select public.is_notice_admin()))
with check ((select public.is_notice_admin()));
