-- Add cluster support to the Master Graph
alter table public.skills add column if not exists cluster_label text;

-- Update the RPC to return the cluster_label
create or replace function get_projected_graph(p_occupation_slug text, p_user_id uuid default null)
returns json as $$
declare
  v_nodes json;
  v_edges json;
begin
  with recursive skill_tree as (
    select 
      s.id, s.slug, s.name, s.category, s.description, s.capability, 
      s.atomicity, s.demo_type, s.market_score, s.provenance, 
      s.cluster_label,
      os.is_primary, 0 as depth, 
      coalesce(usp.status, 'not-started') as status
    from skills s
    join occupation_skills os on s.id = os.skill_id
    join occupations o on os.occupation_id = o.id
    left join user_skill_progress usp on s.id = usp.skill_id and (p_user_id is not null and usp.user_id = p_user_id)
    where o.slug = p_occupation_slug

    union

    select 
      s.id, s.slug, s.name, s.category, s.description, s.capability,
      s.atomicity, s.demo_type, s.market_score, s.provenance,
      s.cluster_label,
      false as is_primary, st.depth + 1,
      coalesce(usp.status, 'not-started') as status
    from skills s
    join skill_relationships sr on s.id = sr.prerequisite_skill_id
    join skill_tree st on sr.target_skill_id = st.id
    left join user_skill_progress usp on s.id = usp.skill_id and (p_user_id is not null and usp.user_id = p_user_id)
  )
  select json_agg(distinct_nodes) into v_nodes 
  from (select distinct on (id) * from skill_tree) distinct_nodes;

  if v_nodes is null then 
    return json_build_object('nodes', '[]'::json, 'edges', '[]'::json); 
  end if;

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
