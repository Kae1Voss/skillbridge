-- Create a table to track daily API usage per user
create table if not exists daily_usage (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  date date default current_date not null,
  feature text not null, -- e.g., 'course_recommendation', 'skill_generation'
  count int default 1 not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  
  -- Ensure one row per user per date per feature
  unique(user_id, date, feature)
);

-- Enable RLS
alter table daily_usage enable row level security;

-- Policies
create policy "Users can view own usage"
  on daily_usage for select
  using ( auth.uid() = user_id );

-- We don't want users freely inserting/updating this table from the client side.
-- The API (service role) will handle updates, or we can use a secure RPC.
-- However, since we are using Supabase Client in Next.js API Routes (which acts as a server), 
-- if we use the *user's* session client, we need RLS that allows Insert/Update OR we use a Service Role client.
-- Using Service Role client is safer for "counting" to prevent client-side manipulation.

-- Function to increment usage safely
create or replace function increment_daily_usage(
  p_user_id uuid, 
  p_feature text
)
returns int
language plpgsql
security definer -- Runs as database owner (bypasses RLS for the update)
as $$
declare
  current_count int;
begin
  insert into daily_usage (user_id, date, feature, count)
  values (p_user_id, current_date, p_feature, 1)
  on conflict (user_id, date, feature)
  do update set 
    count = daily_usage.count + 1,
    updated_at = now()
  returning count into current_count;
  
  return current_count;
end;
$$;
