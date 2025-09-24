-- Check Frontend Activity Mapping
-- ===============================

-- 1. Show all the inner_voyage rewards that exist
SELECT 
    'INNER_VOYAGE_DETAILS' as section,
    sr.activity_type,
    sr.activity_id,
    s.display_name as skill_name,
    s.name as skill_db_name,
    sr.xp_reward,
    sr.skill_value_increase
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
WHERE sr.activity_id = 'inner_voyage'
ORDER BY s.display_name;

-- 2. Test with different possible activity_id variations
SELECT 
    'TEST_VARIATIONS' as section,
    'Testing different activity_id formats' as description;

-- Test with 'inner_voyage'
SELECT 'Testing inner_voyage' as test_name;
SELECT award_activity_skill_xp('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'habit_pattern', 'inner_voyage');

-- Test with 'inner-voyage' (hyphen instead of underscore)
SELECT 'Testing inner-voyage' as test_name;
SELECT award_activity_skill_xp('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'habit_pattern', 'inner-voyage');

-- Test with 'Inner Voyage' (spaces and caps)
SELECT 'Testing Inner Voyage' as test_name;
SELECT award_activity_skill_xp('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'habit_pattern', 'Inner Voyage');

-- Test with 'inner_voyage_habit'
SELECT 'Testing inner_voyage_habit' as test_name;
SELECT award_activity_skill_xp('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'habit_pattern', 'inner_voyage_habit');

-- 3. Check what the frontend might be sending based on habit names
SELECT 
    'HABIT_NAME_MAPPING' as section,
    'Possible frontend activity_id values' as description;

-- Show all habit patterns and their possible frontend names
SELECT DISTINCT
    sr.activity_id as db_activity_id,
    CASE 
        WHEN sr.activity_id = 'inner_voyage' THEN 'inner_voyage'
        WHEN sr.activity_id = 'inner_voyage' THEN 'inner-voyage'
        WHEN sr.activity_id = 'inner_voyage' THEN 'Inner Voyage'
        WHEN sr.activity_id = 'inner_voyage' THEN 'inner_voyage_habit'
        ELSE sr.activity_id
    END as possible_frontend_id
FROM skill_rewards sr
WHERE sr.activity_type = 'habit_pattern'
ORDER BY sr.activity_id;

-- 4. Check current skill values after tests
SELECT 
    'CURRENT_SKILL_VALUES' as section,
    s.display_name as skill_name,
    us.current_value,
    us.total_xp_earned
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name IN ('meditation_habit', 'awareness_habit', 'psychology_habit')
ORDER BY s.display_name;
