-- Run this in Supabase SQL Editor.
-- Each record belongs to the signed-in administrator (owner_id).
-- Keep public sign-ups disabled; create the one administrator account manually.

create table if not exists public.family_members (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  relationship text not null default 'Family member',
  created_at timestamptz not null default now()
);

create table if not exists public.medications (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  member_id uuid not null references public.family_members(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  strength text not null default '',
  instructions text not null default '',
  schedule_label text not null default 'As prescribed',
  quantity_remaining integer check (quantity_remaining is null or quantity_remaining >= 0),
  created_at timestamptz not null default now()
);

alter table public.family_members enable row level security;
alter table public.medications enable row level security;

drop policy if exists "Admin manages own family members" on public.family_members;
create policy "Admin manages own family members"
on public.family_members for all
to authenticated
using (owner_id = auth.uid())
with check (owner_id = auth.uid());

drop policy if exists "Admin manages own medications" on public.medications;
create policy "Admin manages own medications"
on public.medications for all
to authenticated
using (
  owner_id = auth.uid()
  and exists (
    select 1 from public.family_members fm
    where fm.id = medications.member_id and fm.owner_id = auth.uid()
  )
)
with check (
  owner_id = auth.uid()
  and exists (
    select 1 from public.family_members fm
    where fm.id = medications.member_id and fm.owner_id = auth.uid()
  )
);

create index if not exists family_members_owner_idx on public.family_members(owner_id);
create index if not exists medications_owner_member_idx on public.medications(owner_id, member_id);
