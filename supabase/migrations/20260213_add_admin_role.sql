-- 1. Add Role to Profiles
alter table profiles 
add column if not exists role text default 'user' check (role in ('user', 'admin'));

-- 2. Update RLS Policies for Admin Access

-- Skills
drop policy "Skills are viewable by everyone" on skills;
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
drop policy "Occupations are viewable by everyone" on occupations;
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
drop policy "Skill relationships are viewable by everyone" on skill_relationships;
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
drop policy "Occupation skills are viewable by everyone" on occupation_skills;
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
