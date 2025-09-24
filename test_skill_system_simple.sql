-- Simple test to verify skill system works
-- ========================================

-- 1. Test the award_skill_xp function directly
SELECT award_skill_xp(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',  -- Your user ID
    'meditation_habit',
    10,
    'test',
    'meditation'
);

-- 2. Check if it worked
SELECT 
    'user_skills_after' as test_type,
    s.display_name as skill_name,
    us.current_value,
    us.total_xp_earned
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name = 'meditation_habit';

-- 3. Check master stats
SELECT 
    'master_stats_after' as test_type,
    ms.display_name as master_stat_name,
    ums.calculated_value
FROM user_master_stats ums
JOIN master_stats ms ON ums.master_stat_id = ms.id
WHERE ums.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND ms.name = 'creative_reflective';

-- 4. Check skill rewards exist
SELECT 
    'skill_rewards' as test_type,
    sr.activity_type,
    sr.activity_id,
    s.display_name as skill_name,
    sr.xp_reward
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
WHERE sr.activity_type = 'habit_pattern'
    AND sr.activity_id = 'meditation'; 