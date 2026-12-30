create table public.family_spaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 80),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);

create table public.family_memberships (
  family_id uuid not null references public.family_spaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  created_at timestamptz not null default now(),
  primary key (family_id, user_id),
  unique (user_id)
);

create table public.family_profiles (
  family_id uuid not null,
  user_id uuid not null,
  display_name text not null check (char_length(trim(display_name)) between 1 and 80),
  relationship text not null default 'Family member',
  personality text not null default 'Friendly',
  ambition text not null default '',
  hobbies text[] not null default '{}',
  photo_url text,
  updated_at timestamptz not null default now(),
  primary key (family_id, user_id),
  foreign key (family_id, user_id)
    references public.family_memberships(family_id, user_id) on delete cascade
);

create table public.family_waves (
  family_id uuid not null,
  from_user uuid not null,
  to_user uuid not null,
  created_at timestamptz not null default now(),
  primary key (family_id, from_user, to_user),
  check (from_user <> to_user),
  foreign key (family_id, from_user)
    references public.family_memberships(family_id, user_id) on delete cascade,
  foreign key (family_id, to_user)
    references public.family_memberships(family_id, user_id) on delete cascade
);

create or replace function public.is_family_member(target_family_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.family_memberships as membership
    where membership.family_id = target_family_id
      and membership.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_family_member(uuid) from public;
grant execute on function public.is_family_member(uuid) to authenticated;

create or replace function public.add_family_profile_for_member()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  fallback_name text;
begin
  select coalesce(
    nullif(trim(user_record.raw_user_meta_data ->> 'full_name'), ''),
    split_part(user_record.email, '@', 1),
    'Family member'
  )
  into fallback_name
  from auth.users as user_record
  where user_record.id = new.user_id;

  insert into public.family_profiles (family_id, user_id, display_name)
  values (new.family_id, new.user_id, fallback_name);

  return new;
end;
$$;

revoke all on function public.add_family_profile_for_member() from public;

create trigger family_membership_create_profile
after insert on public.family_memberships
for each row execute function public.add_family_profile_for_member();

create or replace function public.create_family(family_name text, member_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_family_id uuid;
  current_user_id uuid := (select auth.uid());
begin
  if current_user_id is null then
    raise exception 'Authentication is required to create a family.';
  end if;

  if char_length(trim(family_name)) not between 2 and 80 then
    raise exception 'Family name must be between 2 and 80 characters.';
  end if;

  if char_length(trim(member_name)) not between 1 and 80 then
    raise exception 'Your name must be between 1 and 80 characters.';
  end if;

  insert into public.family_spaces (name, created_by)
  values (trim(family_name), current_user_id)
  returning id into new_family_id;

  insert into public.family_memberships (family_id, user_id, role)
  values (new_family_id, current_user_id, 'owner');

  update public.family_profiles
  set display_name = trim(member_name)
  where family_id = new_family_id and user_id = current_user_id;

  return new_family_id;
end;
$$;

revoke all on function public.create_family(text, text) from public;
grant execute on function public.create_family(text, text) to authenticated;

alter table public.family_spaces enable row level security;
alter table public.family_memberships enable row level security;
alter table public.family_profiles enable row level security;
alter table public.family_waves enable row level security;

create policy "Members can view their family spaces"
on public.family_spaces for select to authenticated
using (public.is_family_member(id));

create policy "Users can view their own membership and family members"
on public.family_memberships for select to authenticated
using (user_id = (select auth.uid()) or public.is_family_member(family_id));

create policy "Family members can view profiles"
on public.family_profiles for select to authenticated
using (public.is_family_member(family_id));

create policy "Members can create their own profile"
on public.family_profiles for insert to authenticated
with check (user_id = (select auth.uid()) and public.is_family_member(family_id));

create policy "Members can update their own profile"
on public.family_profiles for update to authenticated
using (user_id = (select auth.uid()) and public.is_family_member(family_id))
with check (user_id = (select auth.uid()) and public.is_family_member(family_id));

create policy "Family members can view waves"
on public.family_waves for select to authenticated
using (public.is_family_member(family_id));

create policy "Members can wave to relatives"
on public.family_waves for insert to authenticated
with check (
  from_user = (select auth.uid())
  and to_user <> (select auth.uid())
  and public.is_family_member(family_id)
);

create policy "Members can remove their own waves"
on public.family_waves for delete to authenticated
using (from_user = (select auth.uid()) and public.is_family_member(family_id));

grant select on public.family_spaces to authenticated;
grant select on public.family_memberships to authenticated;
grant select, insert, update on public.family_profiles to authenticated;
grant select, insert, delete on public.family_waves to authenticated;
