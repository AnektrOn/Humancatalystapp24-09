-- Test Radar Chart Data Structure
-- ===============================

-- 1. Check what skills exist and their order
SELECT 
    'SKILLS_ORDER' as section,
    ROW_NUMBER() OVER (ORDER BY ms.display_name, s.display_name) as position,
    s.name as skill_db_name,
    s.display_name as skill_display_name,
    ms.display_name as master_stat
FROM skills s
JOIN master_stats ms ON s.master_stat_id = ms.id
ORDER BY ms.display_name, s.display_name;

-- 2. Check user's current skill values
SELECT 
    'USER_SKILL_VALUES' as section,
    s.name as skill_db_name,
    s.display_name as skill_display_name,
    us.current_value,
    ms.display_name as master_stat
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
JOIN master_stats ms ON s.master_stat_id = ms.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
ORDER BY ms.display_name, s.display_name;

-- 3. Test the expected radar chart order
SELECT 
    'EXPECTED_RADAR_ORDER' as section,
    CASE 
        WHEN s.name = 'journaling_habit' THEN 1
        WHEN s.name = 'adaptation_habit' THEN 2
        WHEN s.name = 'creative_expression_habit' THEN 3
        WHEN s.name = 'breathwork_habit' THEN 4
        WHEN s.name = 'nutrition_habit' THEN 5
        WHEN s.name = 'workout_habit' THEN 6
        WHEN s.name = 'movement_habit' THEN 7
        WHEN s.name = 'peer_coaching_habit' THEN 8
        WHEN s.name = 'advocacy_habit' THEN 9
        WHEN s.name = 'community_engagement_habit' THEN 10
        WHEN s.name = 'meditation_habit' THEN 11
        WHEN s.name = 'shadow_work_habit' THEN 12
        WHEN s.name = 'awareness_habit' THEN 13
        WHEN s.name = 'habit_tracking_habit' THEN 14
        WHEN s.name = 'ritual_discipline_habit' THEN 15
        WHEN s.name = 'consistency_habit' THEN 16
        WHEN s.name = 'reading_habit' THEN 17
        WHEN s.name = 'quantum_understanding_habit' THEN 18
        WHEN s.name = 'psychology_habit' THEN 19
        WHEN s.name = 'neuroscience_habit' THEN 20
        ELSE 999
    END as radar_position,
    s.name as skill_db_name,
    s.display_name as skill_display_name,
    COALESCE(us.current_value, 0) as current_value
FROM skills s
JOIN master_stats ms ON s.master_stat_id = ms.id
LEFT JOIN user_skills us ON us.skill_id = s.id AND us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
WHERE s.name IN (
    'journaling_habit', 'adaptation_habit', 'creative_expression_habit', 'breathwork_habit', 'nutrition_habit',
    'workout_habit', 'movement_habit', 'peer_coaching_habit', 'advocacy_habit', 'community_engagement_habit',
    'meditation_habit', 'shadow_work_habit', 'awareness_habit', 'habit_tracking_habit', 'ritual_discipline_habit',
    'consistency_habit', 'reading_habit', 'quantum_understanding_habit', 'psychology_habit', 'neuroscience_habit'
)
ORDER BY radar_position;
