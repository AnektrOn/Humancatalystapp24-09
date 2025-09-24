-- Test Inner Voyage Fix
-- =====================

-- 1. Check current skill values before test
SELECT 
    'BEFORE_TEST' as section,
    s.display_name as skill_name,
    us.current_value,
    us.total_xp_earned
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name IN ('meditation_habit', 'awareness_habit', 'psychology_habit')
ORDER BY s.display_name;

-- 2. Test the function with inner_voyage
SELECT 
    'TESTING_INNER_VOYAGE' as section,
    'Calling award_activity_skill_xp for inner_voyage' as description;

SELECT award_activity_skill_xp('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'habit_pattern', 'inner_voyage');

-- 3. Check skill values after test
SELECT 
    'AFTER_TEST' as section,
    s.display_name as skill_name,
    us.current_value,
    us.total_xp_earned
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name IN ('meditation_habit', 'awareness_habit', 'psychology_habit')
ORDER BY s.display_name;

-- 4. Check master stats
SELECT 
    'MASTER_STATS' as section,
    ms.display_name as master_stat_name,
    ums.calculated_value
FROM user_master_stats ums
JOIN master_stats ms ON ums.master_stat_id = ms.id
WHERE ums.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
ORDER BY ms.display_name;
