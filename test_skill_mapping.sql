-- Test Skill Mapping
-- ==================

-- 1. Check what skills exist in the database
SELECT 
    'DATABASE_SKILLS' as section,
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

-- 3. Test awarding XP to a specific skill
SELECT 
    'TEST_AWARD' as section,
    'Awarding XP to meditation_habit' as description;

SELECT award_activity_skill_xp('30d7e7b8-2f26-4079-ba98-9d2e9e974126', 'habit_pattern', 'inner_voyage');

-- 4. Check if meditation_habit increased
SELECT 
    'AFTER_AWARD' as section,
    s.name as skill_db_name,
    s.display_name as skill_display_name,
    us.current_value,
    us.total_xp_earned
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
    AND s.name = 'meditation_habit';
