-- Check the current state of the skills system
-- ========================================

-- 1. Check if skill_rewards table structure is correct
SELECT 
    'skill_rewards_structure' as check_type,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'skill_rewards' 
    AND table_schema = 'public'
ORDER BY ordinal_position;

-- 2. Check if skill rewards exist
SELECT 
    'skill_rewards_count' as check_type,
    COUNT(*) as total_rewards,
    activity_type,
    COUNT(*) as count_by_type
FROM skill_rewards 
GROUP BY activity_type;

-- 3. Show all habit pattern rewards
SELECT 
    'habit_pattern_rewards' as check_type,
    sr.activity_type,
    sr.activity_id as pattern,
    s.display_name as skill_name,
    sr.xp_reward,
    sr.skill_value_increase
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
WHERE sr.activity_type = 'habit_pattern'
ORDER BY sr.activity_id, s.display_name;

-- 4. Check current user skills
SELECT 
    'user_skills' as check_type,
    s.display_name as skill_name,
    us.current_value,
    us.total_xp_earned
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = auth.uid()
ORDER BY s.display_name;

-- 5. Check current user master stats
SELECT 
    'user_master_stats' as check_type,
    ms.display_name as master_stat_name,
    ums.calculated_value
FROM user_master_stats ums
JOIN master_stats ms ON ums.master_stat_id = ms.id
WHERE ums.user_id = auth.uid()
ORDER BY ms.display_name;

-- 6. Test the award_skill_xp function
SELECT 
    'function_test' as check_type,
    'Testing award_skill_xp function...' as message;

-- This will test if the function works
SELECT award_skill_xp(
    auth.uid(),
    'meditation_habit',
    5,
    'test',
    'test_pattern'
); 