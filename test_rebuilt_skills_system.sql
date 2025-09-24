-- Test the rebuilt skills system
-- Run this in Supabase SQL Editor to verify everything is working

-- 1. Check if master stats exist
SELECT 'Master Stats Count:' as check_type, count(*) as count FROM master_stats;

-- 2. Check if skills exist  
SELECT 'Skills Count:' as check_type, count(*) as count FROM skills;

-- 3. Check if skill rewards exist
SELECT 'Skill Rewards Count:' as check_type, count(*) as count FROM skill_rewards;

-- 4. Check specific skill rewards for habits
SELECT 
  sr.activity_type,
  sr.activity_id,
  s.name as skill_name,
  s.display_name as skill_display_name,
  sr.skill_points,
  sr.multiplier
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
WHERE sr.activity_type = 'habit_pattern'
ORDER BY sr.activity_id, s.name;

-- 5. Test the RPC function with a sample user (replace with actual user ID)
-- First, let's see what users exist:
SELECT 'Available Users:' as info, id, email FROM auth.users LIMIT 5;

-- 6. Check if the award_activity_skill_xp function exists
SELECT 
  'RPC Function Exists:' as info,
  proname as function_name,
  pg_get_function_arguments(oid) as arguments
FROM pg_proc 
WHERE proname = 'award_activity_skill_xp';

-- 7. Sample data for testing - get one user ID
WITH sample_user AS (
  SELECT id as user_id FROM auth.users LIMIT 1
)
SELECT 
  'Sample User for Testing:' as info,
  user_id
FROM sample_user;

-- 8. Check if user skills table has data
SELECT 'User Skills Count:' as check_type, count(*) as count FROM user_skills;

-- 9. Check if user master stats table has data  
SELECT 'User Master Stats Count:' as check_type, count(*) as count FROM user_master_stats;

-- Note: To actually test the function, run this with a real user ID:
-- SELECT award_activity_skill_xp('your-user-id-here', 'habit_pattern', 'meditation');
