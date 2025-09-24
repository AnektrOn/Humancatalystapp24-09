-- Verify skill points are being awarded
-- ========================================

-- 1. Check current skill values before test
SELECT 
    'before_test' as test_type,
    s.display_name as skill_name,
    us.current_value,
    us.total_xp_earned,
    us.last_updated
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name = 'meditation_habit';

-- 2. Award some skill XP
SELECT award_skill_xp(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',  -- Your user ID
    'meditation_habit',
    15,
    'habit_completion',
    'meditation'
);

-- 3. Check skill values after test
SELECT 
    'after_test' as test_type,
    s.display_name as skill_name,
    us.current_value,
    us.total_xp_earned,
    us.last_updated
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name = 'meditation_habit';

-- 4. Check master stats
SELECT 
    'master_stats' as test_type,
    ms.display_name as master_stat_name,
    ums.calculated_value,
    ums.last_calculated
FROM user_master_stats ums
JOIN master_stats ms ON ums.master_stat_id = ms.id
WHERE ums.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND ms.name = 'creative_reflective';

-- 5. Check progress history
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
WHERE sph.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
ORDER BY sph.created_at DESC
LIMIT 5; 