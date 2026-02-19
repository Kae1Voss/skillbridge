-- ==========================================
-- SKILL ATLAS DATABASE MIGRATION
-- ==========================================

-- 1. Create Tables
-- ==========================================

-- 1.1 Skills (The Atoms)
create table if not exists skills (
  id uuid default gen_random_uuid() primary key,
  slug text unique not null, -- e.g. "react-hooks", "js-syntax"
  name text not null,
  description text,
  category text, -- e.g. "language", "framework", "tool"
  created_at timestamp with time zone default now()
);

-- 1.2 Occupations (The Goals)
create table if not exists occupations (
  id uuid default gen_random_uuid() primary key,
  slug text unique not null, -- e.g. "frontend-developer"
  name text not null,
  description text,
  created_at timestamp with time zone default now()
);

-- 1.3 Skill Relationships (The Edges / Master Graph)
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

-- 1.4 User Skill Progress (Personalized State)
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

-- 1.5 Occupation Requirements (Linking Occupations to Skills - The "Target" Nodes)
create table if not exists occupation_skills (
  id uuid default gen_random_uuid() primary key,
  occupation_id uuid references occupations(id) on delete cascade not null,
  skill_id uuid references skills(id) on delete cascade not null,
  is_primary boolean default true, -- Is this a main goal or a nice-to-have?
  created_at timestamp with time zone default now(),
  
  unique(occupation_id, skill_id)
);

-- 2. Enable RLS Policies
-- ==========================================

-- Skills: Public read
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


-- 3. Create Logic (RPC Functions)
-- ==========================================

-- Function to get the projected graph for an occupation
create or replace function get_projected_graph(p_occupation_slug text, p_user_id uuid default null)
returns json as $$
declare
  v_nodes json;
  v_edges json;
begin
  -- 1. Get Nodes (Recursive CTE)
  with recursive skill_tree as (
    -- Base case: Target skills for the occupation
    select 
      s.id, 
      s.slug, 
      s.name, 
      s.category, 
      s.description, 
      os.is_primary, 
      0 as depth,
      coalesce(usp.status, 'not-started') as status
    from skills s
    join occupation_skills os on s.id = os.skill_id
    join occupations o on os.occupation_id = o.id
    left join user_skill_progress usp on s.id = usp.skill_id and (p_user_id is not null and usp.user_id = p_user_id)
    where o.slug = p_occupation_slug

    union

    -- Recursive step: Find prerequisites
    select 
      s.id, 
      s.slug, 
      s.name, 
      s.category, 
      s.description,
      false as is_primary, 
      st.depth + 1,
      coalesce(usp.status, 'not-started') as status
    from skills s
    join skill_relationships sr on s.id = sr.prerequisite_skill_id
    join skill_tree st on sr.target_skill_id = st.id
    left join user_skill_progress usp on s.id = usp.skill_id and (p_user_id is not null and usp.user_id = p_user_id)
  )
  select json_agg(distinct_nodes) into v_nodes 
  from (
    select distinct on (id) * from skill_tree
  ) distinct_nodes;

  -- 2. Get Edges (Connecting the found nodes)
  -- We only want edges where BOTH source and target are in our node list.
  if v_nodes is null then
    return json_build_object('nodes', '[]'::json, 'edges', '[]'::json);
  end if;

  select json_agg(rel) into v_edges
  from (
    select sr.id, sr.prerequisite_skill_id as source, sr.target_skill_id as target, sr.type
    from skill_relationships sr
    where sr.prerequisite_skill_id in (select (value->>'id')::uuid from json_array_elements(v_nodes))
      and sr.target_skill_id in (select (value->>'id')::uuid from json_array_elements(v_nodes))
  ) rel;

  return json_build_object('nodes', coalesce(v_nodes, '[]'::json), 'edges', coalesce(v_edges, '[]'::json));
end;
$$ language plpgsql;


-- 4. Seed Data (Frontend React Domain)
-- ==========================================

DO $$
DECLARE
  -- Occupation ID
  frontend_id uuid;

  -- Skill IDs
  html_id uuid;
  css_id uuid;
  js_id uuid;
  react_id uuid;
  ts_id uuid;
  git_id uuid;
  npm_id uuid;

BEGIN

  -- Check if occupation exists to avoid dupes in seed re-runs (simple check)
  IF NOT EXISTS (SELECT 1 FROM occupations WHERE slug = 'frontend-developer') THEN

      -- 1. Create Occupation
      INSERT INTO occupations (slug, name, description)
      VALUES ('frontend-developer', 'Frontend Developer', 'Builds user interfaces for the web using HTML, CSS, and JavaScript.')
      RETURNING id INTO frontend_id;

      -- 2. Create Skills (The Atoms)
      -- HTML
      INSERT INTO skills (slug, name, category, description)
      VALUES ('html-basics', 'HTML Basics', 'Language', 'Understand the structure of web pages.')
      RETURNING id INTO html_id;

      -- CSS
      INSERT INTO skills (slug, name, category, description)
      VALUES ('css-basics', 'CSS Basics', 'Language', 'Style web pages with Cascading Style Sheets.')
      RETURNING id INTO css_id;

      -- JavaScript
      INSERT INTO skills (slug, name, category, description)
      VALUES ('javascript-core', 'JavaScript Core', 'Language', 'Programming logic for the web.')
      RETURNING id INTO js_id;

      -- React
      INSERT INTO skills (slug, name, category, description)
      VALUES ('react-core', 'React Core', 'Framework', 'A JavaScript library for building user interfaces.')
      RETURNING id INTO react_id;

      -- TypeScript
      INSERT INTO skills (slug, name, category, description)
      VALUES ('typescript-basics', 'TypeScript Basics', 'Language', 'Typed superset of JavaScript.')
      RETURNING id INTO ts_id;
      
      -- Git
      INSERT INTO skills (slug, name, category, description)
      VALUES ('git-basics', 'Git Version Control', 'Tool', 'Track changes in code.')
      RETURNING id INTO git_id;

      -- NPM
      INSERT INTO skills (slug, name, category, description)
      VALUES ('npm-basics', 'NPM Package Manager', 'Tool', 'Manage project dependencies.')
      RETURNING id INTO npm_id;


      -- 3. Create Dependencies (The Edges)
      -- HTML -> CSS
      INSERT INTO skill_relationships (prerequisite_skill_id, target_skill_id, type)
      VALUES (html_id, css_id, 'hard');

      -- HTML -> JS
      INSERT INTO skill_relationships (prerequisite_skill_id, target_skill_id, type)
      VALUES (html_id, js_id, 'hard');

      -- CSS -> JS (Visuals before Logic often makes sense but not strict)
      INSERT INTO skill_relationships (prerequisite_skill_id, target_skill_id, type)
      VALUES (css_id, js_id, 'soft');

      -- JS -> React
      INSERT INTO skill_relationships (prerequisite_skill_id, target_skill_id, type)
      VALUES (js_id, react_id, 'hard');

      -- JS -> TypeScript
      INSERT INTO skill_relationships (prerequisite_skill_id, target_skill_id, type)
      VALUES (js_id, ts_id, 'hard');

      -- JS -> NPM
      INSERT INTO skill_relationships (prerequisite_skill_id, target_skill_id, type)
      VALUES (js_id, npm_id, 'hard');

      -- Git -> React
      INSERT INTO skill_relationships (prerequisite_skill_id, target_skill_id, type)
      VALUES (git_id, react_id, 'soft');


      -- 4. Link Occupation to Target Skills
      -- The main goal of "Frontend Developer" in this simplified view is "React Core" and "TypeScript Basics"
      INSERT INTO occupation_skills (occupation_id, skill_id, is_primary)
      VALUES (frontend_id, react_id, true);


-- 5. Add Admin Role and Policies
-- ==========================================

-- 1. Add Role to Profiles
alter table profiles 
add column if not exists role text default 'user' check (role in ('user', 'admin'));

-- 2. Update RLS Policies for Admin Access

-- Skills
drop policy if exists "Skills are viewable by everyone" on skills;
create policy "Skills are viewable by everyone" on skills for select using (true);
create policy "Admins can insert skills" on skills for insert with check (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "Admins can update skills" on skills for update using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "Admins can delete skills" on skills for delete using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- Occupations
drop policy if exists "Occupations are viewable by everyone" on occupations;
create policy "Occupations are viewable by everyone" on occupations for select using (true);
create policy "Admins can insert occupations" on occupations for insert with check (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "Admins can update occupations" on occupations for update using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "Admins can delete occupations" on occupations for delete using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- Skill Relationships
drop policy if exists "Skill relationships are viewable by everyone" on skill_relationships;
create policy "Skill relationships are viewable by everyone" on skill_relationships for select using (true);
create policy "Admins can insert relationships" on skill_relationships for insert with check (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "Admins can update relationships" on skill_relationships for update using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "Admins can delete relationships" on skill_relationships for delete using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- Occupation Skills
drop policy if exists "Occupation skills are viewable by everyone" on occupation_skills;
create policy "Occupation skills are viewable by everyone" on occupation_skills for select using (true);
create policy "Admins can insert occupation_skills" on occupation_skills for insert with check (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "Admins can update occupation_skills" on occupation_skills for update using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "Admins can delete occupation_skills" on occupation_skills for delete using (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
