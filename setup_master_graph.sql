-- ==========================================
-- SkillBridge Master Graph & Admin Setup
-- Run this in your Supabase SQL Editor
-- ==========================================

-- 1. Create Core Taxonomy Tables
create table if not exists skills (
  id uuid default gen_random_uuid() primary key,
  slug text unique not null,
  name text not null,
  description text,
  capability text,
  category text,
  atomicity text default 'atomic',
  demo_type text default 'quiz',
  market_score integer default 50,
  provenance jsonb default '{}'::jsonb,
  created_at timestamp with time zone default now()
);

create table if not exists occupations (
  id uuid default gen_random_uuid() primary key,
  slug text unique not null,
  name text not null,
  description text,
  created_at timestamp with time zone default now()
);

create table if not exists skill_relationships (
  id uuid default gen_random_uuid() primary key,
  prerequisite_skill_id uuid references skills(id) on delete cascade not null,
  target_skill_id uuid references skills(id) on delete cascade not null,
  type text default 'hard',
  logic_type text default 'AND',
  rationale text,
  provenance_logic text,
  created_at timestamp with time zone default now(),
  constraint skill_relationships_unique unique (prerequisite_skill_id, target_skill_id)
);

create table if not exists user_skill_progress (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  skill_id uuid references skills(id) on delete cascade not null,
  status text default 'locked',
  verified boolean default false,
  updated_at timestamp with time zone default now(),
  unique(user_id, skill_id)
);

create table if not exists occupation_skills (
  id uuid default gen_random_uuid() primary key,
  occupation_id uuid references occupations(id) on delete cascade not null,
  skill_id uuid references skills(id) on delete cascade not null,
  is_primary boolean default true,
  unique(occupation_id, skill_id)
);

-- 2. Add Role Column to Profiles (for Admin Access)
alter table public.profiles add column if not exists role text default 'user';

-- 3. PROMOTE YOURSELF TO ADMIN
-- INSTRUCTIONS: Replace 'YOUR_USER_ID' with your actual UUID from the Supabase Auth or Profiles table.
UPDATE public.profiles 
SET role = 'admin' 
WHERE id = '02e9112c-a146-40f0-bdaa-158781d84d6b';

-- 4. Create the Master Graph Projection RPC
-- This is the "brain" that traverses the tech tree for a specific role.
create or replace function get_projected_graph(p_occupation_slug text, p_user_id uuid default null)
returns json as $$
declare
  v_nodes json;
  v_edges json;
begin
  -- Recursive CTE to find all prerequisites starting from the occupation's target skills
  with recursive skill_tree as (
    -- Base Case: Target skills for this occupation
    select 
      s.id, s.slug, s.name, s.category, s.description, s.capability, 
      s.atomicity, s.demo_type, s.market_score, s.provenance, 
      os.is_primary, 0 as depth, 
      coalesce(usp.status, 'not-started') as status
    from skills s
    join occupation_skills os on s.id = os.skill_id
    join occupations o on os.occupation_id = o.id
    left join user_skill_progress usp on s.id = usp.skill_id and (p_user_id is not null and usp.user_id = p_user_id)
    where o.slug = p_occupation_slug

    union

    -- Recursive Step: Prerequisite skills
    select 
      s.id, s.slug, s.name, s.category, s.description, s.capability,
      s.atomicity, s.demo_type, s.market_score, s.provenance,
      false as is_primary, st.depth + 1,
      coalesce(usp.status, 'not-started') as status
    from skills s
    join skill_relationships sr on s.id = sr.prerequisite_skill_id
    join skill_tree st on sr.target_skill_id = st.id
    left join user_skill_progress usp on s.id = usp.skill_id and (p_user_id is not null and usp.user_id = p_user_id)
  )
  -- Aggregate Nodes
  select json_agg(distinct_nodes) into v_nodes 
  from (select distinct on (id) * from skill_tree) distinct_nodes;

  -- Handle empty case
  if v_nodes is null then 
    return json_build_object('nodes', '[]'::json, 'edges', '[]'::json); 
  end if;

  -- Aggregate Edges connecting the found nodes
  select json_agg(rel) into v_edges 
  from (
    select 
      sr.id, 
      sr.prerequisite_skill_id as source, 
      sr.target_skill_id as target, 
      sr.type, 
      sr.logic_type, 
      sr.rationale, 
      sr.provenance_logic
    from skill_relationships sr
    where sr.prerequisite_skill_id in (select (value->>'id')::uuid from json_array_elements(v_nodes))
      and sr.target_skill_id in (select (value->>'id')::uuid from json_array_elements(v_nodes))
  ) rel;

  return json_build_object(
    'nodes', coalesce(v_nodes, '[]'::json), 
    'edges', coalesce(v_edges, '[]'::json)
  );
end;
$$ language plpgsql;

-- 5. RLS Policies (Allow everyone to read the taxonomy)
alter table skills enable row level security;
alter table occupations enable row level security;
alter table skill_relationships enable row level security;
alter table occupation_skills enable row level security;

drop policy if exists "Public Read Skills" on skills;
create policy "Public Read Skills" on skills for select using (true);

drop policy if exists "Public Read Occupations" on occupations;
create policy "Public Read Occupations" on occupations for select using (true);

drop policy if exists "Public Read Relationships" on skill_relationships;
create policy "Public Read Relationships" on skill_relationships for select using (true);

drop policy if exists "Public Read Occ Skills" on occupation_skills;
create policy "Public Read Occ Skills" on occupation_skills for select using (true);
