-- 1. Skills (The Atoms)
create table if not exists skills (
  id uuid default gen_random_uuid() primary key,
  slug text unique not null, -- e.g. "react-hooks", "js-syntax"
  name text not null,
  description text,
  category text, -- e.g. "language", "framework", "tool"
  created_at timestamp with time zone default now()
);

-- 2. Occupations (The Goals)
create table if not exists occupations (
  id uuid default gen_random_uuid() primary key,
  slug text unique not null, -- e.g. "frontend-developer"
  name text not null,
  description text,
  created_at timestamp with time zone default now()
);

-- 3. Skill Relationships (The Edges / Master Graph)
create table if not exists skill_relationships (
  id uuid default gen_random_uuid() primary key,
  prerequisite_skill_id uuid references skills(id) on delete cascade not null,
  target_skill_id uuid references skills(id) on delete cascade not null,
  type text default 'hard', -- 'hard' (strict dependency), 'soft' (recommended)
  created_at timestamp with time zone default now(),
  
  -- Prevent duplicate edges and self-loops
  constraint skill_relationships_unique unique (prerequisite_skill_id, target_skill_id),
  constraint skill_relationships_no_self_loop check (prerequisite_skill_id != target_skill_id)
);

-- 4. User Skill Progress (Personalized State)
create table if not exists user_skill_progress (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  skill_id uuid references skills(id) on delete cascade not null,
  status text check (status in ('locked', 'unlocked', 'in-progress', 'completed')) default 'locked',
  verified boolean default false,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  
  -- Prevent duplicate progress records
  unique(user_id, skill_id)
);

-- 5. Occupation Requirements (Linking Occupations to Skills - The "Target" Nodes)
-- This defines what skills are "Goals" for an occupation. 
-- The graph traversal will start here and go backwards.
create table if not exists occupation_skills (
  id uuid default gen_random_uuid() primary key,
  occupation_id uuid references occupations(id) on delete cascade not null,
  skill_id uuid references skills(id) on delete cascade not null,
  is_primary boolean default true, -- Is this a main goal or a nice-to-have?
  created_at timestamp with time zone default now(),
  
  unique(occupation_id, skill_id)
);


-- RLS Policies

-- Skills: Public read, Admin write (assuming admin role or similar, for now open read)
alter table skills enable row level security;
create policy "Skills are viewable by everyone" on skills for select using (true);

-- Occupations: Public read
alter table occupations enable row level security;
create policy "Occupations are viewable by everyone" on occupations for select using (true);

-- Relationships: Public read
alter table skill_relationships enable row level security;
create policy "Skill relationships are viewable by everyone" on skill_relationships for select using (true);

-- Occupation Skills: Public read
alter table occupation_skills enable row level security;
create policy "Occupation skills are viewable by everyone" on occupation_skills for select using (true);

-- User Progress: Private
alter table user_skill_progress enable row level security;

create policy "Users can view own progress"
  on user_skill_progress for select
  using ( auth.uid() = user_id );

create policy "Users can insert own progress"
  on user_skill_progress for insert
  with check ( auth.uid() = user_id );

create policy "Users can update own progress"
  on user_skill_progress for update
  using ( auth.uid() = user_id );

create policy "Users can delete own progress"
  on user_skill_progress for delete
  using ( auth.uid() = user_id );
