-- Update Skills table with new taxonomy fields
alter table skills 
add column if not exists capability text,
add column if not exists atomicity text default 'atomic', -- 'atomic' vs 'composite'
add column if not exists demo_type text default 'quiz', -- 'quiz', 'coding_challenge', 'project'
add column if not exists market_score integer default 50,
add column if not exists provenance jsonb default '{}'::jsonb;

-- Update Skill Relationships table with richer metadata
alter table skill_relationships
add column if not exists logic_type text default 'AND', -- 'AND', 'OR', 'XOR'
add column if not exists rationale text,
add column if not exists provenance_logic text;

-- Rename 'name' to 'title' to match our discussion (if needed, but 'name' is fine if we map it in code)
-- For consistency with the spec, let's stick to mapping in the service layer or rename if it's early.
-- Let's keep 'name' for now to avoid breaking existing queries, but we'll use 'title' in our logic.
