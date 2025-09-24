-- Test Calendar Database Connection (FIXED)
-- =========================================

-- 1. Check your current skill values in database
SELECT 'CURRENT_DATABASE_VALUES' as section, s.display_name as skill_name, us.current_value, us.total_xp_earned
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name IN ('meditation_habit', 'awareness_habit', 'psychology_habit')
ORDER BY s.display_name;

-- 2. Check if the award_skill_xp function exists
SELECT 'FUNCTION_EXISTS' as section, routine_name, routine_type 
FROM information_schema.routines 
WHERE routine_name = 'award_skill_xp';

-- 3. Test the award function directly in database
SELECT 'TESTING_AWARD_FUNCTION' as section, 'Testing award_skill_xp function directly' as description;

-- Test meditation skill
SELECT award_skill_xp(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',
    'meditation_habit',
    15,
    'habit_pattern',
    'inner_voyage'
);

-- 4. Check if meditation skill increased in database
SELECT 'AFTER_MEDITATION_TEST' as section, s.display_name as skill_name, us.current_value, us.total_xp_earned
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name = 'meditation_habit';

-- 5. Test awareness skill
SELECT award_skill_xp(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',
    'awareness_habit',
    15,
    'habit_pattern',
    'inner_voyage'
);

-- 6. Check if awareness skill increased in database
SELECT 'AFTER_AWARENESS_TEST' as section, s.display_name as skill_name, us.current_value, us.total_xp_earned
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name = 'awareness_habit';

-- 7. Test psychology skill
SELECT award_skill_xp(
    '30d7e7b8-2f26-4079-ba98-9d2e9e974126',
    'psychology_habit',
    15,
    'habit_pattern',
    'inner_voyage'
);

-- 8. Check if psychology skill increased in database
SELECT 'AFTER_PSYCHOLOGY_TEST' as section, s.display_name as skill_name, us.current_value, us.total_xp_earned
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name = 'psychology_habit';

-- 9. Final check - all Inner Voyage skills
SELECT 'FINAL_INNER_VOYAGE_SKILLS' as section, s.display_name as skill_name, us.current_value, us.total_xp_earned
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name IN ('meditation_habit', 'awareness_habit', 'psychology_habit')
ORDER BY s.display_name;

-- 10. Check if skill_progress_history table exists and has records
SELECT 'SKILL_PROGRESS_HISTORY' as section, COUNT(*) as total_records
FROM skill_progress_history 
WHERE user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';

-- 11. Show recent skill progress history (FIXED: removed skill_value_change column)
SELECT 'RECENT_PROGRESS_HISTORY' as section, 
       s.display_name as skill_name,
       sph.xp_earned,
       sph.activity_type,
       sph.activity_id,
       sph.created_at
FROM skill_progress_history sph
JOIN skills s ON sph.skill_id = s.id
WHERE sph.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
ORDER BY sph.created_at DESC
LIMIT 10; 