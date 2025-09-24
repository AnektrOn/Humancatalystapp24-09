-- Debug the complete reward system
-- Run this in your Supabase SQL Editor to check the system

-- 1. Check if skill_rewards table exists and has data
SELECT 
    'skill_rewards' as table_name,
    activity_type,
    activity_id,
    COUNT(*) as reward_count
FROM skill_rewards 
GROUP BY activity_type, activity_id
ORDER BY activity_type, activity_id;

-- 2. Check specific habits from your calendar
SELECT 
    'Checking habit mappings' as description,
    sr.activity_type,
    sr.activity_id,
    s.name as skill_name,
    s.display_name,
    sr.xp_reward,
    sr.skill_value_increase
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
WHERE sr.activity_id IN ('prana_pulse', 'elixir_lab', 'inner_voyage', 'nutrition', 'meditation', 'ritual')
AND sr.activity_type = 'habit_pattern'
ORDER BY sr.activity_id, s.name;

-- 3. Check if user_skills table has your data
SELECT 
    'user_skills for current user' as description,
    us.user_id,
    s.name as skill_name,
    us.current_value,
    us.total_xp_earned,
    us.last_updated
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = auth.uid()
ORDER BY s.name;

-- 4. Test the RPC function directly
SELECT 'Testing RPC function' as description;
-- Uncomment the line below to test (replace with a valid activity):
-- SELECT award_activity_skill_xp(auth.uid(), 'habit_pattern', 'prana_pulse');

-- 5. Check if the function exists
SELECT 
    'RPC function check' as description,
    routine_name,
    routine_type,
    data_type
FROM information_schema.routines 
WHERE routine_name = 'award_activity_skill_xp';
