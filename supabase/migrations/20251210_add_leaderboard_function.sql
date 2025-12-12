-- Function to calculate weekly leaderboard
-- Returns top users based on skill activity in the last 7 days
create or replace function get_weekly_leaderboard()
returns table (
  user_id uuid,
  full_name text,
  avatar_url text,
  weekly_xp bigint
) 
language plpgsql
security definer
as $$
begin
  return query
  select 
    p.id as user_id,
    p.full_name,
    p.avatar_url,
    sum(
      case 
        when us.status = 'completed' then 100 
        when us.status = 'in-progress' then 20 
        else 0 
      end
    )::bigint as weekly_xp
  from profiles p
  join user_skills us on p.id = us.user_id
  where us.updated_at > (now() - interval '7 days')
  group by p.id, p.full_name, p.avatar_url
  order by weekly_xp desc
  limit 50;
end;
$$;
