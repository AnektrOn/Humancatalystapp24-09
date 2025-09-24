-- Test if the skill system is working
-- ========================================

-- 1. Check if we have the basic skills system set up
SELECT 
    'skills_count' as test_type,
    COUNT(*) as total_skills
FROM skills;

SELECT 
    'master_stats_count' as test_type,
    COUNT(*) as total_master_stats
FROM master_stats;

-- 2. Check if user has any skills records
SELECT 
    'user_skills_count' as test_type,
    COUNT(*) as user_skills_count
FROM user_skills 
WHERE user_id = auth.uid();

-- 2b. Check current authenticated user
SELECT 
    'current_user' as test_type,
    auth.uid() as user_id,
    auth.email() as user_email;

-- 3. Check if user has any master stats records
SELECT 
    'user_master_stats_count' as test_type,
    COUNT(*) as user_master_stats_count
FROM user_master_stats 
WHERE user_id = auth.uid();

-- 3b. If no user is authenticated, let's see what users exist
SELECT 
    'available_users' as test_type,
    id,
    email,
    created_at
FROM auth.users 
LIMIT 5;

-- 4. Test awarding skill XP manually
-- First, let's see current values
SELECT 
    'before_test' as test_type,
    s.display_name as skill_name,
    us.current_value,
    us.total_xp_earned
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = auth.uid() AND s.name = 'meditation_habit';

-- 5. Award some XP
SELECT award_skill_xp(
    auth.uid(),
    'meditation_habit',
    10,
    'test',
    'meditation'
);

-- 6. Check if XP was awarded
SELECT 
    'after_test' as test_type,
    s.display_name as skill_name,
    us.current_value,
    us.total_xp_earned
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = auth.uid() AND s.name = 'meditation_habit';

-- 7. Check if master stats were updated
SELECT 
    'master_stats_after' as test_type,
    ms.display_name as master_stat_name,
    ums.calculated_value
FROM user_master_stats ums
JOIN master_stats ms ON ums.master_stat_id = ms.id
WHERE ums.user_id = auth.uid() AND ms.name = 'creative_reflective';

-- 8. Check skill progress history
SELECT 
    'progress_history' as test_type,
    s.display_name as skill_name,
    sph.activity_type,
    sph.activity_id,
    sph.previous_value,
    sph.new_value,
    sph.xp_earned,
    sph.created_at
FROM skill_progress_history sph
JOIN skills s ON sph.skill_id = s.id
WHERE sph.user_id = auth.uid()
ORDER BY sph.created_at DESC
LIMIT 5; 