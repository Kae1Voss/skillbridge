-- 1. Fix Duplicates & Add Constraint
-- First, we need to remove existing duplicates to allow adding the constraint.
-- We keep the most recent one (by created_at, assuming you have that, or just an arbitrary one).
delete from skill_maps a using skill_maps b
where a.id < b.id and a.canonical_slug = b.canonical_slug;

-- Now add the unique constraint
alter table skill_maps 
add constraint skill_maps_canonical_slug_key unique (canonical_slug);

-- 2. Create User Skills Table (Persistent Progress)
create table if not exists user_skills (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  skill_id text not null, -- Matches the ID in the JSON graph
  status text check (status in ('in-progress', 'completed')) not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  
  -- Prevent duplicate entries for same skill per user
  unique(user_id, skill_id)
);

-- Enable RLS for User Skills
alter table user_skills enable row level security;

create policy "Users can view own skills"
  on user_skills for select
  using ( auth.uid() = user_id );

create policy "Users can insert own skills"
  on user_skills for insert
  with check ( auth.uid() = user_id );

create policy "Users can update own skills"
  on user_skills for update
  using ( auth.uid() = user_id );
  
create policy "Users can delete own skills"
  on user_skills for delete
  using ( auth.uid() = user_id );

-- 3. Create Learning Resources Table
create table if not exists learning_resources (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  skill_id text not null,
  title text not null,
  url text not null,
  type text, -- video, article, course
  provider text, -- udemy, youtube, etc.
  created_at timestamp with time zone default now()
);

-- Enable RLS for Learning Resources
alter table learning_resources enable row level security;

create policy "Users can view own resources"
  on learning_resources for select
  using ( auth.uid() = user_id );

create policy "Users can manage own resources"
  on learning_resources for all
  using ( auth.uid() = user_id );
