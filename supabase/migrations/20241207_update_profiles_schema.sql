-- 1. Add missing columns to match the new Dashboard requirements
alter table public.profiles
add column if not exists username text unique,
add column if not exists website text,
add column if not exists biography text,
add column if not exists occupation text,
add column if not exists specialization text,
add column if not exists experience_level text check (experience_level in ('beginner', 'intermediate', 'advanced')),
add column if not exists updated_at timestamp with time zone default now();

-- 2. Ensure Row Level Security is enabled
alter table public.profiles enable row level security;

-- 3. Update Policies (Drop existing ones to avoid conflicts, then re-create)
drop policy if exists "Public profiles are viewable by everyone." on profiles;
create policy "Public profiles are viewable by everyone."
  on profiles for select
  using ( true );

drop policy if exists "Users can insert their own profile." on profiles;
create policy "Users can insert their own profile."
  on profiles for insert
  with check ( auth.uid() = id );

drop policy if exists "Users can update own profile." on profiles;
create policy "Users can update own profile."
  on profiles for update
  using ( auth.uid() = id );

-- 4. Update the User Creation Trigger
-- This ensures that when a new user signs up, we populate the correct fields (including email since your table has it).
create or replace function public.handle_new_user() 
returns trigger as $$
begin
  insert into public.profiles (id, full_name, avatar_url, email)
  values (
    new.id, 
    new.raw_user_meta_data->>'full_name', 
    new.raw_user_meta_data->>'avatar_url',
    new.email
  );
  return new;
end;
$$ language plpgsql security definer;

-- Re-attach the trigger
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 5. Storage Setup (Idempotent)
-- Create 'avatars' bucket if it doesn't exist
insert into storage.buckets (id, name)
select 'avatars', 'avatars'
where not exists (
    select 1 from storage.buckets where id = 'avatars'
);

-- Reset storage policies to ensure they are correct
drop policy if exists "Avatar images are publicly accessible." on storage.objects;
create policy "Avatar images are publicly accessible."
  on storage.objects for select
  using ( bucket_id = 'avatars' );

drop policy if exists "Anyone can upload an avatar." on storage.objects;
create policy "Anyone can upload an avatar."
  on storage.objects for insert
  with check ( bucket_id = 'avatars' );
