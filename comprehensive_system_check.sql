-- Comprehensive System Check
-- ========================================

-- 1. Check all skills in the database
SELECT 
    'SKILLS_CHECK' as test_type,
    s.name,
    s.display_name,
    ms.display_name as master_stat,
    ms.name as master_stat_name
FROM skills s
JOIN master_stats ms ON s.master_stat_id = ms.id
ORDER BY ms.display_name, s.display_name;

-- 2. Check all skill rewards
SELECT 
    'SKILL_REWARDS_CHECK' as test_type,
    sr.activity_type,
    sr.activity_id,
    s.display_name as skill_name,
    s.name as skill_name_internal,
    sr.xp_reward,
    sr.skill_value_increase
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
ORDER BY sr.activity_type, sr.activity_id;

-- 3. Check all toolbox items
SELECT 
    'TOOLBOX_ITEMS_CHECK' as test_type,
    id,
    title,
    description,
    category
FROM toolbox_items 
ORDER BY title;

-- 4. Check user skills (current values)
SELECT 
    'USER_SKILLS_CHECK' as test_type,
    s.display_name as skill_name,
    s.name as skill_name_internal,
    us.current_value,
    us.total_xp_earned,
    ms.display_name as master_stat
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
JOIN master_stats ms ON s.master_stat_id = ms.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
ORDER BY ms.display_name, s.display_name;

-- 5. Check user master stats
SELECT 
    'USER_MASTER_STATS_CHECK' as test_type,
    ms.display_name as master_stat_name,
    ms.name as master_stat_name_internal,
    ums.calculated_value,
    ums.last_calculated
FROM user_master_stats ums
JOIN master_stats ms ON ums.master_stat_id = ms.id
WHERE ums.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
ORDER BY ms.display_name;

-- 6. Test specific patterns to see what works
SELECT 
    'PATTERN_TEST_MEDITATION' as test_type,
    'Testing meditation pattern' as description;
SELECT award_skill_xp(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',
    'meditation_habit',
    10,
    'habit_pattern',
    'meditation'
);

SELECT 
    'PATTERN_TEST_BREATHWORK' as test_type,
    'Testing breathwork pattern' as description;
SELECT award_skill_xp(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',
    'breathwork_habit',
    10,
    'habit_pattern',
    'breathwork'
);

SELECT 
    'PATTERN_TEST_NUTRITION' as test_type,
    'Testing nutrition pattern' as description;
SELECT award_skill_xp(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',
    'nutrition_habit',
    10,
    'habit_pattern',
    'nutrition'
);

-- 7. Check results after tests
SELECT 
    'RESULTS_AFTER_TESTS' as test_type,
    s.display_name as skill_name,
    us.current_value,
    us.total_xp_earned
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name IN ('meditation_habit', 'breathwork_habit', 'nutrition_habit')
ORDER BY s.display_name; 