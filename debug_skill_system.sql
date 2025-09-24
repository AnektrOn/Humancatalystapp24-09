-- Debug Skill System
-- ==================

-- 1. Check tables exist
SELECT 'TABLE_CHECK' as section, table_name FROM information_schema.tables 
WHERE table_name IN ('skills', 'master_stats', 'user_skills', 'user_master_stats', 'skill_rewards')
AND table_schema = 'public';

-- 2. Check functions exist
SELECT 'FUNCTION_CHECK' as section, routine_name FROM information_schema.routines 
WHERE routine_name IN ('award_activity_skill_xp', 'calculate_user_master_stats')
AND routine_schema = 'public';

-- 3. Check your current skills
SELECT 'CURRENT_SKILLS' as section, COUNT(*) as total_skills FROM user_skills 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- 4. Show skill values
SELECT s.display_name, us.current_value, ms.display_name as master_stat
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
JOIN master_stats ms ON s.master_stat_id = ms.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
ORDER BY s.display_name;

-- 5. Check skill rewards
SELECT sr.activity_type, sr.activity_id, s.display_name, sr.xp_reward
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
ORDER BY sr.activity_id;

-- 6. Test award function
SELECT award_activity_skill_xp('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'habit_pattern', 'nutrition');
