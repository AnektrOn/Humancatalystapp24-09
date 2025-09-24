-- Check Real Skills in Database
-- =============================

-- 1. Show ALL skills that exist in the database
SELECT 
    'ALL_SKILLS_IN_DB' as section,
    s.id,
    s.name as skill_db_name,
    s.display_name as skill_display_name,
    ms.name as master_stat_name,
    ms.display_name as master_stat_display
FROM skills s
JOIN master_stats ms ON s.master_stat_id = ms.id
ORDER BY ms.display_name, s.display_name;

-- 2. Show what skills the user actually has data for
SELECT 
    'USER_SKILLS_DATA' as section,
    s.name as skill_db_name,
    s.display_name as skill_display_name,
    us.current_value,
    us.total_xp_earned,
    ms.display_name as master_stat
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
JOIN master_stats ms ON s.master_stat_id = ms.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
ORDER BY us.current_value DESC, s.display_name;

-- 3. Count total skills vs user skills
SELECT 
    'SKILLS_COUNT' as section,
    COUNT(s.id) as total_skills_in_db,
    COUNT(us.id) as user_skills_with_data,
    COUNT(CASE WHEN us.current_value > 0 THEN 1 END) as skills_with_values
FROM skills s
LEFT JOIN user_skills us ON s.id = us.skill_id AND us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126';
