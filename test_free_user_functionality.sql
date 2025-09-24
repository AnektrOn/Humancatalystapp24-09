-- Test Free User Functionality
-- This script checks if free user signup and access control is working properly

-- 1. Check if subscription tables exist
SELECT 
  table_name,
  EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' AND table_name = table_name
  ) as exists
FROM (VALUES 
  ('user_subscriptions'),
  ('subscription_plans'),
  ('user_post_views'),
  ('profiles'),
  ('user_roles'),
  ('user_progress')
) AS t(table_name);

-- 2. Check subscription plans configuration
SELECT 
  id,
  name,
  tier,
  price,
  features,
  access_level
FROM subscription_plans 
ORDER BY 
  CASE tier 
    WHEN 'free' THEN 1 
    WHEN 'paid' THEN 2 
    WHEN 'teacher' THEN 3 
    WHEN 'admin' THEN 4 
  END;

-- 3. Check if profiles table has subscription columns
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'profiles' 
  AND column_name IN ('subscription_tier', 'subscription_status', 'subscription_expires_at', 'reach_count')
ORDER BY column_name;

-- 4. Check current users and their subscription tiers
SELECT 
  p.id,
  p.email,
  p.display_name,
  p.subscription_tier,
  p.subscription_status,
  ur.role,
  up.xp,
  up.level
FROM profiles p
LEFT JOIN user_roles ur ON p.id = ur.user_id
LEFT JOIN user_progress up ON p.id = up.user_id
ORDER BY p.created_at DESC
LIMIT 10;

-- 5. Check if the signup trigger function exists
SELECT 
  routine_name,
  routine_type,
  routine_definition
FROM information_schema.routines 
WHERE routine_name = 'handle_new_user' 
  AND routine_schema = 'public';

-- 6. Check if the trigger exists
SELECT 
  trigger_name,
  event_manipulation,
  action_statement
FROM information_schema.triggers 
WHERE trigger_name = 'on_auth_user_created' 
  AND event_object_table = 'users';

-- 7. Test content access function (if it exists)
SELECT 
  routine_name,
  routine_type
FROM information_schema.routines 
WHERE routine_name LIKE '%content%' 
  AND routine_schema = 'public';

-- 8. Check RLS policies on subscription tables
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE tablename IN ('user_subscriptions', 'subscription_plans', 'user_post_views', 'profiles')
ORDER BY tablename, policyname;

-- 9. Check if there are any active subscriptions
SELECT 
  us.id,
  us.user_id,
  us.plan_id,
  us.status,
  us.current_period_start,
  us.current_period_end,
  p.email,
  p.subscription_tier
FROM user_subscriptions us
JOIN profiles p ON us.user_id = p.id
WHERE us.status = 'active'
ORDER BY us.created_at DESC;

-- 10. Summary of free user access configuration
SELECT 
  'Free User Access Summary' as summary,
  json_build_object(
    'canAccessHabits', (access_level->>'canAccessHabits')::boolean,
    'canAccessDashboard', (access_level->>'canAccessDashboard')::boolean,
    'canAccessToolbox', (access_level->>'canAccessToolbox')::boolean,
    'canAccessStellarNexus', (access_level->>'canAccessStellarNexus')::boolean,
    'canAccessPosts', (access_level->>'canAccessPosts')::boolean,
    'maxPostsPerMonth', (access_level->>'maxPostsPerMonth')::integer,
    'maxDifficultyLevel', (access_level->>'maxDifficultyLevel')::integer
  ) as access_config
FROM subscription_plans 
WHERE tier = 'free';
