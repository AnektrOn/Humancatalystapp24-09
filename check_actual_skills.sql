-- Check Actual Skills in Database
-- ===============================

-- 1. Show all skills that exist in the database
SELECT 
    'ACTUAL_SKILLS' as section,
    s.name as skill_db_name,
    s.display_name as skill_display_name,
    ms.display_name as master_stat
FROM skills s
JOIN master_stats ms ON s.master_stat_id = ms.id
ORDER BY ms.display_name, s.display_name;

-- 2. Check what skills the user actually has
SELECT 
    'USER_SKILLS' as section,
    s.name as skill_db_name,
    s.display_name as skill_display_name,
    us.current_value,
    ms.display_name as master_stat
FROM user_skills us
JOIN skills s ON us.skill_id = s.id
JOIN master_stats ms ON s.master_stat_id = ms.id
WHERE us.user_id = '30d7e7b8-2f26-4079-ba98-9d2e9e974126'
ORDER BY ms.display_name, s.display_name;

-- 3. Count skills per master stat
SELECT 
    'SKILLS_PER_MASTER_STAT' as section,
    ms.display_name as master_stat,
    COUNT(s.id) as skill_count
FROM master_stats ms
LEFT JOIN skills s ON s.master_stat_id = ms.id
GROUP BY ms.id, ms.display_name
ORDER BY ms.display_name;
