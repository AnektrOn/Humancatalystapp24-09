-- Debug Inner Voyage Activity
-- ===========================

-- 1. Check if inner_voyage exists in skill_rewards
SELECT 
    'INNER_VOYAGE_REWARDS' as section,
    sr.activity_type,
    sr.activity_id,
    s.display_name as skill_name,
    sr.xp_reward,
    sr.skill_value_increase
FROM skill_rewards sr
JOIN skills s ON sr.skill_id = s.id
WHERE sr.activity_id = 'inner_voyage'
ORDER BY s.display_name;

-- 2. Check all habit_pattern activities
SELECT 
    'ALL_HABIT_PATTERNS' as section,
    sr.activity_type,
    sr.activity_id,
    COUNT(*) as skill_count
FROM skill_rewards sr
WHERE sr.activity_type = 'habit_pattern'
GROUP BY sr.activity_type, sr.activity_id
ORDER BY sr.activity_id;

-- 3. Test the function directly with inner_voyage
SELECT 
    'TESTING_INNER_VOYAGE' as section,
    'Calling award_activity_skill_xp for inner_voyage' as description;

SELECT award_activity_skill_xp('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'habit_pattern', 'inner_voyage');

-- 4. Check if anything changed
SELECT 
    'AFTER_INNER_VOYAGE_TEST' as section,
    s.display_name as skill_name,
    us.current_value,
    us.total_xp_earned
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND (s.name LIKE '%meditation%' OR s.name LIKE '%aware%' OR s.name LIKE '%psychology%'
         OR s.display_name LIKE '%Meditation%' OR s.display_name LIKE '%Awareness%' OR s.display_name LIKE '%Psychology%')
ORDER BY s.display_name;

-- 5. Check what the frontend is actually sending
SELECT 
    'FRONTEND_DEBUG' as section,
    'Check the browser console for the exact activity_type and activity_id being sent' as note; 