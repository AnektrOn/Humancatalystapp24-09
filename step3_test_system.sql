-- STEP 3: Test the System
-- =======================

-- 1. Check your current skill values before testing
SELECT 'BEFORE_TEST' as section, s.display_name as skill_name, us.current_value, us.total_xp_earned
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name IN ('meditation_habit', 'awareness_habit', 'psychology_habit', 'breathwork_habit', 'nutrition_habit', 'consistency_habit')
ORDER BY s.display_name;

-- 2. Check what skill rewards exist for Inner Voyage
SELECT 'INNER_VOYAGE_REWARDS' as section, 
       sr.activity_type,
       sr.activity_id,
       s.display_name as skill_name,
       sr.xp_reward,
       sr.skill_value_increase
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
WHERE sr.activity_id = 'inner_voyage'
ORDER BY sr.activity_type, s.display_name;

-- 3. Test the award function for Inner Voyage completion
SELECT 'TESTING_INNER_VOYAGE' as section, 'Testing Inner Voyage completion' as description;

-- Test meditation skill
SELECT award_skill_xp(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',
    'meditation_habit',
    15,
    'habit_pattern',
    'inner_voyage'
);

-- Test awareness skill
SELECT award_skill_xp(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',
    'awareness_habit',
    15,
    'habit_pattern',
    'inner_voyage'
);

-- Test psychology skill
SELECT award_skill_xp(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',
    'psychology_habit',
    15,
    'habit_pattern',
    'inner_voyage'
);

-- 4. Check your skill values after testing
SELECT 'AFTER_TEST' as section, s.display_name as skill_name, us.current_value, us.total_xp_earned
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name IN ('meditation_habit', 'awareness_habit', 'psychology_habit', 'breathwork_habit', 'nutrition_habit', 'consistency_habit')
ORDER BY s.display_name;

-- 5. Test Prana Pulse completion
SELECT 'TESTING_PRANA_PULSE' as section, 'Testing Prana Pulse completion' as description;

SELECT award_skill_xp(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',
    'breathwork_habit',
    15,
    'habit_pattern',
    'prana_pulse'
);

SELECT award_skill_xp(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',
    'awareness_habit',
    15,
    'habit_pattern',
    'prana_pulse'
);

-- 6. Check final skill values
SELECT 'FINAL_VALUES' as section, s.display_name as skill_name, us.current_value, us.total_xp_earned
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name IN ('meditation_habit', 'awareness_habit', 'psychology_habit', 'breathwork_habit', 'nutrition_habit', 'consistency_habit')
ORDER BY s.display_name;

-- 7. Check if the award function exists and works
SELECT 'FUNCTION_CHECK' as section, 'Checking if award_skill_xp function exists' as description;

SELECT routine_name, routine_type 
FROM information_schema.routines 
WHERE routine_name = 'award_skill_xp';

-- 8. Show all skill rewards for debugging
SELECT 'ALL_SKILL_REWARDS' as section, 
       sr.activity_type,
       sr.activity_id,
       s.display_name as skill_name,
       sr.xp_reward,
       sr.skill_value_increase
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
ORDER BY sr.activity_type, sr.activity_id, s.display_name; 